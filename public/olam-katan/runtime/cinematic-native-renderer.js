// Application-owned rendering adapter. Uses only the native world's Three namespace,
// existing stageGroup + floor and camera; never creates a renderer, canvas, second scene or route.
import {composeFrame} from './cinematic-score.js';
import {createTerrainMask} from './cinematic-terrain.js';
const ONES=['yosef_coat','yaakov','reuven','shimon','levi','yehudah','dan','naftali','gad','asher','yissachar','zevulun','dream_sheaf','sun','moon','star','canaan-hills','sheep'];
const safe=(l,b)=>{
 if(typeof l!=='string'||!l.match(/^(actors|props|scenery)\/[a-z0-9_.-]+\.webp$/i)||l.includes('..'))throw Error('Nonlocal atlas path');
 const u=new URL(l,b);if(u.origin!==b.origin||!u.pathname.startsWith(b.pathname))throw Error('Foreign atlas');return u;
};
const validFrame=(f,a)=>!!f&&[f.x,f.y,f.w,f.h,f.pivot?.x,f.pivot?.y,f.visibleBounds?.h].every(Number.isFinite)&&f.w>0&&f.h>0&&f.visibleBounds.h>0&&f.x>=0&&f.y>=0&&f.x+f.w<=a.width&&f.y+f.h<=a.height&&f.pivot.x>=0&&f.pivot.x<=f.w&&f.pivot.y>=0&&f.pivot.y<=f.h;
const diagnostic=(n,fields)=>Object.assign(n.userData,...[fields]);
export function createNativeFilm(THREE,world,manifest,assetBase,options={}){
 const {Group,PlaneGeometry,Mesh,MeshBasicMaterial,TextureLoader}=THREE;
 const base=new URL(assetBase),loader=options.loader||new TextureLoader(),root=new Group(),records=new Map(),textures=new Map();
 root.name='ok-cinematic-native-vayeshev';root.userData.cinematic=true;
 let terrain=null,originalStage=null,originalCast=null,castVisible=true,active=false,dead=false,ready=false,promise=null,plane=null;
 let priorBg=null,markedBg=null,priorFog=null,markedFog=null;
 const scene=world.scene;
 function fitShape(def){
  const baseFrame=def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0];
  return baseFrame.visibleBounds.h;
 }
 async function prepare(){
  if(dead)throw Error('Film disposed');if(ready)return;if(promise)return promise;
  promise=(async()=>{
   const defs={...manifest.actors,...manifest.props};if(ONES.some(id=>!defs[id]))throw Error('Incomplete family or dream assets');
   const tasks=Object.entries(defs).map(async([id,d])=>{
    if(id!==d.id||!Array.isArray(d.frames)||!d.frames.every(f=>validFrame(f,d))||!d.frames.length||new Set(d.frames.map(f=>f.name)).size!==d.frames.length)throw Error('Invalid atlas '+id);
    const tex=await loader.loadAsync(safe(d.texture,base).href);
    if(dead){tex.dispose();throw Error('Film disposed')};
    if(tex.image?.width!==d.width||tex.image?.height!==d.height){tex.dispose();throw Error('Wrong decoded atlas '+id)}
    tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
    textures.set(id,{tex,frames:new Map(d.frames.map(f=>[f.name,f])),height:fitShape(d),def:d});
   });
   // Wait even if one asset fails, then release every resolved texture (no leak / half-loaded stage).
   const settled=await Promise.allSettled(tasks);let error=settled.find(o=>o.status==='rejected');
   if(error||dead){for(const t of textures.values())t.tex.dispose();textures.clear();throw(error?.reason||Error('Film disposed'))}
   plane=new PlaneGeometry(1,1);ready=true;
  })();return promise;
 }
 function start(){
  if(!ready||dead)throw Error('Film not prepared');
  if(active)return true;
  if(world.currentParsha?.id!==9||world.currentAliyahIndex!==0||world.viewMode!=='stage'||!world.stageGroup||!world.charactersGroup)throw Error('Not native Vayeshev A1');
  terrain=createTerrainMask(world);if(!terrain.valid||!terrain.apply())throw Error('Cannot verify native stage layout: '+terrain.reason);
  try{
   originalStage=world.stageGroup;originalCast=world.charactersGroup;castVisible=originalCast.visible;
   world.stageGroup.add(root);originalCast.visible=false;priorBg=scene?.background;priorFog=scene?.fog?.color;
   // Borrowing color objects via CLONES avoids changing the user's actual native atmosphere color.
   if(priorBg?.isColor){markedBg=priorBg.clone();scene.background=markedBg}
   if(priorFog?.isColor){markedFog=priorFog.clone();scene.fog.color=markedFog}
   active=true;return true;
  }catch(e){try{terrain.restore()}catch{};if(originalCast)originalCast.visible=castVisible;root.removeFromParent();throw e}
 }
 function make(id,spec){
  const a=textures.get(spec.asset);if(!a)throw Error('Missing loaded asset '+spec.asset);
  const tex=a.tex.clone();tex.needsUpdate=true;
  const material=new MeshBasicMaterial({map:tex,transparent:true,alphaTest:.055,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});
  const anchor=new Group(),turn=new Group(),quad=new Mesh(plane,material);anchor.name='film:'+id;anchor.add(turn);turn.add(quad);root.add(anchor);
  quad.frustumCulled=false;quad.userData.cinematicSubject=id;
  const rec={anchor,turn,quad,tex,material,a,asset:spec.asset,frame:null,face:0};records.set(id,rec);return rec;
 }
 function draw(d,camYaw){
  const r=records.get(d.id)||make(d.id,d);if(r.asset!==d.asset)throw Error('Reused film entity for different subject '+d.id);
  const f=r.a.frames.get(d.frame);if(!f)throw Error('Unknown frame '+d.asset+' '+d.frame);
  const mirror=d.face<0,scale=d.height/r.a.height;
  if(r.frame!==f||r.face!==mirror){
   const ww=f.w/r.a.def.width,hh=f.h/r.a.def.height;
   r.tex.repeat.set(mirror?-ww:ww,hh);r.tex.offset.set((f.x+(mirror?f.w:0))/r.a.def.width,1-(f.y+f.h)/r.a.def.height);
   r.frame=f;r.face=mirror;
  }
  r.anchor.visible=true;r.anchor.position.set(d.x,d.y,d.z);r.anchor.rotation.y=camYaw;
  r.turn.rotation.z=d.lean||0;r.turn.scale.set(d.scaleX??1,d.scaleY??1,1);
  r.quad.position.set((mirror?-1:1)*(f.w/2-f.pivot.x)*scale,(f.pivot.y-f.h/2)*scale,0);
  r.quad.scale.set(f.w*scale,f.h*scale,1);
  // Preserve ground/support depth occlusion, but draw semi-transparent cast back to front.
  const depth=d.x*Math.sin(camYaw)+d.z*Math.cos(camYaw);
  r.quad.renderOrder=d.layer==='backdrop'?1:20+depth;
  diagnostic(r.anchor,{cinematicId:d.id,asset:d.asset,frame:d.frame,layer:d.layer,face:d.face,pivot:f.pivot});
 }
 function render(locale,time,reducedMotion=false){
  if(!active||dead||world.stageGroup!==originalStage||world.currentParsha?.id!==9||world.currentAliyahIndex!==0||world.viewMode!=='stage'){
   stop();throw Error('Native cinematic stage changed');
  }
  if(!terrain.apply()){stop();throw Error('Native Canaan terrain changed')}
  originalCast.visible=false;
  const vp=world.renderer?.domElement?.getBoundingClientRect?.(),aspect=vp&&vp.height>0?vp.width/vp.height:.60;
  const f=composeFrame(manifest,locale,time,reducedMotion,aspect),goal=f.shot.azimuth;
  // At the first frame host has not aimed the camera yet; use intended active composition as target.
  // Read current native camera afterwards during orbit interpolation, keep flat actors viewer-facing.
  const cp=world.camera?.position;let yaw=goal;
  if(cp&&Number.isFinite(cp.x)&&Number.isFinite(cp.z)&&Math.hypot(cp.x,cp.z)>1)yaw=Math.atan2(cp.x-f.shot.target[0],cp.z-f.shot.target[2]);
  for(const {anchor}of records.values())anchor.visible=false;
  for(const d of [...f.props,...f.actors])draw(d,yaw);
  if(markedBg&&scene.background===markedBg){if(f.tint)markedBg.set(f.tint);else markedBg.copy(priorBg)}
  if(markedFog&&scene.fog?.color===markedFog){if(f.tint)markedFog.set(f.tint);else markedFog.copy(priorFog)}
  root.userData.beatId=f.beatId;root.userData.sector=f.sector;root.userData.sourceRef=f.sourceRef;root.userData.t=time;
  return f;
 }
 function stop(){
  if(!active)return;active=false;root.removeFromParent();
  try{terrain?.restore()}finally{
   if(originalCast)originalCast.visible=castVisible;
   if(markedBg&&scene?.background===markedBg)scene.background=priorBg;
   if(markedFog&&scene?.fog?.color===markedFog)scene.fog.color=priorFog;
   priorBg=markedBg=priorFog=markedFog=null;originalStage=originalCast=terrain=null;
   for(const r of records.values())r.anchor.visible=false;
  }
 }
 function dispose(){
  if(dead)return;dead=true;stop();for(const r of records.values()){r.tex.dispose();r.material.dispose();r.anchor.removeFromParent()}
  records.clear();for(const a of textures.values())a.tex.dispose();textures.clear();plane?.dispose();ready=false;
 }
 return {root,prepare,start,render,stop,dispose,get active(){return active},get ready(){return ready}};
}
