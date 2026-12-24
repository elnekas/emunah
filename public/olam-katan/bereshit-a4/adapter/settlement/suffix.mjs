// Optional, untimed suffix. Positions are slots on the existing stage, not geographic claims.
import {specs,cues} from './data.mjs';
import {nativeFocusCorners} from '../reference/focus-qa/native-focus.mjs';
import {atlasUv,floorAt} from '../reference/performance-qa/native-rehearsal-performance.mjs';
const invariant=(ok,m)=>{if(!ok)throw Error(m)};
const angle=Math.PI*.46,elevation=.48,zoom=4.2;
const obj=(asset,x,z,h,face)=>({asset,x,z,h,face,frame:'idle',y:0});
const father=obj('kayin',-2.1,.8,1.75,-1),baby=obj('kayin-with-chanoch',-2.1,.8,1.75,1),city=obj('settlement',2.1,.75,1.5,1);
export function plan(m,floor,layout){
 const registry={actors:{...m.actors,[baby.asset]:specs[baby.asset]},props:{...m.props,settlement:specs.settlement}}, {safe:s,viewport:v}=layout;
 const k=v.height*Math.min(s.width/(v.height*1.19),s.height/(v.height*.9))*zoom/15.2;
 function fit(o,min){
  const target=[o.x,floor(o)+.032+o.h/2,o.z];
  const [r]=nativeFocusCorners(registry,{cast:[o]},floor,target),cx=s.left+s.width/2,cy=s.top+s.height/2,pad=Math.min(24,.08*Math.min(s.width,s.height));
  const rect={asset:o.asset,human:r.human,left:cx+k*r.left,right:cx+k*r.right,top:cy-k*r.top,bottom:cy-k*r.bottom};
  if(rect.left<s.left+pad||rect.right>s.left+s.width-pad||rect.top<s.top+pad||rect.bottom>s.top+s.height-pad||rect.bottom-rect.top<min)return null;
  return {ok:true,target,zoom,angle,elevation,rects:[rect],o};
 }
 const context=fit(father,64),close=fit(baby,128) /* conservative envelope: visible alpha must reach 120 CSS px */,town=fit(city,42);
 invariant(context&&town,'Hold: Kayin or settlement unreadable in native viewfinder');
 return [context,context,close||context,town,town].map((p,i)=>({...p,shotId:cues[i].id,shot:{...cues[i],cast:[p.o],timing:null,captionOnlyBirth:i===2&&!close}}));
}
export function mount(T,w,legacy,textures,caps,suffix){
 const root=new T.Group(),scene=w.stageGroup,models=new Map(),owned=[];
 root.name='BERESHIT-A4-SETTLEMENT-SUFFIX';root.visible=false;
 let closed=false;
 function close(){if(closed)return;closed=true;root.removeFromParent();for(const r of owned)r.dispose()}
 try{
  for(const {o} of suffix){
   if(models.has(o.asset))continue;
   const a=legacy.actors[o.asset]||specs[o.asset],f=a.frames.find(x=>x.name==='idle'),p=textures.get(a.url);
   invariant(p?.verifiedSha256===a.sha256&&p.texture?.isTexture&&p.texture.image?.width===a.width&&p.texture.image?.height===a.height,'Settlement texture mismatch');
   const g=new T.Group(),geo=new T.PlaneGeometry(1,1),mat=new T.MeshBasicMaterial({map:p.texture,transparent:true,alphaTest:.04,depthWrite:false,side:T.DoubleSide,toneMapped:false}),q=new T.Mesh(geo,mat);
   owned.push(geo,mat);const sc=o.h/a.frames[0].visibleBounds.h;
   g.name=o.asset;g.visible=false;g.position.set(o.x,floorAt(T,w,caps,o.x,o.z)+.032,o.z);
   q.position.set(o.face*(f.w/2-f.pivot.x)*sc,(f.pivot.y-f.h/2)*sc,0);q.scale.set(f.w*sc,f.h*sc,1);q.renderOrder=20+o.z;
   atlasUv(a,f,o.face).forEach(([u,v],j)=>geo.attributes.uv.setXY(j,u,v));geo.attributes.uv.needsUpdate=true;
   g.add(q);root.add(g);models.set(o.asset,g);
  }
  scene.add(root);
 }catch(e){close();throw e}
 function frame(){
  if(closed||w.stageGroup!==scene)return false;
  const p=w.camera.getWorldPosition(new T.Vector3());
  for(const g of models.values())if(g.visible){const s=g.getWorldPosition(new T.Vector3());g.rotation.y=Math.atan2(p.x-s.x,p.z-s.z)}return true;
 }
 function set(shot){if(closed||!models.has(shot.o.asset))return false;for(const [k,g] of models)g.visible=k===shot.o.asset;return frame()}
 return {root,set,frame,close};
}
