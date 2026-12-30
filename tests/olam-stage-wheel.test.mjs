import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createStageWheel,stationPose} from '../public/olam-katan/stage/island-travel.js';
test('54 native stations, once-only carousel journeys, film/reader/reduced-motion recovery',async()=>{
const base=path.resolve('public/olam-katan/runtime');let source=readFileSync(base+'/part-4MVUQFOT.js','utf8');assert(source.includes('var ts=class'));
source=source.slice(0,source.indexOf('var ts=class')).replace(/^import .*?;\n/,'').replace(/from"([^"]+)"/g,(_,n)=>'from"'+pathToFileURL(path.resolve(base,n)).href+'"')+';export {Qt,ee}';
let story=false,reduced=false,time=globalThis.performance.now(),raf=0;const queue=new Map();globalThis.window={devicePixelRatio:1};globalThis.matchMedia=()=>({matches:reduced});globalThis.requestAnimationFrame=fn=>(queue.set(++raf,fn),raf);globalThis.cancelAnimationFrame=i=>queue.delete(i);
globalThis.document={body:{hasAttribute:()=>story},createElementNS:()=>({addEventListener(){},set src(v){}}),createElement:()=>({style:{},setAttribute(){},remove(){}})};
const {Qt,ee}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));const nodes=ee.map(p=>{const island=new T.Group(),o=Qt(p,0,{isMini:true}).group;o.scale.setScalar(.215);o.position.y=.25;island.add(o);return {island,parsha:p}});
const w={scene:new T.Scene(),currentParsha:ee[12],stageGroup:new T.Group(),camera:new T.OrthographicCamera(-12,12,10,-10),stageSafeFraction:{x:.77,y:.62},orbitAngle:2.19,orbitElevation:.91,cosmosNodes:nodes,viewMode:'stage',container:{append(){}}};
w.scene.add(w.stageGroup);function install(id){w.currentParsha=ee[id-1];w.stageGroup.clear();w.neighborStages=[(id+52)%54+1,id%54+1].map(i=>{const group=new T.Group();w.stageGroup.add(group);return{parsha:ee[i-1],group}})}
install(13);const wheel=w.stageWheel=createStageWheel(w);wheel.frame();const group=w.scene.getObjectByName('NativeStageWheel');
let frames=0;function check(){if(!group.visible)return;let far=0;for(let i=0;i<54;i++){const o=group.children[i];if(!o.visible)continue;assert.equal(o.children.length,1);const art=o.children[0];assert.equal(art.isMesh,true);assert.equal(art.userData.parshaId,i+1);assert.equal(art.userData.type,'neighborParsha');assert(!Array.isArray(art.material));assert(art.geometry.index.count>0);const orig=nodes[i].island.children[0];let triIndices=0;orig.traverseVisible(m=>{if(m.isMesh)triIndices+=m.geometry.index?.count??m.geometry.attributes.position.count;});assert.equal(art.geometry.index.count,triIndices);far++;}assert.equal(far,51);assert.equal(w.neighborStages.length,2);for(const n of w.neighborStages){const s=n.group.getWorldScale(new T.Vector3());assert(Math.abs(s.x-s.y)<1e-9&&Math.abs(s.y-s.z)<1e-9);}frames++;}
function flush(){let count=0;while(queue.size&&count++<150){time+=16.667;const todo=[...queue.entries()];for(const [k,fn] of todo){queue.delete(k);fn(time);}check();}assert(count<150);}
check();for(const id of [14,16,54,1,54,27,28,13]){let calls=0;assert(wheel.travel(id,()=>{calls++;install(id)}));assert(!wheel.travel(id,()=>assert.fail('duplicate handoff')));flush();assert.equal(calls,1);assert(!w.flightActive);assert.equal(w.currentParsha.id,id);assert(w.stageGroup.position.length()<1e-8);assert.equal(w.stageGroup.scale.x,1);assert.equal(w.orbitAngle,2.19);assert.equal(w.orbitElevation,.91);assert(wheel.pick());}
assert(frames>30);reduced=true;let done=0;wheel.travel(12,()=>{done++;install(12)});assert.equal(done,1);assert.equal(queue.size,0);
story=true;wheel.frame();assert.equal(wheel.pick(),null);assert.equal(group.visible,false);story=false;wheel.frame();check();
w.viewMode='olam';wheel.frame();assert.equal(group.visible,false);assert(nodes.every(n=>n.island.children[0].scale.x===.215));
});
test('station positions keep circular ordering and fit the contracted safe view',()=>{
 for(const [width,height] of [[10,12],[16,9],[2.5,4.6]])for(const [yaw,pitch] of [[0,.5],[2.1,.91],[4.1,.2]]){
 const center=stationPose(54,54,width,height,yaw,pitch);
 assert(Math.hypot(center.x,center.y,center.z)<1e-9);assert.equal(center.scale,1);
 for(let i=1;i<=54;i++){const p=stationPose(i,54,width,height,yaw,pitch);const x=Math.sin(yaw)*p.x-Math.cos(yaw)*p.z;
 const forward=Math.cos(yaw)*p.x+Math.sin(yaw)*p.z;const y=p.y*Math.cos(pitch)-forward*Math.sin(pitch);
 assert(Math.abs(x)<=.445*width+1e-9);assert(forward>=-1e-9);assert(y<=1e-9&&y>=-.32*height-1e-9);assert(p.scale>0&&p.scale<=1);}
 }
});


test('native route rejects queued clicks and restores selectors during a carousel move',()=>{
 const s=readFileSync('public/olam-katan/runtime/part-4MVUQFOT.js','utf8');
 assert.match(s,/raycastInteractive\(\)\{if\(this\.viewMode==='stage'&&this\.flightActive\)return null/);
 assert.match(s,/moveToAliyah\(e\)\{if\(this\.flightActive\)\{this\.callbacks\.onAliyahSelect\?\.\(this\.currentAliyahIndex\);return;/);
 assert.match(s,/function ze\(a,e=0\)\{if\(!NativeStage\.fromStage[\s\S]{0,200}\)\)_o\(ne\(V\),q\)/);
 assert.doesNotMatch(s,/z\.leapToNeighborParsha\(/);
});
