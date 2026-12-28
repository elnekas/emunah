import test from 'node:test';
import assert from 'node:assert/strict';
import {playback} from '../public/olam-katan/stage/playback.js';
import {installed} from '../public/olam-katan/stage/installed.js';

function setup(id,captioned=false){
 let audio;
 const listeners={},plays=[];
 globalThis.matchMedia=()=>({matches:false});
 globalThis.Audio=class {
  constructor(){audio=this}
  getAttribute(k){return this[k]}
  async play(){plays.push(this.src)}
  pause(){}
 };
 function el(){
  return {style:{},dataset:{},children:[],contains(){return false},setAttribute(){},append(...nodes){
   for(const node of nodes){this.children.push(node);node.parentElement=this}
  }};
 }
 const desktop=el(),phone=el(),ambient={muted:false};
 globalThis.document={body:el(),head:el(),createElement:el,getElementById:()=>ambient,
  querySelector:s=>s==='.stage-caption'?desktop:phone,addEventListener(){}};
 globalThis.window={addEventListener:(k,f)=>listeners[k]=f};
 const marker={visible:true};
 const world={viewMode:'stage',currentParsha:{id},currentAliyahIndex:0,stageGroup:{children:[marker]},
  camera:{updateProjectionMatrix(){}},moveToAliyah(i){this.currentAliyahIndex=i}};
 const player=playback(world);
 function frame(ready=true){
  player.beginFrame();
  if(ready)player.ready({id,captioned,src:String(world.currentAliyahIndex+1),duration:62,paint(){}});
  player.endFrame();
 }
 frame();
 desktop.children[0].onclick();
 return {world,plays,frame,audio,marker,ambient,listeners};
}
for(const id of installed.filter(n=>n<13))test('Stage '+id+' plays seven tracks in order and restores study',()=>{
 const {plays,frame,audio,marker,ambient}=setup(id);
 for(let n=1;n<=7;n++){
  assert.equal(document.body.dataset.nativeStory,String(id));
  assert.equal(marker.visible,false);
  assert.equal(ambient.muted,true);
  audio.onended();
  frame(false);
  assert.equal(plays.length,n);
  frame();
 }
 assert.deepEqual(plays,['1','2','3','4','5','6','7']);
 assert.equal(marker.visible,true);
 assert.equal(ambient.muted,false);
 assert.equal(document.body.dataset.nativeStory,undefined);
});
test('Escape during a load cancels automatic playback',()=>{
 const {audio,listeners,frame,plays}=setup(11);
 audio.onended();
 listeners.keydown({key:'Escape',stopImmediatePropagation(){},preventDefault(){}});
 frame();
 assert.deepEqual(plays,['1']);
 assert.equal(document.body.dataset.nativeStory,undefined);
});
test('Vayeshev ends after its single full recording',()=>{
 const {audio,frame,plays}=setup(9);
 audio.onended();frame();
 assert.deepEqual(plays,['1']);
});
for(const id of installed.filter(n=>n>=13))test('Caption clock '+id+' respects pause, seek and seven-aliyah end',()=>{
 const {plays,frame,world,listeners,marker}=setup(id,true);
 const pause=document.body.children[0],seek=pause.children[1];
 const space=()=>listeners.keydown({code:'Space',stopImmediatePropagation(){},preventDefault(){}});
 for(let n=0;n<7;n++){
  assert.equal(world.currentAliyahIndex,n);
  space();
  assert.equal(pause.style.display,'flex');
  seek.value=23;seek.oninput();frame();
  assert.equal(world.currentAliyahIndex,n);
  space();
  seek.value=62;seek.oninput();frame();frame();
 }
 assert.equal(document.body.dataset.nativeStory,undefined);
 assert.deepEqual(plays,[]);
 assert.equal(marker.visible,true);
});
