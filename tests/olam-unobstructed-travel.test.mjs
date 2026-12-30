import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {createStageWheel} from '../public/olam-katan/stage/island-travel.js';

// Use the actual wheel implementation and Three world matrices. The previous
// code inserts a full-frame radial-gradient DOM cover on the first invocation,
// even for a fully warm adjacent island. A cold destination held it opaque.
function rig(prewarm){
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 const create=()=>{const g=new T.Group();g.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xee9955})));return g};
 const nodes=Array.from({length:54},(_,i)=>{const island=new T.Group();island.add(create());return {parsha:{id:i+1},island}});
 const queue=new Map();let raf=0,appends=0,now=performance.now();
 const originals=new Map();
 function replace(name,value){originals.set(name,Object.getOwnPropertyDescriptor(globalThis,name));Object.defineProperty(globalThis,name,{configurable:true,writable:true,value})}
 replace('document',{body:{hasAttribute:()=>false},createElement:()=>({setAttribute(){},style:{},remove(){}})});
 replace('requestAnimationFrame',fn=>(queue.set(++raf,fn),raf));replace('cancelAnimationFrame',id=>queue.delete(id));
 replace('matchMedia',()=>({matches:false}));
 const w={scene,stageGroup:group,cosmosNodes:nodes,viewMode:'stage',orbitAngle:Math.PI/2,orbitElevation:.48,camera:new T.OrthographicCamera(-6,6,9,-9),container:{append(){appends++}},vayeshevStage:{prewarm,frame(){}}};
 function install(id){w.currentParsha={id};group.clear();group.add(create());w.neighborStages=[(id+52)%54+1,id%54+1].map(n=>{const g=create();group.add(g);return{parsha:{id:n},group:g}})}
 install(13);const wheel=createStageWheel(w);wheel.frame();now=performance.now();
 function advance(){now+=16.667;for(const [key,fn] of [...queue]){queue.delete(key);fn(now)}}
 return {w,wheel,install,advance,appends:()=>appends,queue,
  close(){for(const [k,desc] of originals){if(desc)Object.defineProperty(globalThis,k,desc);else delete globalThis[k]}}};
}
test('warm next-island and cold next-island travel never cover the scene and keep the incoming island moving',async()=>{
 for(const type of ['warm','slow','failed']){
  let settle;const rt=rig(type==='warm'?()=>null:()=>new Promise((res,rej)=>{settle=type==='failed'?()=>rej(Error('delayed load failure')):res}));
  try{
   const {w,wheel,queue,install,advance}=rt;let calls=0,frames=0;
   assert(wheel.travel(14,()=>{calls++;install(14)}));
   let previous=Infinity;
   while(queue.size){
    advance();frames++;
    assert.equal(rt.appends(),0,'No DOM transition mask may occlude the scene, including during prewarm');
    const node=w.currentParsha.id===14?w.stageGroup:w.neighborStages.find(e=>e.parsha.id===14).group;
    assert(node.visible&&node.parent.visible&&node.getObjectByProperty('isMesh',true));
    const x=Math.abs(node.getWorldPosition(new T.Vector3()).x);
    assert(x<=previous+1e-6,'incoming stage moves monotonically to the centre');
    if(frames>3&&w.flightActive)assert(x<previous-1e-8,'unready media cannot hold animation at its midpoint');
    previous=x;
    if(type==='failed'&&frames===8){settle();await Promise.resolve()}
    assert(frames<=45,'one adjacent transition does not wait for network');
   }
   assert.equal(calls,1);assert.equal(w.currentParsha.id,14);assert.equal(w.flightActive,false);
   assert(w.stageGroup.position.length()<1e-8);
   if(type==='slow'){settle();await Promise.resolve();assert.equal(calls,1);assert.equal(queue.size,0)}
  }finally{rt.close()}
 }
});
test('leaving the stage mid-travel cancels a pending handoff without concealing or changing the destination',async()=>{
 let resolve;const rt=rig(()=>new Promise(r=>resolve=r));
 try{
  let calls=0;rt.wheel.travel(14,()=>calls++);rt.advance();rt.w.viewMode='olam';rt.advance();
  resolve();await Promise.resolve();assert.equal(calls,0);assert.equal(rt.queue.size,0);
  assert.equal(rt.w.flightActive,false);assert.equal(rt.appends(),0);assert.equal(rt.w.currentParsha.id,13);
 }finally{rt.close()}
});
test('a cached mobile client follows the new unobstructed-wheel module from the site entry',()=>{
 const dir='public/olam-katan/',pairs=[['index.html','./runtime/open.js?v=profiles2-inside2'],['runtime/open.js','./part-6NYE7JF7.js?v=inside2'],['runtime/part-6NYE7JF7.js','./part-4MVUQFOT.js?v=inside2'],['runtime/part-4MVUQFOT.js','../stage/native-stage.js?v=inside2'],['stage/native-stage.js','./island-travel.js?v=inside2']];
 for(const [p,s] of pairs)assert(readFileSync(dir+p,'utf8').includes(s),p);
});
