import * as T from './vendor.js';
import {RoundedBoxGeometry} from './vendor.js';
import {sprite,faceCamera} from './cast.js';
const ink=(n,k)=>{const t=Math.sin(n*82.71+k*17.13+.923)*43758.5453;return t-Math.floor(t);};
const C=(x,y,z)=>new T.Vector3(x,y,z);
function need(v,k){if(!v)throw Error(`Bo rehearsal: ${k}`);return v;}
export async function buildShots(island,scene,cast,score,sectors){
 const stage=new T.Group();stage.name='BoSceneBlocking';scene.add(stage);
 const castRoot=new T.Group();castRoot.name='BoCast';stage.add(castRoot);
 island.updateMatrixWorld(true);
 const terrain=need(island.getObjectByName('Bo_Continuous_Terrain'),'terrain');
 const crops=need(island.getObjectByName('Dressing_Standing_Crops_PreLocusts'),'crop group');
 const field=need(island.getObjectByName('Slice_02_Bo_Fields'),'field root');
 const fronds=[];island.traverse(o=>{if(/^Bent.palm.frond/.test(o.name))fronds.push(o);});
 const views=Object.fromEntries(sectors.slices.map(v=>[v.id,v]));
 const sets=Object.fromEntries(sectors.slices.map(v=>[v.id,need(island.getObjectByName(v.root),v.root)]));
 const ray=new T.Raycaster(C(0,9,0),C(0,-1,0),0,25);
 function local(set,x,z,h=0){const p=sets[set].localToWorld(C(x,0,z));ray.ray.origin.set(p.x,9,p.z);const y=need(ray.intersectObject(terrain,false)[0],`ground ${set} ${x} ${z}`).point.y;
  p.y=Math.max(y,set==='court'&&Math.abs(x)<1.135&&z>-.805&&z<.485?.730:0,set==='threshold'&&x>-1.15&&x<.95&&z>-.695&&z<.755?.597:0)+h;return p;
 }
 function anchor(set,x,z,h=0){const g=new T.Group();stage.add(g);g.position.copy(local(set,x,z,h));g.quaternion.copy(sets[set].quaternion);return g;}
 function mesh(g,geo,col,x,y,z,scale,opts={}){
  const color=new T.Color(col),m=new T.MeshStandardMaterial({color,roughness:.84,...opts}),o=new T.Mesh(geo,m);
  g.add(o);o.position.set(x,y,z);if(scale)o.scale.fromArray(scale);o.castShadow=true;o.receiveShadow=true;return o;
 }
 function sphere(g,col,x,y,z,a,b,c,opts){return mesh(g,new T.SphereGeometry(1,10,7),col,x,y,z,[a,b,c],opts);}
 function clay(g,col,x,y,z,w,h,d,round=.009){return mesh(g,new RoundedBoxGeometry(w,h,d,1,Math.min(round,h*.24,w*.24,d*.24)),col,x,y,z);}
 function peg(g,col,x,y,z,w,h,v=w){return mesh(g,new T.CylinderGeometry(w,v,h,9),col,x,y,z);}
 function actor(shot,id,x,z,h,flip=false){
  // Workshop sprite, locked square to the camera each frame by faceCamera.
  const g=new T.Group();g.position.copy(local(shot.set,x,z,.009));g.name=id;castRoot.add(g);
  const a=sprite(cast,id,{height:h,alphaTest:.12,shadow:false});
  a.userData.material.color.set(shot.light==='midnight'?'#a0acd2':shot.light==='lamplight'?'#fae3bc':'#fff1d9');
  if(flip)a.userData.billboard.scale.x=-1;
  g.add(a);
  const p=new T.Mesh(new T.CircleGeometry(h*.154,20),new T.MeshBasicMaterial({color:'#392b2e',transparent:true,opacity:.23,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));p.position.copy(local(shot.set,x,z,.012));p.scale.set(1,.74,1);p.rotation.x=-Math.PI/2;stage.add(p);
 }
 function staff(set,x,z,h=.59){const g=anchor(set,x,z,.015);g.rotation.z=-.21;const path=new T.CatmullRomCurve3([C(0,0,0),C(.009,h*.46,0),C(.012,h*.82,0),C(.045,h*.99,0),C(.10,h*.91,0)]);mesh(g,new T.TubeGeometry(path,12,.013,7,false),'#8f623b',0,0,0);}
 function swarm(){
  const g=anchor('fields',-.27,-.05);g.name='LocustSwarm_Held';
  const part=(geo,color,count)=>{const m=new T.MeshStandardMaterial({color,roughness:.87,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.055});const o=new T.InstancedMesh(geo,m,count);g.add(o);return o;};
  const n=51, body=part(new T.IcosahedronGeometry(1,0),'#ebd5a4',n),wings=part(new T.CircleGeometry(1,7),'#e2ca92',n*2),o=new T.Object3D(),p=new T.Vector3();
  for(let i=0;i<n;i++){
   const x=-.87+1.72*ink(i,0),y=.17+.85*ink(i,1)+.17*Math.sin(x*3),z=-.79+1.42*ink(i,2),size=.027+.023*ink(i,3),yaw=1.01+ink(i,4)*1.3;
   o.position.set(x,y,z);o.rotation.set(.24-.66*ink(i,2),yaw,.20);o.scale.set(size*.40,size*.38,size);o.updateMatrix();body.setMatrixAt(i,o.matrix);
   body.setColorAt(i,new T.Color(i%3?'#8d7950':'#bea475'));
   for(const [j,d] of [[0,-1],[1,1]]){
    p.set(d*size*.54,.020,size*.06).applyAxisAngle(C(0,1,0),yaw);o.position.set(x+p.x,y+p.y,z+p.z);o.rotation.set(-1.05,d*.10+yaw,.38*d);o.scale.set(size*.82,size*.55,1);o.updateMatrix();wings.setMatrixAt(2*i+j,o.matrix);wings.setColorAt(2*i+j,new T.Color(i%3?'#c9b47e':'#e5c999'));
   }
  }
 }
 function marks(){
  const g=anchor('threshold',-.54,.15);g.name='Lintel_And_Two_Posts';
  for(const side of [-1,1]){
   for(let i=0;i<4;i++)clay(g,i%2?'#a53f3f':'#91363c',side*.261+(i%2?.006:-.003),.241+i*.070,.205,.038+i%3*.004,.077,.011,.002);
  }
  for(let i=0;i<8;i++)clay(g,i%2?'#a53f3f':'#91363c',-.234+i*.067,.651+Math.sin(i)*.011,.223,.073,.035+(i%2)*.009,.011,.002);
  g.traverse(o=>{if(o.isMesh){o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.27;}});
 }
 function lamp(x=.47,z=.03,person=false){
  const g=anchor('threshold',x,z,person?.48:.216);g.name='Low_Clay_Lamp';
  sphere(g,'#b27848',0,.014,0,.064,.025,.041);sphere(g,'#79513d',.023,.025,-.015,.032,.006,.019);
  sphere(g,'#ffc173',.057,.051,.005,.014,.041,.014,{emissive:0xffa951,emissiveIntensity:.45});
  const l=new T.PointLight(0xffad54,2.75,2.8,1.72);l.position.set(.08,.18,.13);g.add(l);
 }
 function table(){
  const g=anchor('threshold',.39,.08,.214);
  sphere(g,'#b78157',-.075,.017,-.005,.101,.018,.071);
  sphere(g,'#d3ad73',-.077,.033,-.012,.093,.009,.064);
  for(let i=0;i<5;i++){const o=clay(g,i%2?'#d4ad72':'#e2c694',.052+i*.013,.011+i*.009,.01,.077,.010,.063,.004);o.rotation.y=i*.27;}
  const jar=peg(g,'#885738',.15,.035,-.053,.035,.07,.059);jar.rotation.z=.04;
  for(let i=0;i<4;i++){const o=sphere(g,'#738155',-.031+i*.019,.034,.043,.027,.009,.013);o.rotation.y=.3+i*.44;}
 }
 function clothed(set,x,z,k,style,walk=false,load=false){
  const g=anchor(set,x,z);g.name=load?'Traveler_With_Wrapped_Bowl':'Covered_Figure';g.scale.setScalar(k);g.rotateY(walk?.07:style%2?.35:-.28);
  const colors=[['#8b6e52','#c4aa83','#ad8663'],['#667365','#b5a68c','#987d61'],['#927657','#cbbb9a','#b98f60'],['#79677a','#c1a582','#997851'],['#8c8071','#b9b69b','#a98060']];const [robe,scarf,skin]=colors[style%colors.length];
  const stride=walk?.034:.010;
  for(const s of [-1,1]){
   sphere(g,'#604c43',s*.045,.024,s*stride,.033,.023,.057);
   sphere(g,robe,s*.085,.23,s*.026,.031,.083,.037);
   sphere(g,skin,s*.085,.155,s*.030,.024,.028,.026);
  }
  peg(g,robe,0,.18,0,.063,.293,.108);
  sphere(g,robe,0,.292,0,.099,.067,.055);
  sphere(g,skin,0,.376,.005,.051,.064,.046);
  sphere(g,scarf,0,.403,-.011,.056,.053,.051);
  clay(g,scarf,0,.366,-.042,.10,.095,.030,.011);
  g.traverse(o=>{if(o.isMesh){o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.16;}});
  if(load){sphere(g,'#a48a68',-.091,.285,-.064,.088,.057,.061);const wrap=clay(g,'#c0a98d',-.086,.286,-.104,.108,.075,.044,.010);wrap.rotation.z=.26;}
 }
 function flock(set,x,z,k,col){
  const g=anchor(set,x,z);g.scale.setScalar(k);g.rotateY(.24);
  sphere(g,col,0,.151,0,.087,.085,.122);sphere(g,'#ad9477',0,.172,.11,.046,.059,.048);
  for(const x of [-.046,.046])for(const z of [-.06,.063])peg(g,'#9a836b',x,.052,z,.012,.102,.016);
  for(const x of [-.036,.036])sphere(g,col,x,.203,.10,.025,.016,.015);
 }
 function crowd(set){
  const travel=set==='departure';const coords=travel?[[.07,.77,1.02],[-.26,.38,.86],[.24,.19,.71],[.04,-.11,.99],[-.31,-.41,.73],[.17,-.71,.98],[-.29,-.86,.89]]:[[-.07,.62,1.02],[.30,.26,.72],[-.30,.10,.95],[.02,-.10,.89],[-.23,-.39,1.0],[.27,-.62,.77]];
  for(const [i,[x,z,k]] of coords.entries())clothed(set,x,z,k,i,true,!!(i%2));
  for(const [x,z,k,col] of [[.33,.56,.87,'#e2d2ae'],[.62,.37,.74,'#d2c0a2'],[-.34,.69,.72,'#c0ae8b']])flock(set,x,z,k,col);
 }
 function clear(){
  stage.traverse(o=>{if(o.userData?.billboard)return;o.geometry?.dispose();o.material?.dispose();});stage.clear();stage.add(castRoot);castRoot.clear();stage.visible=false;crops.visible=true;for(const o of fronds)o.visible=true;
 }
 function select(id){clear();const shot=need(score.frames.find(o=>o.id===id),id);stage.visible=true;
  for(const a of shot.actors??[])actor(shot,...a);
  for(const prop of shot.props??[]){
   if(prop==='staff')staff(shot.set,shot.set==='fields'?-.61:.13,shot.set==='fields'?.51:.38);
   if(prop==='swarm')swarm();
   if(prop==='eaten'){crops.visible=false;for(const o of fronds)o.visible=false;}
   if(prop==='light')lamp(.54,.04);
   if(prop==='marks')marks();
   if(prop==='meal')table();
   if(prop==='home'){
    clothed('threshold',.21,.22,.91,1);clothed('threshold',.68,-.12,.74,2);clothed('threshold',.61,.36,.56,3);
   }
   if(prop==='elder')clothed('threshold',.18,.23,.97,2);
   if(prop==='family'){
    clothed('threshold',.02,.29,1,2);clothed('threshold',.26,.51,.61,3);clothed('threshold',.58,.29,.82,1);
   }
   if(prop==='crowd')crowd(shot.set);
  }
  return {shot,view:views[shot.set]};
 }
 function state(){return {crops:crops.visible,fronds:fronds.every(o=>o.visible),swarm:!!stage.getObjectByName('LocustSwarm_Held'),marks:!!stage.getObjectByName('Lintel_And_Two_Posts'),lamp:!!stage.getObjectByName('Low_Clay_Lamp'),travelers:stage.children.filter(o=>o.name==='Traveler_With_Wrapped_Bowl').length};}
 function update(camera){faceCamera(castRoot,camera);}
 function faces(camera){
  const v=new T.Vector3(),q=new T.Quaternion(),n=new T.Vector3(),d=new T.Vector3(),out=[];
  castRoot.traverse(g=>{
   const pivot=g.userData.billboard;if(!pivot)return;
   g.getWorldPosition(v);n.set(0,0,1).applyQuaternion(pivot.getWorldQuaternion(q));d.copy(camera.position).sub(v).normalize();
   out.push({name:g.parent?.name||g.name,yawError:+(Math.abs(Math.atan2(n.x*d.z-n.z*d.x,n.x*d.x+n.z*d.z))*180/Math.PI).toFixed(2),tilt:+(Math.acos(Math.max(-1,Math.min(1,n.dot(d))))*180/Math.PI).toFixed(1)});
  });
  return out;
 }
 return {select,clear,state,update,faces};
}
