import {performanceShot} from './native-performance.mjs';
// Private rehearsal adapter for the EXISTING native Bereshit stage. No new world,
// WebGL renderer, independent camera, terrain, route, animation clock or audio.
const key='BERESHIT-A4-HELD-REHEARSAL';
const activeRehearsals=new WeakMap();
const allowed=new Set(['idle','offer','gesture','sit','downcast','tend_soil','graze','attentive']);
const allowedAssets=new Set(['adam_leather','chavah_leather','kayin','hevel','ber-field-produce','ber-flock-sheep']);
const validScope=world=>world?.viewMode==='stage'&&world.currentParsha?.id===1&&world.currentAliyahIndex===3;
const invariant=(condition,reason)=>{if(!condition)throw new Error(reason)};
export function validateManifest(m) {
 invariant(m?.parshaId===1&&m.aliyahIndex===3&&m.island==='garden-arch','Incorrect native scope');
 const specs={...m.actors,...m.props};
 invariant(Object.keys(specs).length===6&&[...allowedAssets].every(id=>Object.hasOwn(specs,id)),'Wrong cast registry');
 for(const a of Object.values(specs)){
  invariant(/^assets\/[a-z0-9_-]+\.(png|webp)$/.test(a.url)&&/^[0-9a-f]{64}$/.test(a.sha256),'Unsafe asset path or hash');
  invariant(Number.isInteger(a.width)&&Number.isInteger(a.height)&&a.width>0&&a.height>0&&a.frames.length>0,'Invalid atlas');
  let names=new Set();
  for(const f of a.frames){
   invariant(allowed.has(f.name)&&!names.has(f.name),'Unknown or duplicate pose');names.add(f.name);
   invariant([f.x,f.y,f.w,f.h].every(Number.isInteger)&&f.x>=0&&f.y>=0&&f.w>0&&f.h>0&&f.x+f.w<=a.width&&f.y+f.h<=a.height,'Frame outside atlas');
   invariant(f.pivot.x>=0&&f.pivot.x<=f.w&&f.pivot.y>=0&&f.pivot.y<=f.h&&f.visibleBounds.h>0,'Foot anchor outside frame');
  }
 }
 const ids=['B02-parenthood','B02-occupations','B02-offerings','B02-downcast','B03-before-cut','B03-cutaway','B03-aftermath'];
 invariant(m.shots.length===ids.length&&m.shots.every((s,i)=>s.id===ids[i]&&s.beat===('BER-A4-'+(i<4?'B02':'B03'))&&s.timing===null&&s.setting==='outer-earth'),'Wrong stage-book beat scope');
 for(const s of m.shots) {
  invariant(Array.isArray(s.cast)&&Array.isArray(s.focus)&&s.focus.length===3&&s.focus.every(Number.isFinite),'Shot shape');
  const seen=new Set();
  for(const o of s.cast){
   invariant(allowedAssets.has(o.asset)&&!seen.has(o.asset)&&specs[o.asset].frames.some(f=>f.name===o.frame),'Missing or duplicate pose');seen.add(o.asset);
   invariant([o.x,o.z,o.h,o.y].every(Number.isFinite)&&o.y===0&&o.h>0&&o.h<=2.25&&[-1,1].includes(o.face),'Invalid grounded pose');
  }
 }
 invariant(m.shots[0].cast.map(o=>o.asset).join() ==='adam_leather,chavah_leather','Parents only in first phase');
 invariant(m.shots[5].cast.length===0&&!m.shots[6].cast.some(o=>o.asset==='hevel'||o.asset==='ber-field-produce'),'No onstage fatal act or aftermath offering');
 return specs;
}
// Match ONLY the two original grass cap meshes by current native geometry contract.
// Caller supplies the original lowPolyStage.group, not a clone/new island.
export function nativeGrassCaps(world) {
 const root=world.lowPolyStage?.group;
 invariant(root?.children,'Native island group absent');
 const caps=[];
 for(const [x,color] of [[-2.5,'88c45e'],[2.5,'7ebd58']]){
  const banks=root.children.filter(g=>Math.abs(g.position.x-x)<1e-6&&Math.abs(g.position.y-.3)<1e-6&&Math.abs(g.position.z)<1e-6&&g.children?.[1]?.isMesh&&g.children[1].material?.color?.getHexString()===color);
  invariant(banks.length===1,'Native grass cap identity changed');
  const cap=banks[0].children[1];
  invariant(cap.geometry?.attributes?.position&&cap.parent===banks[0],'Native cap mesh changed');
  caps.push(cap);
 }
 return caps;
}
export function floorAt(T,world,caps,x,z){
 const group=world.stageGroup;
 group.updateWorldMatrix(true,true);
 const a=group.localToWorld(new T.Vector3(x,10,z));
 const b=group.localToWorld(new T.Vector3(x,0,z));
 const ray=new T.Raycaster(a,b.sub(a).normalize());
 const hits=ray.intersectObjects(caps,false).filter(h=>h.face?.normal.y>.85);
 invariant(hits.length>0,'No grass below foot');
 const local=group.worldToLocal(hits[0].point.clone());
 invariant(local.y>.57&&local.y<.69,'Unexpected native grass height');
 return local.y;
}
export function atlasUv(spec,f,face){
 return Array.from({length:4},(_,j)=>[(f.x+(.5+face*((j%2)-.5))*f.w)/spec.width,1-(f.y+(j>1?f.h:0))/spec.height]);
}
export function createNativeRehearsal(T,world,m,textures,propsRoot,performanceIds=null){
 const specs=validateManifest(m);
 if(performanceIds!==null){
  invariant(Array.isArray(performanceIds)&&performanceIds.length>=7&&new Set(performanceIds).size===performanceIds.length,'Invalid exact performance plan');
  for(const id of performanceIds)performanceShot(m,id);
  invariant(performanceIds[0]==='B02-parenthood'&&performanceIds.includes('B03-cutaway'),'Invalid performance order');
 }
 invariant(validScope(world),'Outside P1/A4 native stage');
 invariant(!activeRehearsals.has(world),'Native rehearsal already owns stage');
 invariant(world.stageGroup?.isGroup&&world.camera&&world.charactersGroup&&world.lowPolyStage.propsRoot===propsRoot&&propsRoot?.parent===world.lowPolyStage.group,'Host must expose exact current transient native props group');
 invariant(propsRoot!==world.lowPolyStage.group&&!nativeGrassCaps(world).some(c=>c.parent===propsRoot),'Native ground cannot be hidden');
 // Never turn off any scenery until every asset has been decoded and validated.
 for(const a of Object.values(specs)){
  const entry=textures.get(a.url),tex=entry?.texture;
  invariant(entry?.verifiedSha256===a.sha256&&tex?.isTexture&&tex.image?.width===a.width&&tex.image?.height===a.height,'Missing or incorrectly decoded asset');
 }
 const caps=nativeGrassCaps(world);
 // Sample every foot on original geometry before scene ownership.
 const ys=new Map();
 for(const s of m.shots)for(const o of s.cast)ys.set(s.id+':'+o.asset,floorAt(T,world,caps,o.x,o.z));
 const root=new T.Group();root.name=key;
 const visibility=new Map();
 const managed=[world.charactersGroup,propsRoot,world.stageAdamWalker,...(world.aliyahNodes||[]).map(n=>n.group),...(world.tierPlanes||[]),world.leapRipple].filter(Boolean);
 for(const g of managed){invariant(g!==world.stageGroup&&g!==world.lowPolyStage.group,'Refusing to hide original island');visibility.set(g,g.visible)}
 const geometries=[],materials=[],cast=new Map();
 let current=null,closed=false;
 const meshFor=id=>{
  if(cast.has(id))return cast.get(id);
  const a=specs[id],base=new T.Group(),geo=new T.PlaneGeometry(1,1);
  const mat=new T.MeshBasicMaterial({map:textures.get(a.url).texture,transparent:true,alphaTest:.04,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const quad=new T.Mesh(geo,mat);base.add(quad);root.add(base);
  // Quiet contact shadow anchored on the same sampled grass, not a new floor.
  const sg=new T.CircleGeometry(1,24),sm=new T.MeshBasicMaterial({color:0x203d35,transparent:true,opacity:.16,depthWrite:false});
  const shade=new T.Mesh(sg,sm);shade.rotation.x=-Math.PI/2;root.add(shade);
  geometries.push(geo,sg);materials.push(mat,sm);
  const item={base,quad,shade};cast.set(id,item);return item;
 };
 function close(){
  if(closed)return;closed=true;
  root.removeFromParent();if(activeRehearsals.get(world)===root)activeRehearsals.delete(world);if(world.lowPolyStage?.group===propsRoot.parent&&world.lowPolyStage?.propsRoot===propsRoot&&validScope(world))for(const [g,visible] of visibility)g.visible=visible;
  for(const g of geometries)g.dispose();for(const mat of materials)mat.dispose();
  // Texture ownership belongs to existing loader/resolver. Don't dispose shared assets.
 }
 function frame(){
  if(closed)return false;
  if(!validScope(world)||world.lowPolyStage?.group!==propsRoot.parent||world.lowPolyStage?.propsRoot!==propsRoot){close();return false}
  const p=world.camera.getWorldPosition(new T.Vector3());
  for(const {base} of cast.values())if(base.visible){
   const pos=base.getWorldPosition(new T.Vector3());
   base.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);
  }
  return true;
 }
 function renderShot(id,s,parentId){
  invariant(!closed,'Rehearsal closed');
  if(!frame())return false;
  if(!s){close();throw new Error('Unknown shot')}
  try{
   for(const item of cast.values())item.base.visible=item.shade.visible=false;
   for(const o of s.cast){
    const a=specs[o.asset],f=a.frames.find(v=>v.name===o.frame),{base,quad,shade}=meshFor(o.asset);
    const scale=o.h/a.frames[0].visibleBounds.h;
    atlasUv(a,f,o.face).forEach(([u,v],j)=>quad.geometry.attributes.uv.setXY(j,u,v));
    quad.geometry.attributes.uv.needsUpdate=true;
    const y=ys.get(parentId+':'+o.asset);
    base.position.set(o.x,y+.032,o.z);
    quad.position.set(o.face*(f.w/2-f.pivot.x)*scale,(f.pivot.y-f.h/2)*scale,0);
    quad.scale.set(f.w*scale,f.h*scale,1);quad.renderOrder=20+o.z;
    shade.position.set(o.x,y+.028,o.z);shade.scale.set(o.h*.32,o.h*.16,1);
    base.visible=shade.visible=true;
   }
   current=s.id;frame();return true;
  } catch(error){close();throw error}
 }
 function setShot(id){
  invariant(performanceIds===null,'Use exact performance plan');
  return renderShot(id,m.shots.find(p=>p.id===id),id);
 }
 function setPerformanceShot(id){
  if(!performanceIds?.includes(id)){close();throw new Error('Shot outside selected performance plan')}
  const s=performanceShot(m,id);
  return renderShot(id,s,s.parent);
 }
 try{
   activeRehearsals.set(world,root);
   world.stageGroup.add(root);
   for(const g of visibility.keys())g.visible=false;
   // No camera, timeline, renderer, or navigation setting is altered by this placement tool.
   if(performanceIds!==null)setPerformanceShot(performanceIds[0]);else setShot(m.shots[0].id);
 }catch(error){close();throw error}
 return {root,setShot,setPerformanceShot,frame,close,beforeNativeChange:close,get current(){return current},get closed(){return closed}};
}
