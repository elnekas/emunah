import * as T from './vendor.js';
// Sprite cast built with the Olam Katan character workshop (scripts/olam-assets).
// Each manifest entry carries its own atlas, frames, pivot and visible bounds.
export async function loadCast(catalog){
 const loader=new T.TextureLoader(), cast={};
 for(const kind of ['actors','props'])for(const [id,entry] of Object.entries(catalog[kind]||{})){
  const tex=await loader.loadAsync(entry.url);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.minFilter=T.LinearMipmapLinearFilter;
  cast[id]={kind,entry,tex};
 }
 return cast;
}
export function hasFrame(cast,id,frame){
 const item=cast[id];if(!item)return false;
 return item.entry.frames.some(f=>f.name===frame);
}
// One billboard per instance. The pivot row sits on the ground, so a character's
// feet and a standing prop's base land exactly where the group is placed.
export function sprite(cast,id,{frame='idle',height=.95,shadow=true,color=1,alphaTest=.32}={}){
 const item=cast[id];if(!item)throw Error('Cast asset missing: '+id);
 const entry=item.entry, f=entry.frames.find(x=>x.name===frame)||entry.frames[0];
 const map=item.tex.clone();map.needsUpdate=true;
 map.offset.set(f.visibleBounds.x/entry.width,1-(f.visibleBounds.y+f.visibleBounds.h)/entry.height);
 map.repeat.set(f.visibleBounds.w/entry.width,f.visibleBounds.h/entry.height);
 const s=height/f.visibleBounds.h;
 const w=f.visibleBounds.w*s;
 const material=new T.MeshBasicMaterial({map,transparent:true,alphaTest,depthWrite:true,toneMapped:false,color:new T.Color(color,color,color)});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,height),material);
 mesh.position.set(((f.visibleBounds.x+f.visibleBounds.w/2)-f.pivot.x)*s,(f.pivot.y-(f.visibleBounds.y+f.visibleBounds.h/2))*s,0);
 mesh.renderOrder=2;mesh.userData.baseColor=color;
 const group=new T.Group(),pivot=new T.Group();pivot.add(mesh);group.add(pivot);
 group.userData.billboard=pivot;group.userData.mesh=mesh;group.userData.material=material;
 if(shadow){
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowMap(),transparent:true,depthWrite:false,opacity:.34,toneMapped:false}));
  shade.rotation.x=-Math.PI/2;shade.position.y=.004;shade.scale.set(w*1.15,Math.max(w*.52,.10),1);
  shade.renderOrder=1;group.add(shade);group.userData.shade=shade;
 }
 return group;
}
let shadowTexture=null;
function shadowMap(){
 if(shadowTexture)return shadowTexture;
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const r=g.createRadialGradient(32,32,2,32,32,31);
 r.addColorStop(0,'#221a18cc');r.addColorStop(.62,'#221a1866');r.addColorStop(1,'#221a1800');
 g.fillStyle=r;g.fillRect(0,0,64,64);
 shadowTexture=new T.CanvasTexture(c);shadowTexture.colorSpace=T.SRGBColorSpace;
 return shadowTexture;
}
// Locked to the camera, exactly as the app's theatre does it: every cast quad is
// turned to face the viewer square on, so the island can rotate underneath and no
// one ever shows the flat edge of their card. The pivot sits on the ground, so the
// feet stay planted while the body swings round.
export function faceCamera(root,camera){
 const v=new T.Vector3(),q=new T.Quaternion(),parent=new T.Quaternion(),axis=new T.Vector3(0,1,0),lean=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.19);
 root.traverse(o=>{
  const pivot=o.userData?.billboard;
  if(!pivot)return;
  o.getWorldPosition(v);
  const yaw=Math.atan2(camera.position.x-v.x,camera.position.z-v.z);
  q.setFromAxisAngle(axis,yaw);
  // Same backward lean the app's theatre applies to a cast quad (-0.19 rad).
  q.multiply(lean);
  o.getWorldQuaternion(parent);pivot.quaternion.copy(parent.invert().multiply(q));
 });
}
export function tint(root,r,g,b){
 root.traverse(o=>{const m=o.userData?.material;if(m){const k=o.userData.baseColor??1;m.color.setRGB(k*r,k*g,k*b)}});
}
