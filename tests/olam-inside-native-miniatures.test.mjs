import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {createNativeMinis} from '../public/olam-katan/stage/native-miniatures.js';
import {stationPose} from '../public/olam-katan/stage/island-travel.js';
const pi=Math.PI,step=2*pi/54,sgn=x=>Math.abs(x)<1e-8?0:Math.sign(x);
test('every Olam chord stays on the same side, at every stage, at all 54 stations',()=>{
 for(let i=1;i<=54;i++){
  const th=(i-1)*step-pi/2;
  for(let j=1;j<=54;j++){
   const o=(j-1)*step-pi/2,dx=Math.cos(o)-Math.cos(th),dz=Math.sin(o)-Math.sin(th);
   // This is an independent projection from the real Olam circle, not stage layout math.
   const side=-Math.sin(th)*dx+Math.cos(th)*dz,inward=-Math.cos(th)*dx-Math.sin(th)*dz;
   for(const [yaw,pitch,w,h] of [[pi/2,.48,8,12],[2.25,.91,19,10],[1,.08,9,3],[3.7,1.24,4,7]]){
    const p=stationPose(j,i,w,h,yaw,pitch),x=Math.sin(yaw)*p.x-Math.cos(yaw)*p.z;
    const forward=Math.cos(yaw)*p.x+Math.sin(yaw)*p.z,screenY=p.y*Math.cos(pitch)-forward*Math.sin(pitch);
    assert.equal(sgn(x),sgn(side));assert.equal(sgn(forward),sgn(inward));
    assert.equal(sgn(screenY),-sgn(inward)||0);assert(Math.abs(screenY)<=.3200001*h);
    const again=stationPose(j,i+54,w,h,yaw,pitch);
    assert(Math.hypot(p.x-again.x,p.y-again.y,p.z-again.z)<1e-10);
   }
  }
 }
 const src=readFileSync('public/olam-katan/runtime/part-4MVUQFOT.js','utf8');
 assert(src.includes('this.desiredCameraTarget.set(0,.7,0),this.targetOrbitAngle=Math.PI*.5'));
});
test('Olam and neighboring stage use the same authored art, never the cached procedural miniature or interactive rim; no speculative shows',async()=>{
 const nodes=Array.from({length:54},(_,i)=>{const island=new T.Group(),stock=new T.Group(),rim=new T.Mesh();stock.name='old';stock.position.y=.25;stock.scale.setScalar(.215);island.add(stock,rim);return{island,parsha:{id:i+1,name:'p'+i}}});
 const world={viewMode:'stage',currentParsha:{id:14},cosmosNodes:nodes,neighborStages:[]};
 const parent=new T.Group(),stock=new T.Group(),rim=new T.Mesh();parent.add(stock,rim);
 world.neighborStages=[{parsha:{id:13,name:'Shemot',hebrew:'שמות'},dir:'prev',group:parent}];
 let loads=0;const g=new T.BoxGeometry(.4,.5,.3),m=new T.MeshBasicMaterial({vertexColors:true}),pro=new T.Group();pro.add(new T.Mesh(g,m));
 const registry=createNativeMinis(world,async url=>{assert(url.endsWith('/mini/13.glb?v=native-r42-1'));loads++;return {scene:pro}},[13]);
 registry.frame();assert.equal(stock.visible,true);assert.equal(nodes[12].island.children[0].visible,true);assert(rim.visible);
 await new Promise(resolve=>setTimeout(resolve,0));registry.frame();assert.equal(stock.visible,false);assert.equal(nodes[12].island.children[0].visible,false);
 const fullOld=new T.Group(),f=new T.Mesh();f.userData={type:'neighborParsha',parshaId:13};fullOld.add(f);parent.add(fullOld);registry.frame();assert.equal(fullOld.visible,false);
 const near=parent.getObjectByName('NativeMini-13'),circle=nodes[12].island.getObjectByName('NativeMini-13');
 assert(near&&circle);assert.equal(near.children[0].geometry,circle.children[0].geometry);assert.equal(near.children[0].geometry,g);
 assert.deepEqual(near.children[0].userData,{type:'neighborParsha',dir:'prev',parshaId:13,name:'Shemot',hebrew:'שמות'});
 assert.equal(circle.children[0].userData.type,'cosmosParsha');assert.equal(circle.scale.x,.215);assert.equal(near.scale.x,1);
 assert.equal(registry.get(13),pro);assert.equal(registry.covers(12),false);assert.equal(loads,1);
 registry.detachNeighbors();assert.equal(parent.getObjectByName('NativeMini-13'),undefined);assert(stock.visible&&fullOld.visible);assert.equal(nodes[12].island.getObjectByName('NativeMini-13'),circle);
 const native=readFileSync('public/olam-katan/stage/native-stage.js','utf8');assert(native.includes('!minis.covers(pid)'));
});
test('a missing derivative restores the existing island, releases the slot and does not retry every frame',async()=>{
 const island=new T.Group(),original=new T.Group();island.add(original);
 const w={viewMode:'olam',cosmosNodes:[{island}],currentParsha:{id:1}},quiet=console.warn;
 let calls=0;const reg=createNativeMinis(w,async()=>{calls++;throw Error('test missing')},[1]);
 try{console.warn=()=>{};reg.frame();assert(original.visible);await new Promise(r=>setTimeout(r,0));reg.frame();reg.frame();assert(original.visible);assert.equal(calls,1);assert.equal(reg.covers(1),false);assert.equal(reg.epoch,1)}finally{console.warn=quiet}
});

test('each shipped native miniature is the same A1-derived one-draw model when approached via Olam, neighbor or a cold wheel',async()=>{
 const raw=await import('../public/olam-katan/stage/exodus/vendor.js');
 const nodes=Array.from({length:54},(_,i)=>{const island=new T.Group(),group=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());group.add(mesh);group.scale.setScalar(.215);group.position.y=.25;island.add(group);return {island,parsha:{id:i+1,name:'P'+(i+1)}}});
 const w={scene:new T.Scene(),stageGroup:new T.Group(),viewMode:'stage',currentParsha:{id:35},currentAliyahIndex:0,cosmosNodes:nodes,neighborStages:[],orbitAngle:Math.PI/2,orbitElevation:.48,camera:new T.OrthographicCamera(-10,10,8,-8)};
 w.scene.add(w.stageGroup);globalThis.document={body:{hasAttribute:()=>false}};
 let loads=0,active=0,peak=0;const mods=new Map();
 const registry=w.nativeMiniatures=createNativeMinis(w,async url=>{
   active++;peak=Math.max(peak,active);let id=Number(url.match(/(\d+)\.glb\?v=native-r42-1$/)[1]);
   assert.ok(id>=9&&id<=16);loads++;
   try{
    const b=readFileSync(new URL(url)),m=await new raw.GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
    const meshes=[];m.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
    assert.equal(meshes.length,1);assert(meshes[0].material.isMeshBasicMaterial);assert(meshes[0].geometry.getAttribute('color'));mods.set(id,meshes[0]);return m;
   }finally{active--}
 });
 const {createStageWheel}=await import('../public/olam-katan/stage/island-travel.js');const wheel=createStageWheel(w);registry.frame();wheel.frame();
 const ring=w.scene.getObjectByName('NativeStageWheel');assert.equal(ring.children.length,54);for(let id=9;id<=16;id++){assert(nodes[id-1].island.children[0].visible);assert(ring.children[id-1].children.length>0)}
 for(let i=0;i<500&&[9,10,11,12,13,14,15,16].some(id=>!registry.get(id));i++)await new Promise(r=>setTimeout(r,5));
 registry.frame();wheel.frame();assert.equal(loads,8);assert.equal(peak,2);assert.equal(mods.size,8);
 for(let id=9;id<=16;id++){
  const meta=nodes[id-1].island.children.find(o=>o.name==='NativeMini-'+id);assert(meta);assert(!nodes[id-1].island.children[0].visible);
  let a,b;meta.traverse(o=>{if(o.isMesh)a=o});ring.children[id-1].traverse(o=>{if(o.isMesh)b=o});
  assert(a&&b);assert.equal(a.geometry,mods.get(id).geometry);assert.equal(b.geometry,a.geometry);assert.equal(b.material,a.material);
  assert.equal(a.userData.type,'cosmosParsha');assert.equal(b.userData.type,'neighborParsha');assert.equal(b.userData.dir,'station');assert.equal(b.userData.parshaId,id);
  const n={group:new T.Group(),parsha:nodes[id-1].parsha,dir:'next'};n.group.add(new T.Group());w.neighborStages=[n];registry.frame();
  let c;n.group.getObjectByName('NativeMini-'+id).traverse(o=>{if(o.isMesh)c=o});assert.equal(c.geometry,a.geometry);assert.equal(c.userData.dir,'next');registry.detachNeighbors();
 }
});
