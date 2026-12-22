// Injectable native Three binder. Keeps original cutout mesh, raycast target,
// userData, group and route unchanged; only card map and geometry are swapped.
const nativePath=/\/assets\/cast\/yosef_coat\.png$/;
function nativeYosef(entry){
 const root=entry?.mesh;
 if(!root||root.userData?.spriteUrl==null||entry.profile?.id!=='yosef')return null;
 let url;try{url=new URL(root.userData.spriteUrl,globalThis.location.href)}catch{return null;}
 if(!nativePath.test(url.pathname)||url.origin!==globalThis.location.origin)return null;
 const card=root.getObjectByName('cutoutCard');
 if(!card?.material||!card?.geometry||Array.isArray(card.material)||card.userData?.type!=='character'||card.userData?.characterId!=='yosef')return null;
 return {root,card,url:url.href};
}
function frameRect(frame,w,h){
 if(!frame||![frame.x,frame.y,frame.w,frame.h,frame.pivot?.x,frame.pivot?.y].every(Number.isFinite))throw Error('invalid frame/pivot');
 if(frame.x<0||frame.y<0||frame.w<=0||frame.h<=0||frame.x+frame.w>w||frame.y+frame.h>h||frame.pivot.x<0||frame.pivot.y<0||frame.pivot.x>frame.w||frame.pivot.y>frame.h)throw Error('frame bounds');
 return frame;
}
function validate(raw,w,h){
 if(raw.id!=='yosef_coat'&&raw.id!=='yosef-coat')throw Error('wrong variant atlas');
 if(raw.width!==w||raw.height!==h||!Array.isArray(raw.frames))throw Error('image/manifest dimension mismatch');
 const frames=new Map;
 for(const f of raw.frames){if(!f.name||frames.has(f.name))throw Error('duplicate frame');frames.set(f.name,frameRect(f,w,h))}
 const actions={};
 for(const [key,v] of Object.entries(raw.actions??{})){if(!v.frames?.length||!v.frames.every(f=>frames.has(f))||!Number.isFinite(v.fps)||v.fps<=0)throw Error('invalid action');actions[key]=v}
 if(!actions.idle||!actions.gesture)throw Error('pilot requires idle and gesture');
 const idle=frames.get(actions.idle.frames[0]);
 const contentHeight=idle.visibleBounds?.h??idle.contentBounds?.h;
 if(!Number.isFinite(contentHeight)||contentHeight<=0||contentHeight>idle.h)throw Error('missing measured standing height');
 return {frames,actions,contentHeight,raw}
}
export function createNativeCardBinder(THREE,{assetBase,fetchImpl=globalThis.fetch,reducedMotion=()=>globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 let status='new',asset=null,state=null,manifestPromise=null;
 const loader=new THREE.TextureLoader();
 function load(){
  if(manifestPromise)return manifestPromise;
  status='loading';
  manifestPromise=(async()=>{
    const manifestURL=new URL('manifest.json',assetBase),response=await fetchImpl(manifestURL);
    if(!response.ok)throw Error('manifest unavailable');
    const manifest=await response.json();
    if(manifest.scene!=='vayeshev-sheaves'||manifest.parshaId!==9||manifest.aliyah!==1)throw Error('wrong scene manifest');
    const raw=manifest.actors?.yosef_coat,atlasURL=manifestURL;
    if(!raw||raw.texture!=='yosef-coat.webp')throw Error('missing exact Yosef atlas');
    const texURL=new URL(raw.texture,atlasURL);
    if(texURL.origin!==manifestURL.origin||!texURL.href.startsWith(assetBase.href))throw Error('texture path outside pilot');
    const tex=await loader.loadAsync(texURL.href);
    try{asset=validate(raw,tex.image.width,tex.image.height)}catch(e){tex.dispose();throw e}
    tex.colorSpace=THREE.SRGBColorSpace;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.MagFilter;tex.generateMipmaps=false;
    asset.tex=tex;status='ready';
  })().catch(()=>{status='failed'});return manifestPromise;
 }
 function restore(){
  if(!state)return;
  const s=state;state=null;
  const live=s.root.parent!==null;
  s.card.scale.copy(s.baseScale);s.card.position.copy(s.basePosition);
  if(s.card.geometry===s.animatedGeometry){
   if(live)s.card.geometry=s.originalGeometry;
   else s.originalGeometry.dispose();
  }
  // Native costume resolver may already have set a different costume's map.
  if(s.card.material.map===s.texture){s.card.material.map=s.originalMap;s.card.material.needsUpdate=true;}
  s.animatedGeometry.dispose();s.texture.dispose();
 }
 function bind(target){
  const {root,card,url}=target,g=card.geometry;
  g.computeBoundingBox();const nativeHeight=g.boundingBox.max.y-g.boundingBox.min.y;
  if(!(nativeHeight>0))return;
  const texture=asset.tex.clone();texture.needsUpdate=true;
  const animatedGeometry=new THREE.PlaneGeometry(1,1);
  state={root,card,url,originalMap:card.material.map,originalGeometry:g,animatedGeometry,texture,
    nativeHeight,nominalScale:nativeHeight*.76/asset.contentHeight,lastAction:null,started:0,lastFrame:null,baseScale:card.scale.clone(),basePosition:card.position.clone()};
  card.geometry=animatedGeometry;card.material.map=texture;card.material.needsUpdate=true;
 }
 function show(frame){
  const s=state,q=s.nominalScale,{texture,card}=s;
  if(s.lastFrame===frame)return;
  texture.repeat.set(frame.w/asset.raw.width,frame.h/asset.raw.height);
  texture.offset.set(frame.x/asset.raw.width,1-(frame.y+frame.h)/asset.raw.height);
  card.scale.set(frame.w*q,frame.h*q,1);
  card.position.set((frame.w/2-frame.pivot.x)*q,(frame.pivot.y-frame.h/2)*q,0);
  s.lastFrame=frame;
 }
 function step(entry,cue,elapsed){
  const target=nativeYosef(entry);
  if(!target||!cue?.active||status==='failed'){restore();return false;}
  if(status==='new'){load();return false;}
  if(status!=='ready')return false;
  if(state&&(state.root!==target.root||state.url!==target.url||state.card.material.map!==state.texture))restore();
  if(!state)bind(target);
  if(!state)return false;
  const requested=cue.actorAction;
  const action=(reducedMotion()||!asset.actions[requested])?'idle':requested;
  if(state.lastAction!==action){state.lastAction=action;state.started=Number.isFinite(cue.elapsed)?cue.elapsed:elapsed;state.lastFrame=null;}
  const t=Number.isFinite(cue.elapsed)?cue.elapsed:elapsed;
  const a=asset.actions[action],idx=Math.max(0,Math.floor((t-state.started)*a.fps)),name=a.frames[a.loop?idx%a.frames.length:Math.min(idx,a.frames.length-1)];
  show(asset.frames.get(name));return true;
 }
 return {step,reset:restore,status:()=>status,prepare:load};
}
