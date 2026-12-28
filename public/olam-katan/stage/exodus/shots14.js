import * as T from './vendor.js';
import {sprite,faceCamera} from './cast.js';
const mats=new Map();
const mat=(color,roughness=.86)=>{if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness}));return mats.get(color);};
const cloak=(geo,m,x,y,z,parent)=>{const node=new T.Mesh(geo,m);node.position.set(x,y,z);node.castShadow=true;node.receiveShadow=true;parent.add(node);return node;};
export async function buildShots(island,scene,cast,shots,guides){
 const top=island.getObjectByName('Vaera_Continuous_Terrain');assert(top,'terrain');
 island.updateMatrixWorld(true);
 const root=new T.Group();root.name='VaeraStoryBlocking';scene.add(root);root.visible=false;
 const castRoot=new T.Group();castRoot.name='VaeraCast';root.add(castRoot);
 const terrainRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,24);
 const views=Object.fromEntries(guides.slices.map(o=>[o.id,o]));
 const river=['Vaera_Nile_Surface','Vaera_Nile_Cutaway_Falls'].map(id=>island.getObjectByName(id));
 const originals=river.map(o=>o.geometry.attributes.color);
 const reddish=originals.map(attr=>{
  const red=new T.Color('#98565a'),ar=new Float32Array(attr.count*3);
  for(let i=0,k=0;i<attr.count;i++){
   const s=.80+1.34*(attr.getY(i)-.24)+.08*attr.getZ(i); ar[k++]=red.r*s;ar[k++]=red.g*s;ar[k++]=red.b*s;
  }return new T.BufferAttribute(ar,3);
 });
 const setMap=Object.fromEntries(guides.slices.map(v=>[v.id,island.getObjectByName(v.root)]));
 const position=(set,u,v)=>setMap[set].localToWorld(new T.Vector3(u,0,v));
 const pavers={court:.68,household:.522};
 function ground(set,p,u,v){
  terrainRay.ray.origin.set(p.x,8,p.z);const found=terrainRay.intersectObject(top,false)[0];assert(found,`terrain outside ${set}/${u}/${v}`);
  const floor=found.point.y;return set==='court'&&u>-.98&&u<.98&&v>-.65&&v<.50?Math.max(floor,pavers.court,(u>-.96&&u<.96&&v<-.094&&v>-.67)?.78:0):set==='household'?Math.max(floor,pavers.household):floor;
 }
 function at(set,u,v){const p=position(set,u,v);p.y=ground(set,p,u,v);return p;}
 function rod(set,u,v,h,pose='standing'){
  const p=at(set,u,v),g=new T.Group();g.position.copy(p);g.rotation.y=setMap[set].rotation.y+(pose==='ground'?Math.PI*.41:.09);root.add(g);
  if(pose==='ground')g.rotation.z=-Math.PI*.485;
  const path=new T.CatmullRomCurve3([new T.Vector3(0,.0,0),new T.Vector3(.009,h*.42,0),new T.Vector3(-.016,h*.78,.005),new T.Vector3(.016,h*.92,-.005),new T.Vector3(.082,h*.95,.005),new T.Vector3(.116,h*.88,.005)]);
  cloak(new T.TubeGeometry(path,16,.016,7,false),mat('#895a39'),0,.024,0,g);
 }
 function tanin(){
  const u=.19,v=.15,set='court',p=at(set,u,v),g=new T.Group();g.position.copy(p);g.rotation.y=setMap[set].rotation.y;root.add(g);
  const path=new T.CatmullRomCurve3([[-.24,.039,.12],[-.16,.046,.01],[-.095,.052,-.05],[-.015,.072,-.02],[.03,.079,.07],[.095,.09,.053],[.135,.105,-.04],[.18,.115,-.107]].map(v=>new T.Vector3(...v)));
  cloak(new T.TubeGeometry(path,24,.040,8,false),mat('#87834f'),0,0,0,g);
  const head=cloak(new T.SphereGeometry(.055,9,6),mat('#9a9457'),.204,.111,-.143,g);head.scale.set(.81,.68,1.18);
 }
 function frog(u,v,mul){
  const p=at('household',u,v),g=new T.Group();g.position.copy(p);g.scale.setScalar(mul);g.rotation.y=setMap.household.rotation.y-.38+u;root.add(g);
  const s=(x,y,z,a,b,c,col)=>{const w=cloak(new T.SphereGeometry(1,10,7),mat(col),x,y,z,g);w.scale.set(a,b,c);};
  s(0,.049,0,.071,.047,.080,'#7f925a');s(0,.065,.053,.061,.035,.041,'#9b9f62');
  for(const x of [-.049,.049])s(x,.029,-.018,.036,.027,.056,'#788756');
  for(const x of [-.033,.033]){s(x,.089,.060,.017,.019,.016,'#8d9d64');s(x,.096,.073,.006,.008,.006,'#4c513d');}
 }
 function stones(set,kind){
  const rand=(i,j)=>{const x=Math.sin(i*8.12+j*127.11+63.7)*43758.54;return x-Math.floor(x);};
  const n=kind==='hail'?84:kind==='arov'?46:25;
  const geo=new T.IcosahedronGeometry(1,0);
  const material=new T.MeshStandardMaterial({roughness:.91, vertexColors:false});
  const mesh=new T.InstancedMesh(geo,material,n), o=new T.Object3D();
  mesh.name=kind;
  for(let i=0;i<n;i++){
   const u=kind==='hail'?-1.29+2.38*rand(i,0):kind==='arov'?-.92+1.85*rand(i,0):-.37+.72*rand(i,0),
     v=kind==='hail'?-.75+1.55*rand(i,1):kind==='arov'?-.33+.90*rand(i,1):.28+.55*rand(i,1), loc=at(set,u,v);
   const h=kind==='hail'?.11+1.45*rand(i,2):kind==='arov'?.26+.74*rand(i,2):.04+.23*rand(i,2), f=rand(i,3),size=kind==='hail'?.025+f*.018:kind==='arov'?.017+f*.020:.019+f*.017;
   o.position.copy(loc);o.position.y+=h;o.rotation.set(.36+i*.41,.39+i*.57,i);o.scale.set(size,size*(kind==='hail'?1.25:.78),size*.81);o.updateMatrix();
   mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(kind==='hail'?i%7===0?'#eebe84':i%2?'#d3f1ff':'#a2bdcf':kind==='arov'?i%3?'#66564a':'#857358':'#c4a17a'));
  }
  root.add(mesh);
 }
 function stock(u,v,k,col){
  const p=at('goshen',u,v),g=new T.Group();g.position.copy(p);g.scale.setScalar(k);g.rotation.y=setMap.goshen.rotation.y-.65+u;root.add(g);
  const blob=(x,y,z,a,b,c,color,ico=false)=>{const w=cloak(ico?new T.IcosahedronGeometry(1,1):new T.SphereGeometry(1,9,6),mat(color),x,y,z,g);w.scale.set(a,b,c);};
  blob(0,.145,0,.096,.087,.140,col,true);blob(0,.163,.128,.053,.062,.048,'#ac9274');
  for(const x of [-.053,.053]){for(const z of [-.071,.075])blob(x,.056,z,.014,.059,.017,'#977e66');blob(x*.79,.209,.129,.022,.014,.020,'#bba78a');}
 }
 function actor(set,id,u,v,h,flip){
  // Workshop sprite, locked square to the camera each frame by faceCamera.
  const p=at(set,u,v);
  const g=new T.Group();g.position.copy(p);g.position.y+=.009;g.name=id;castRoot.add(g);
  const a=sprite(cast,id,{height:h,alphaTest:.12,shadow:false});
  if(flip)a.userData.billboard.scale.x=-1;
  g.add(a);
  const sh=new T.Mesh(new T.CircleGeometry(h*.18,22),new T.MeshBasicMaterial({color:'#44352f',transparent:true,opacity:.14,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  sh.position.copy(p);sh.position.y+=.014;sh.rotation.x=-Math.PI/2;sh.scale.set(1,.69,1);root.add(sh);
  if(set==='nile')assert(p.y>-.04,`Actor too wet: ${id} ${p.y}`);
 }
 function clear(){
  for(const o of [...root.children])if(o!==castRoot)o.removeFromParent();
  for(const o of [...castRoot.children])o.removeFromParent();
  river.forEach((o,i)=>o.geometry.setAttribute('color',originals[i]));root.visible=false;
 }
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
 function select(id){clear();const shot=shots.frames.find(o=>o.id===id);assert(shot,`shot ${id}`);root.visible=true;
  for(const [actorId,u,v,h,flip] of shot.actors)actor(shot.set,actorId,u,v,h,flip);
  if(shot.prop==='rod')rod('court',-.03,.30,.62);
  if(shot.prop==='tanin')tanin();
  if(shot.prop==='warning-rod')rod('nile',-.71,-.215,.60);
  if(shot.prop==='after-rod')rod('nile',-.22,-.15,.60);
  if(shot.prop==='frogs')for(const [u,v,k] of [[-.53,.45,1],[-.46,.26,.82],[-.21,.31,.77],[.17,.47,1.05],[.33,.11,.78],[-.92,.46,.76]])frog(u,v,k);
  if(['dust','arov','hail'].includes(shot.prop))stones(shot.set,shot.prop);
  if(shot.prop==='dust')rod('workyard',.10,.54,.56);
  if(shot.prop==='stock')for(const [u,v,k,col] of [[-.28,.23,1,'#e8dac0'],[.13,.59,.85,'#e9dcc8'],[.39,.08,.82,'#d9c6a9']])stock(u,v,k,col);
  if(shot.water==='red')river.forEach((o,i)=>o.geometry.setAttribute('color',reddish[i]));
  return {shot,view:views[shot.set]};
 }
 return {select,clear,update,faces};
}
function assert(value,message){if(!value)throw Error(message);}
