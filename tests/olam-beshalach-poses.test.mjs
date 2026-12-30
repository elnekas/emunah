import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GLTFLoader,Group,Vector3} from '../public/olam-katan/stage/exodus/vendor.js';
import {g as parshas} from '../public/olam-katan/runtime/part-6WPW2R7B.js';
import {poses} from '../public/olam-katan/stage/beshalach-held.js';
import {prepare} from '../public/olam-katan/stage/beshalach-island.js';
const base=new URL('../public/olam-katan/stage/exodus/',import.meta.url);
const part=parshas[15];
const expected=[
 {id:'a1-pillar',a:1,ref:'13:17–22',water:'closed',yaw:-300,meshes:21,triangles:10368},
 {id:'a3-before',a:3,ref:'14:19–21',water:'closed',yaw:0,meshes:2,triangles:2000},
 {id:'a3-crossing',a:3,ref:'14:21–22',water:'open',yaw:0,meshes:20,triangles:6400},
 {id:'a4-return',a:4,ref:'14:26–31',water:'closed',yaw:0,meshes:2,triangles:2000},
 {id:'a4-miriam',a:4,ref:'15:20–21',water:'closed',yaw:-60,meshes:20,triangles:6740}
];
const files={
 '16-island.glb':{bytes:2434612,sha:'a388cc57a5f75f139a484710576e59e3c68712053bc68e5816c567d95af36b92'},
 '16-views.glb':{bytes:1529380,sha:'28befa63bb5d72b60e26b9031a1c1a4701c5d24ed5a9ecefb53e88738f004087'}
};
const buffers={};
async function get(name){
 if(!buffers[name])buffers[name]=await readFile(new URL(name,base));
 return buffers[name];
}
async function verified(name){
 const bytes=await get(name),lock=files[name];
 assert.equal(bytes.length,lock.bytes);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),lock.sha);
 return new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
}
const verse=s=>{const [c,v]=s.split(':').map(Number);return c*1000+v};
const span=s=>{const [lo,hi]=s.split('–');return [verse(lo),verse(hi.includes(':')?hi:lo.split(':')[0]+':'+hi)]};
const wallNames=['Water_Wall_Left_Open','Water_Wall_Right_Open'];
test('Beshalach five source-grounded manual poses and locked runtime geometry',async()=>{
 assert.equal(part.id,16);
 assert.deepEqual(poses.map(({id,a,ref,water,yaw})=>({id,a,ref,water,yaw})),expected.map(({meshes,triangles,...p})=>p));
 assert.deepEqual([...new Set(poses.map(p=>p.a))],[1,3,4]);
 for(const p of poses){
  const [lo,hi]=span(part.aliyot[p.a-1].verses),[start,end]=span(p.ref);
  assert.ok(start>=lo&&end>=start&&end<=hi,p.id);
  assert.equal(p.label.length,3);assert.ok(p.label.every(s=>s.trim()));
  assert.equal(p.focus.length,3);assert.ok(p.focus.every(Number.isFinite));
  assert.ok(p.w>0&&p.h>0&&Number.isFinite(p.angle));
  assert.ok(!('time' in p)&&!('start' in p)&&!('duration' in p)&&!('end' in p),'held scene is manual, not an authored audio timestamp');
 }
 const [{scene:island},{scene:views}]=await Promise.all(Object.keys(files).map(verified));
 for(const n of ['Beshalach_Continuous_Terrain','Slice_01_Beshalach_Sea_Passage','Slice_02_Beshalach_Song_Shore','Slice_03_Beshalach_Marah_Elim','Slice_04_Beshalach_Wilderness_Sin','Slice_05_Beshalach_Rephidim','Slice_06_Beshalach_Approach_Shore',...wallNames])assert.ok(island.getObjectByName(n),n);
 assert.deepEqual(views.children.map(n=>n.name),expected.map(p=>p.id));
 for(const p of expected){
  const root=views.getObjectByName(p.id);let meshes=0,triangles=0;
  root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3}});
  assert.equal(meshes,p.meshes,p.id);assert.equal(triangles,p.triangles,p.id);
 }
});

// Minimal DOM matching the browser controls this adapter actually creates. This
// tests the real production prepare/frame path and real loaded Three scenes.
function makeDocument(){
 class Element{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.attributes=new Map();this._open=false;this.value='';this.classes=new Set();
   this.classList={add:(s)=>this.classes.add(s),remove:(s)=>this.classes.delete(s),contains:(s)=>this.classes.has(s)};
  }
  get options(){return this.children}
  set open(on){if(this._open===on)return;this._open=on;this.ontoggle?.()}
  get open(){return this._open}
  append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this;}if(this.tag==='select'&&!this.children.some(n=>n.value===this.value))this.value=this.children[0]?.value??'';}
  replaceChildren(...nodes){this.children.forEach(n=>n.parent=null);this.children=[];this.value='';this.append(...nodes)}
  after(n){const p=this.parent;assert.ok(p);p.children.splice(p.children.indexOf(this)+1,0,n);n.parent=p}
  remove(){if(this.parent){const p=this.parent;p.children=p.children.filter(n=>n!==this);this.parent=null;}}
  hasAttribute(k){return this.attributes.has(k)}
  setAttribute(k,v){this.attributes.set(k,v)}
  focus(){}
 }
 const body=new Element('body'),head=new Element('head'),host=new Element('banner');body.append(host);
 function search(root,id){if(root.id===id)return root;for(const n of root.children){const found=search(n,id);if(found)return found;}return null}
 return {body,head,host,documentElement:{lang:'en'},createElement:t=>new Element(t),querySelector:s=>s==='#inspector-story-view .aliyah-banner'?host:null,getElementById:id=>search(body,id)||search(head,id)};
}
const until=async check=>{const end=Date.now()+4000;while(!check()&&Date.now()<end)await new Promise(r=>setTimeout(r,8));assert.ok(check(),'manual scene loaded')};
test('Beshalach real adapter: open/closed water, selected pose only, seven-aliyah scope and cleanup, no automatic clock',async t=>{
 const prior=globalThis.document,doc=makeDocument();globalThis.document=doc;t.after(()=>{globalThis.document=prior});
 const calls=[];
 t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
  const name=new URL(url).pathname.split('/').at(-1);
  assert.ok(files[name]);assert.equal(url,new URL(name,base).href);calls.push(name);
  return verified(name);
 });
 const stageGroup=new Group(),original=new Group(),ring=new Group(),mini=new Group();mini.scale.setScalar(.215);ring.add(mini);stageGroup.add(original);
 const world={viewMode:'stage',currentParsha:part,currentAliyahIndex:0,stageGroup,lowPolyStage:{group:original},cosmosNodes:Array(54).fill(null),neighborStages:[],camera:new Group(),skyDome:new Group(),
  desiredCameraTarget:new Vector3(0,.7,.2),cameraTarget:new Vector3(0,.7,.2),targetOrbitAngle:1,targetOrbitElevation:.48,targetZoom:.94,zoom:.94,container:{clientWidth:390,clientHeight:844},frameScale:1};
 world.cosmosNodes[15]={island:ring};
 const adapter=await prepare(world,{ready(){assert.fail('Manual poses must not offer a timed movie')}});
 assert.deepEqual(calls,['16-island.glb']);
 const currentForm=()=>doc.getElementById('beshalach-stage-views');
 const active=()=>stageGroup.children.find(o=>o.name==='NativeIsland-16-stage');
 const kit=()=>active()?.getObjectByName('BeshalachHeldScenery');
 adapter.frame();assert.ok(currentForm());assert.equal(kit(),undefined);
 assert.ok(active().getObjectByName('Slice_01_Beshalach_Sea_Passage'));
 const initialWalls=wallNames.map(n=>active().getObjectByName(n).visible);
 const saved={target:world.desiredCameraTarget.clone(),a:world.targetOrbitAngle,e:world.targetOrbitElevation,z:world.targetZoom};
 for(const aliyah of [1,3,4]){
  world.currentAliyahIndex=aliyah-1;adapter.frame();
  const form=currentForm();assert.ok(form);
  const [,pick,caption,close]=form.children;
  assert.deepEqual(pick.options.map(o=>o.value),expected.filter(p=>p.a===aliyah).map(p=>p.id));
  assert.equal(kit(),undefined);assert.equal(form.open,false);
  form.open=true;await until(()=>!!kit());
  for(const pose of expected.filter(p=>p.a===aliyah)){
   pick.value=pose.id;pick.onchange();adapter.frame();
   await until(()=>kit()?.children.filter(n=>n.visible).some(n=>n.name===pose.id));
   assert.deepEqual(kit().children.filter(n=>n.visible).map(n=>n.name),[pose.id]);
   assert.deepEqual(wallNames.map(n=>active().getObjectByName(n).visible),[pose.water==='open',pose.water==='open']);
   assert.ok(Math.abs(active().rotation.y-pose.yaw*Math.PI/180)<1e-12);
   assert.equal(world.camera.layers.mask,1<<15);
   assert.equal(caption.textContent,'Exodus '+pose.ref);
   for(let i=0;i<3;i++)adapter.frame();
   assert.equal(world.currentAliyahIndex,aliyah-1,'no timer advances the learner');
   assert.equal(pick.value,pose.id);
  }
  close.onclick();assert.equal(form.open,false);assert.equal(kit(),undefined);
  assert.deepEqual(wallNames.map(n=>active().getObjectByName(n).visible),initialWalls);
  assert.equal(world.camera.layers.mask,1);
  assert.equal(world.skyDome.layers.mask,1);
  assert.ok(world.desiredCameraTarget.distanceTo(saved.target)<1e-9);
 }
 for(const n of [2,5,6,7]){world.currentAliyahIndex=n-1;adapter.frame();assert.equal(currentForm(),null);assert.equal(kit(),undefined);assert.equal(world.currentAliyahIndex,n-1);}
 world.currentAliyahIndex=2;adapter.frame();currentForm().open=true;await until(()=>!!kit());
 doc.body.setAttribute('data-native-story','16');adapter.frame();assert.equal(currentForm(),null);assert.equal(kit(),undefined);
 assert.equal(world.camera.layers.mask,1);
 doc.body.attributes.delete('data-native-story');
 adapter.detach();assert.equal(original.visible,true);assert.equal(currentForm(),null);
 assert.deepEqual(calls,['16-island.glb','16-views.glb'],'one lazy load, no repeated media or timing request');
});
