// Four manually stepped symbolic images on the original garden-arch terrain.
// Does not imply a real gate, location for the boundary, literal walking or a motion track.
import {cuts,props} from './data.mjs';
import {nativeFocusCorners} from '../reference/focus-qa/native-focus.mjs';
import {atlasUv,floorAt} from '../reference/performance-qa/native-rehearsal-performance.mjs';
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)};
const refs=['Genesis 3:23','Genesis 3:22','Genesis 3:24','Genesis 3:24'];
const angle=.46*Math.PI,elevation=.48,flame='turning-flame',lift=1.2;
// Disjoint English nameplates in the supplied original bitmaps are excluded only
// in these four rehearsal shots. Cut through an entirely alpha-zero scanline gap.
// Canvas pixels, native scale divisor, actual foot anchor, source bytes unchanged.
const trims={adam_leather:[54,120,58,136,298],chavah_leather:[58,125,67,163,307],etz_hachaim:[66,44,74,295,302]};
export function boundaryPlan(legacy,floor,layout){
 const {viewport:v,safe:s}=layout, k=v.height*Math.min(s.width/(v.height*1.19),s.height/(v.height*.9))/15.2;
 return cuts.map((cut,i)=>{
  const {target,zoom,id,cast}=cut;invariant(zoom>0&&zoom<=4.2,'Unreviewed boundary lens');
  const projection={actors:{...legacy.actors},props:{...props}};
  for(const o of cast)if(trims[o.asset]){
   const table=projection.actors[o.asset]?projection.actors:projection.props,A=table[o.asset],f=A.frames[0],[,x,y,w,h]=trims[o.asset];
   table[o.asset]={...A,frames:[{...f,name:'scale-reference'},{...f,visibleBounds:{x,y,w,h}}]};
  }
  if(cast.some(o=>o.asset===flame)){const a=props[flame],f=a.frames[0];
   projection.props[flame]={...a,frames:[{...f,pivot:{...f.pivot,y:f.pivot.y+lift*f.visibleBounds.h/cast.find(o=>o.asset===flame).h}}]};
  }
  const rows=nativeFocusCorners(projection,{cast},floor,target),pad=Math.min(24,.08*Math.min(s.width,s.height)),sx=s.left+s.width/2,sy=s.top+s.height/2;
  const rects=rows.map(r=>({asset:r.asset,human:r.human,left:sx+r.left*k*zoom,right:sx+r.right*k*zoom,top:sy-r.top*k*zoom,bottom:sy-r.bottom*k*zoom}));
  invariant(rects.every(b=>b.left>=s.left+pad&&b.right<=s.left+s.width-pad&&b.top>=s.top+pad&&b.bottom<=s.top+s.height-pad&&b.bottom-b.top>=(b.human?64:24)),'Hold: boundary does not fit native viewfinder');
  invariant(!rects.some((a,j)=>rects.slice(j+1).some(b=>Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top))),'Hold: boundary forms overlap');
  return {ok:true,shotId:id,shot:{ref:refs[i],id,cast,timing:null},target,zoom,angle,elevation,rects};
 });
}
export function mountBoundaryCast(T,w,legacy,textures,caps){
 const root=new T.Group(),cast=new Map(),owned=[],specs={...legacy.actors,...props},scene=w.stageGroup;
 let closed=false;root.name='BERESHIT-A4-BOUNDARY-PREFIX';root.visible=false;
 function close(){if(closed)return;closed=true;root.removeFromParent();for(const resource of owned)resource.dispose()}
 try{
  for(const cut of cuts)for(const o of cut.cast){
   const A=specs[o.asset],f=A.frames[0],pack=textures.get(A.url);
   invariant(pack?.verifiedSha256===A.sha256&&pack.texture.image?.width===A.width&&pack.texture.image?.height===A.height,'Boundary material mismatch');
   const y=floorAt(T,w,caps,o.x,o.z),scale=o.h/f.visibleBounds.h;
   if(cast.has(o.asset))continue;
   const g=new T.Group(),geo=new T.PlaneGeometry(1,1),mat=new T.MeshBasicMaterial({map:pack.texture,transparent:true,alphaTest:.04,depthWrite:false,side:T.DoubleSide,toneMapped:false}),quad=new T.Mesh(geo,mat);owned.push(mat,geo);
   g.name=o.asset;g.position.set(o.x,y+.032+(o.asset===flame?lift:0),o.z);
   g.add(quad);root.add(g);const trim=trims[o.asset]?.[0]||0,view={...f,y:f.y+trim,h:f.h-trim};
   quad.scale.set(f.w*scale,view.h*scale,1);quad.position.set(o.face*(f.w/2-f.pivot.x)*scale,(f.pivot.y-(f.h+trim)/2)*scale,0);
   atlasUv(A,view,o.face).forEach(([u,v],j)=>geo.attributes.uv.setXY(j,u,v));geo.attributes.uv.needsUpdate=true;quad.renderOrder=20+o.z;
   // No shadow under the airborne emblem. No paths, terrain changes or invented architecture.
   g.visible=false;cast.set(o.asset,g);
  }
  scene.add(root);
 }catch(e){close();throw e}
 function frame(){
  if(closed||w.stageGroup!==scene)return false;
  const p=w.camera.getWorldPosition(new T.Vector3());
  for(const g of cast.values())if(g.visible){const s=g.getWorldPosition(new T.Vector3());g.rotation.y=Math.atan2(p.x-s.x,p.z-s.z)}return true;
 }
 function set(id){const cut=cuts.find(c=>c.id===id);if(closed||!cut)return false;
  for(const [key,g] of cast)g.visible=cut.cast.some(o=>o.asset===key);return frame();
 }
 return {root,set,frame,close};
}
