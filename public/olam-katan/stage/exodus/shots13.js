import * as T from './vendor.js';
import {sprite,faceCamera,tint} from './cast.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
// Shemot holds. Cast positions are world offsets in the island's own units from
// the centre of the set, so they stay readable across sets of different sizes.
export function buildReview(island,scene,info,cast){
 const root=new T.Group();root.name='Shemot_Held_Scene_Dressing';scene.add(root);
 const terrain=island.getObjectByName('Shemot_Continuous_Terrain');
 const groups=Object.fromEntries(info.slices.map(b=>[b.id,island.getObjectByName(b.root)]));
 if(!terrain||Object.values(groups).some(o=>!o))throw Error('Missing scenery nodes');
 island.updateMatrixWorld(true);
 const boxes={};
 for(const [id,g] of Object.entries(groups)){
  const box=new T.Box3().setFromObject(g);
  boxes[id]={center:box.getCenter(V(0,0,0)),size:box.getSize(V(0,0,0))};
 }
 const ray=new T.Raycaster(V(0,9,0),V(0,-1,0),0,30);
 function spot(set,dx,dz){
  // Offsets are in the set's own frame, so a cast line reads left to right from
  // the bearing the set is shown from, whatever the island's rotation is.
  const p=groups[set].localToWorld(V(dx,0,dz));
  ray.ray.origin.set(p.x,9,p.z);
  const hit=ray.intersectObject(terrain,false)[0];
  if(!hit)throw Error(`No floor at ${set} ${dx} ${dz}`);
  p.y=hit.point.y;return p;
 }
 function focus(set){
  const b=boxes[set];let xyz=[+b.center.x.toFixed(2),+b.center.y.toFixed(2),+b.center.z.toFixed(2)];
  let w=Math.max(1.05,Math.max(b.size.x,b.size.z)*.62);
  if(camOff){const p=groups[set].localToWorld(V(camOff[0],0,camOff[1]));xyz=[+p.x.toFixed(2),+b.center.y.toFixed(2),+p.z.toFixed(2)];w=camOff[2];}
  return {xyz,width:+w.toFixed(2)};
 }
 const castRoot=new T.Group();castRoot.name='Shemot_Cast';root.add(castRoot);
 const propsRoot=new T.Group();propsRoot.name='Shemot_Props';root.add(propsRoot);
 let bush=island.getObjectByName('Bush scenery placeholder (no figure)');
 if(!bush)island.traverse(o=>{if(!bush&&/^Bush_scenery_placeholder/i.test(o.name))bush=o;});
 if(!bush)island.traverse(o=>{if(!bush&&/^Bush/i.test(o.name))bush=o;});
 // ---- the burning bush -------------------------------------------------------
 // Cel flame: nested flat silhouettes rather than a photographic fire, so it reads
 // in the same idiom as the rest of the island. Three flame cards, embers rising
 // off them, a warm halo and a pool of light on the ground: the island's toon
 // shader ignores scene lights, so the light has to be painted.
 let flameTex=null,glowTex=null;
 function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 }
 function flameTexture(){
  if(flameTex)return flameTex;
  flameTex=canvasTex(120,300,(g,w,h)=>{
   const tongue=(inset,topY,color,alpha)=>{
    const cx=w*.5,base=h*.995,half=w*.5*(1-inset*.58),tip=h*topY;
    g.beginPath();g.moveTo(cx-half,base);
    g.bezierCurveTo(cx-half*1.04,base-h*.30,cx-half*.70,base-h*.56,cx-half*.14,tip);
    g.quadraticCurveTo(cx-half*.01,tip-h*.035,cx+half*.13,tip+h*.06);
    g.bezierCurveTo(cx+half*.60,base-h*.52,cx+half*.97,base-h*.26,cx+half,base);
    g.closePath();g.globalAlpha=alpha;g.fillStyle=color;g.fill();
   };
   tongue(0,.05,'#e0662a',.96);
   tongue(.30,.20,'#e8792a',.97);
   tongue(.58,.40,'#f5a83c',.98);
   tongue(.80,.62,'#ffe9a8',1);
   g.globalAlpha=1;
  });
  return flameTex;
 }
 function glowTexture(){
  if(glowTex)return glowTex;
  glowTex=canvasTex(128,128,(g,w,h)=>{
   const r=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);
   r.addColorStop(0,'rgba(255,214,140,0.95)');r.addColorStop(.45,'rgba(255,158,74,0.45)');
   r.addColorStop(.78,'rgba(226,104,42,0.14)');r.addColorStop(1,'rgba(226,104,42,0)');
   g.fillStyle=r;g.fillRect(0,0,w,h);
  });
  return glowTex;
 }
 function bushFire(){
  const g=new T.Group();g.name='BushFire';
  const box=new T.Box3().setFromObject(bush||island);
  const centre=box.getCenter(V(0,0,0)),size=box.getSize(V(0,0,0));
  const bw=Math.min(Math.max(size.x,size.z),.42),bh=Math.min(Math.max(size.y,.12),.34);
  const baseY=box.min.y+bh*.46;
  g.position.set(centre.x,baseY,centre.z);
  const w=Math.max(bw*1.0,.20),h=Math.min(Math.max(bh*2.6,.42),.62);
  const cards=[];
  // a cluster of narrow tongues, not one big card, so the fire has a silhouette
  const tongues=[[0,0,1.00,0],[.34,.10,.74,1.3],[-.32,.14,.84,2.7],[.62,-.08,.50,4.1],[-.60,-.04,.56,5.2]];
  for(const [dx,dz,k,ph] of tongues){
   const cw=w*.62*k,ch=h*k;
   const m=new T.Mesh(new T.PlaneGeometry(cw,ch),new T.MeshBasicMaterial({
    map:flameTexture(),transparent:true,depthWrite:false,toneMapped:false,opacity:.94,side:T.DoubleSide}));
   m.geometry.translate(0,ch*.5,0);
   m.position.set(dx*bw,-h*.03,dz*bw);m.renderOrder=6;m.userData.phase=ph;
   g.add(m);cards.push(m);
  }
  const halo=new T.Mesh(new T.PlaneGeometry(w*2.4,h*2.5),new T.MeshBasicMaterial({
   map:glowTexture(),transparent:true,depthWrite:false,toneMapped:false,opacity:.20,
   blending:T.AdditiveBlending,side:T.DoubleSide}));
  halo.geometry.translate(0,h*1.15,0);halo.position.z=-.02;halo.renderOrder=5;g.add(halo);
  const warm=new T.Mesh(new T.PlaneGeometry(bw*2.2,bw*2.2),new T.MeshBasicMaterial({
   map:glowTexture(),transparent:true,depthWrite:false,toneMapped:false,opacity:.26,
   blending:T.AdditiveBlending,side:T.DoubleSide}));
  warm.renderOrder=6;warm.userData.offset=bw*.75;g.add(warm);
  const pool=new T.Mesh(new T.PlaneGeometry(bw*2.6,bw*2.6),new T.MeshBasicMaterial({
   map:glowTexture(),transparent:true,depthWrite:false,toneMapped:false,opacity:.30,
   blending:T.AdditiveBlending}));
  pool.rotation.x=-Math.PI/2;pool.position.y=-baseY+box.min.y+.012;pool.renderOrder=4;g.add(pool);
  const embers=[];
  const emberMat=new T.MeshBasicMaterial({map:glowTexture(),transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,opacity:.9});
  for(let i=0;i<14;i++){
   const s=.012+.012*((i*7)%5)/4;
   const m=new T.Mesh(new T.PlaneGeometry(s,s),emberMat.clone());
   m.userData={p:i/14,r:.05+.10*((i*3)%7)/6,ph:i*1.37};
   m.renderOrder=7;g.add(m);embers.push(m);
  }
  g.userData.step=(t,camera)=>{
   const yaw=Math.atan2(camera.position.x-g.getWorldPosition(V(0,0,0)).x,camera.position.z-g.getWorldPosition(V(0,0,0)).z);
   for(const c of cards){
    const ph=c.userData.phase;
    const s=1+.11*Math.sin(t*2.3+ph)+.055*Math.sin(t*5.9+ph*1.7);
    c.scale.set(1+(1-s)*.55,s,1);c.rotation.z=.055*Math.sin(t*1.9+ph);
    c.position.x=.012*Math.sin(t*1.3+ph);
    c.material.opacity=c.material.userData.base??(c.material.userData.base=c.material.opacity);
    c.material.opacity=c.material.userData.base*(.86+.14*Math.sin(t*3.7+ph*2.1));
   }
   halo.material.opacity=.18+.04*Math.sin(t*6.1);
   const gy=box.getCenter(V(0,0,0)).y-baseY;
   warm.position.set(0,gy+.02,0);
   warm.position.x+=Math.sin(yaw)*warm.userData.offset;
   warm.position.z+=Math.cos(yaw)*warm.userData.offset;
   warm.material.opacity=.24+.05*Math.sin(t*4.6+.3);
   pool.material.opacity=.27+.05*Math.sin(t*5.2+.7);
   for(const e of embers){
    const u=e.userData,k=((t*.24+u.p)%1);
    e.position.set(u.r*Math.sin(t*1.1+u.ph)*1.4+k*.05*u.r*10, h*.25+k*h*1.15, u.r*.35);
    e.material.opacity=.85*Math.sin(Math.PI*Math.min(1,k*1.06));
    e.material.rotation=t*.8+u.ph;
   }
   g.traverse(o=>{if(o.isMesh&&o.renderOrder>=5)o.rotation.y=yaw;});
   g.rotation.y=0;
   for(const c of cards)c.rotation.y=yaw;
   halo.rotation.y=yaw;
   for(const e of embers)e.rotation.y=yaw;
   warm.rotation.y=yaw;
  };
  propsRoot.add(g);
  return g;
 }
 let activeSet=null,camOff=null;
 function place(set,dx,dz,h,id,{frame='idle',flip=false,lift=0}={}){
  const g=new T.Group();g.position.copy(spot(set,dx,dz));g.position.y+=lift;g.name=id;castRoot.add(g);
  const s=sprite(cast,id,{frame,height:h});
  if(flip)s.userData.billboard.scale.x=-1;
  g.add(s);return g;
 }
 function placeProp(set,dx,dz,h,id,{frame='idle',flip=false,lift=0,shadow=true}={}){
  const g=new T.Group();g.position.copy(spot(set,dx,dz));g.position.y+=lift;g.name=id;propsRoot.add(g);
  const s=sprite(cast,id,{frame,height:h,shadow});
  if(flip)s.userData.billboard.scale.x=-1;
  g.add(s);return g;
 }
 function clearCast(){for(const o of [...castRoot.children])o.removeFromParent();for(const o of [...propsRoot.children])o.removeFromParent();fire=null;}
 const TINT={day:[1,1,1],night:[.52,.60,.86],dawn:[.95,.82,.74]};
 function set(s){
  clearCast();activeSet=s?.set??null;camOff=s?.cam??null;if(!s)return;
  const t=TINT[s.light]??TINT.day;tint(castRoot,...t);
  if(s.castTint)tint(castRoot,...s.castTint.map((k,i)=>t[i]*k));
  tint(propsRoot,...t);
  for(const [dx,dz,h,id,flip] of s.cast??[])place(s.set,dx,dz,h,id,{flip:!!flip,lift:s.lift??0});
  for(const [dx,dz,h,id,flip] of s.props??[])placeProp(s.set,dx,dz,h,id,{flip:!!flip,lift:s.lift??0});
  if(s.prop==='bushfire')fire=bushFire();
 }
 function state(){return {set:activeSet,cast:castRoot.children.map(o=>o.name).sort(),props:propsRoot.children.map(o=>o.name)};}
 let fire=null,clock=0;
 function update(camera,dt=0){
  faceCamera(castRoot,camera);faceCamera(propsRoot,camera);
  if(fire){clock+=dt;fire.userData.step(clock,camera);}
 }
 function animating(){return !!fire;}
 function faces(camera){
  const v=new T.Vector3(),q=new T.Quaternion(),n=new T.Vector3(),d=new T.Vector3(),out=[];
  for(const r of [castRoot,propsRoot])r.traverse(g=>{
   const pivot=g.userData.billboard;if(!pivot)return;
   g.getWorldPosition(v);n.set(0,0,1).applyQuaternion(pivot.getWorldQuaternion(q));d.copy(camera.position).sub(v).normalize();
   out.push({name:g.parent?.name||g.name,yawError:+(Math.abs(Math.atan2(n.x*d.z-n.z*d.x,n.x*d.x+n.z*d.z))*180/Math.PI).toFixed(2),tilt:+(Math.acos(Math.max(-1,Math.min(1,n.dot(d))))*180/Math.PI).toFixed(1)});
  });
  return out;
 }
 function propSpot(){if(!fire)return null;const p=fire.getWorldPosition(V(0,0,0));const g=groups[activeSet];if(g)g.worldToLocal(p);return [+p.x.toFixed(3),+p.y.toFixed(3),+p.z.toFixed(3)];}
 function probe(set_,dx,dz){try{const p=spot(set_,dx,dz);return [+p.x.toFixed(3),+p.y.toFixed(3),+p.z.toFixed(3)]}catch(e){return null}}
 return {set,state,update,faces,focus,probe,animating,propSpot};
}
