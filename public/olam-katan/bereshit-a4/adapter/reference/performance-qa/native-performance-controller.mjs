// Manual untimed reference only. The host must supply actual native go() measured
// layout and trusted app ownership, no URL/event imitation. It operates ONLY the
// existing world camera/mesh group; study wheel remains 2.15; no new scene/renderer.
import {boundaryPlan,mountBoundaryCast} from '../../boundary/prefix.mjs';
import {createNativeRehearsal,validateManifest,nativeGrassCaps,floorAt} from './native-rehearsal-performance.mjs';
import {planPerformanceFocus,PERFORMANCE_FOCUS_CAP} from './native-performance.mjs';
const ANGLE=Math.PI*.46,ELEV=.48,DIST=28;
const owners=new WeakMap(),verified=new WeakSet();
const MANIFEST_SHA="1e9787c769e5ffa365a9f7ad431fff1986baa6f1442078f262c285cc9f4d3985";
const freeze=x=>{if(x&&typeof x==="object"){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
export async function verifyPerformanceManifestBytes(raw,crypto=globalThis.crypto){
 invariant(crypto?.subtle&&raw instanceof Uint8Array,"verified manifest bytes required");
 const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",raw)),v=>v.toString(16).padStart(2,"0")).join("");
 invariant(h===MANIFEST_SHA,"performance manifest digest mismatch");
 const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));validateManifest(m);freeze(m);verified.add(m);return m;
}
const valid=w=>w?.viewMode==='stage'&&w.currentParsha?.id===1&&w.currentAliyahIndex===3;
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)};
const closeEnough=(a,b,t=.0001)=>Math.abs(a-b)<=t;
const snapshots=['zoom','targetZoom','orbitAngle','targetOrbitAngle','orbitElevation','targetOrbitElevation'];
function cloneState(w){
 invariant(w.cameraTarget?.clone&&w.desiredCameraTarget?.clone&&w.camera?.isOrthographicCamera,'native camera contract absent');
 const state={cameraTarget:w.cameraTarget.clone(),desiredCameraTarget:w.desiredCameraTarget.clone()};
 for(const k of snapshots){invariant(Number.isFinite(w[k]),'missing native camera '+k);state[k]=w[k]}
 return state;
}
function syncExistingCamera(w){
 const t=w.cameraTarget,r=w.orbitAngle,e=w.orbitElevation;
 w.camera.position.set(t.x+Math.cos(r)*Math.cos(e)*DIST,t.y+Math.sin(e)*DIST,t.z+Math.sin(r)*Math.cos(e)*DIST);
 w.camera.zoom=w.zoom*(w.frameScale||1);w.updateCameraFrustum();w.camera.lookAt(t);w.camera.updateMatrixWorld(true);
}
function restore(w,state){
 w.cameraTarget.copy(state.cameraTarget);w.desiredCameraTarget.copy(state.desiredCameraTarget);
 for(const k of snapshots)w[k]=state[k];
 syncExistingCamera(w); // use the current native frameScale/viewOffset on resize, never a separate viewOffset.
}
function apply(w,p){
 invariant(p?.ok&&p.zoom<=PERFORMANCE_FOCUS_CAP&&p.angle===ANGLE&&p.elevation===ELEV,'unvalidated shot or lens');
 w.cameraTarget.set(...p.target);w.desiredCameraTarget.copy(w.cameraTarget);
 w.zoom=w.targetZoom=p.zoom;w.orbitAngle=w.targetOrbitAngle=p.angle;w.orbitElevation=w.targetOrbitElevation=p.elevation;
 syncExistingCamera(w);
}
function checkLayout(w,layout){
 const v=layout?.viewport,b=layout?.safe,scope=layout?.scope;
 if(!v||!b||scope?.mode!=='performance'||scope.viewMode!=='stage'||scope.parshaId!==1||scope.aliyahIndex!==3||
   scope.insightsOpen!==false||scope.controlsHidden!==true||scope.layoutStable!==true||layout.pointerIdle!==true)return false;
 const nums=[v.width,v.height,b.left,b.top,b.width,b.height,w.frameScale];
 if(!nums.every(Number.isFinite)||v.width<=0||v.height<=0||b.width<=0||b.height<=0)return false;
 const expected=Math.min(b.width/(v.height*1.19),b.height/(v.height*.9));
 if(!closeEnough(w.frameScale,expected))return false;
 // Must be the actual existing go() viewOffset. Never change it here.
 const o=w.camera.view;
 return !!o?.enabled&&closeEnough(o.fullWidth,v.width)&&closeEnough(o.fullHeight,v.height)&&
  closeEnough(o.offsetX,(v.width-b.width)/2-b.left)&&closeEnough(o.offsetY,(v.height-b.height)/2-b.top)&&
  closeEnough(o.width,v.width)&&closeEnough(o.height,v.height);
}
const layoutKey=l=>JSON.stringify([l.viewport,l.safe,l.scope,l.pointerIdle]);
const settled=w=>!w.flightActive&&!w.adamLeap?.active&&!w.isPointerDown&&
 w.cameraTarget.distanceTo(w.desiredCameraTarget)<.002&&closeEnough(w.zoom,w.targetZoom,.002)&&
 closeEnough(w.orbitAngle,w.targetOrbitAngle,.002)&&closeEnough(w.orbitElevation,w.targetOrbitElevation,.002);

export function createNativePerformanceController(T,world,manifest,textures,propsRoot,readNativeLayout,includeBoundary=false,settlement=null){
 invariant(verified.has(manifest),'Unverified performance manifest bytes');
 validateManifest(manifest);
 invariant(valid(world)&&!owners.has(world)&&world.lowPolyStage?.propsRoot===propsRoot&&propsRoot?.parent===world.lowPolyStage.group,'wrong native stage ownership');
 invariant(world.stageGroup?.isGroup&&typeof readNativeLayout==='function'&&typeof world.updateCameraFrustum==='function'&&world.frustumSize===15.2,'native mount not ready');
 world.stageGroup.updateWorldMatrix(true,true);
 // All math assumes identity native stage transform and exact original geometry.
 const I=new T.Matrix4();invariant(world.stageGroup.matrixWorld.equals(I),'stage transform no longer identity');
 const state=cloneState(world);
 invariant(settled(world),'wait for current native flight/gesture to settle');
 const layout=readNativeLayout();
 invariant(checkLayout(world,layout),'actual native performance layout or camera offset not ready');
 const key=layoutKey(layout),nativeGroup=world.lowPolyStage.group,nativeStage=world.stageGroup,camera=world.camera;
 // Sample actual grass on exact native geometry, not a rounded prior fixture.
 const caps=nativeGrassCaps(world);
 const legacy=planPerformanceFocus({manifest,floorAt:(_parent,o)=>floorAt(T,world,caps,o.x,o.z),viewport:layout.viewport,safe:layout.safe,scope:layout.scope});
 invariant(legacy.ok,'hold unvalidated native shot: '+legacy.reason);
 const prefix=includeBoundary?boundaryPlan(manifest,o=>floorAt(T,world,caps,o.x,o.z),layout):[];
 const suffix=settlement?settlement.plan(manifest,o=>floorAt(T,world,caps,o.x,o.z),layout):[];
 const suffixStart=prefix.length+legacy.shots.length;
 const plan=(prefix.length||suffix.length)?{...legacy,shots:[...prefix,...legacy.shots,...suffix]}:legacy;
 let adapter=null,extra=null,late=null,closed=false,index=0;
 const same=()=>valid(world)&&world.stageGroup===nativeStage&&world.lowPolyStage?.group===nativeGroup&&world.lowPolyStage?.propsRoot===propsRoot&&world.camera===camera;
 const current=()=>!closed&&owners.get(world)===owner;
 const owner={};
 function close(){
  if(closed)return;closed=true;
  late?.close();extra?.close();if(adapter)adapter.close();
  if(owners.get(world)===owner){owners.delete(world);if(same())restore(world,state)}
 }
 function stable(){
  if(!current()||!same()||world.flightActive||world.adamLeap?.active||world.isPointerDown)return false;
  const now=readNativeLayout();
  return checkLayout(world,now)&&layoutKey(now)===key;
 }
 function show(i){
  const isBoundary=i<prefix.length;
  const isSuffix=i>=suffixStart;adapter.root.visible=!isBoundary&&!isSuffix;
  if(late)late.root.visible=isSuffix;
  if(extra)extra.root.visible=isBoundary;
  if(isSuffix)return late.set(plan.shots[i]);
  return isBoundary?extra.set(plan.shots[i].shotId):adapter.setPerformanceShot(plan.shots[i].shotId);
 }
 function setManualShot(i){
  if(!stable()){close();return false}
  invariant(Number.isInteger(i)&&i>=0&&i<plan.shots.length,'not a planned native shot');
  try{apply(world,plan.shots[i]);index=i;if(!show(i)){close();return false}return true}catch(e){close();throw e}
 }
 // Called after native animate() camera update, before labels/render. Do not fight
 // native changes: abort synchronously if the host transition happened unexpectedly.
 function frame(){
  if(!stable()){close();return false}
  const p=plan.shots[index];
  if(!closeEnough(world.zoom,p.zoom,.002)||!closeEnough(world.targetZoom,p.zoom,.002)||
    !closeEnough(world.orbitAngle,p.angle,.002)||!closeEnough(world.orbitElevation,p.elevation,.002)||
    world.cameraTarget.distanceTo(new T.Vector3(...p.target))>=.002||
    world.desiredCameraTarget.distanceTo(new T.Vector3(...p.target))>=.002||
    !closeEnough(world.camera.zoom,p.zoom*world.frameScale,.002)||
    world.camera.position.distanceTo(new T.Vector3(p.target[0]+Math.cos(p.angle)*Math.cos(p.elevation)*DIST,p.target[1]+Math.sin(p.elevation)*DIST,p.target[2]+Math.sin(p.angle)*Math.cos(p.elevation)*DIST))>=.002){
   close();return false;
  }
  return adapter.frame()&&(!extra||!extra.root.visible||extra.frame())&&(!late||!late.root.visible||late.frame());
 }
 try{
  owners.set(world,owner);
  // Snap actual native camera before revealing any new cast (deliberate cut, no tween).
  apply(world,plan.shots[0]);
  adapter=createNativeRehearsal(T,world,manifest,textures,propsRoot,legacy.shots.map(p=>p.shotId));
  if(suffix.length)late=settlement.mount(T,world,manifest,textures,caps,suffix);
  if(prefix.length){extra=mountBoundaryCast(T,world,manifest,textures,caps);show(0)}
 }catch(e){close();throw e}
 return {plan,get currentIndex(){return index},get closed(){return closed},root:adapter.root,setManualShot,frame,close,beforeNativeChange:close};
}
