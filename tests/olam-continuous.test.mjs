import test from 'node:test';
import assert from 'node:assert/strict';
import {playback} from '../public/olam-katan/stage/playback.js';
import {installedFilms,sceneryOnly} from '../public/olam-katan/stage/installed.js';
import {getCatalog} from '../public/olam-katan/stage/instinct-media.js';
import {readFileSync} from 'node:fs';

// Use the checked-in verified runtime catalog, with a local fetch fixture for node:test.
const realFetch=globalThis.fetch;
globalThis.fetch=async (url,...rest)=>String(url).endsWith('/media/instinct-en/catalog.json')
 ? {ok:true,json:async()=>JSON.parse(readFileSync(new URL(url),'utf8'))}
 : realFetch(url,...rest);
const catalog=await getCatalog();
globalThis.fetch=realFetch;

function setup(id,captioned=false,listen=false){
 let audio;
 const listeners={},plays=[],raf=[]; globalThis.requestAnimationFrame=fn=>(raf.push(fn),raf.length);
 globalThis.matchMedia=()=>({matches:false});
 globalThis.Audio=class {
  constructor(){audio=this;this.paused=true;this.currentTime=0}
  getAttribute(k){return this[k]}
  async play(){this.paused=false;plays.push(this.src)}
  pause(){this.paused=true}
 };
 function el(){
  return {style:{},dataset:{},children:[],contains(n){return this===n||this.children.some(c=>c.contains(n))},getClientRects(){return this.hidden?[]:[{}]},focus(){document.activeElement=this},setAttribute(){},append(...nodes){
   for(const node of nodes){this.children.push(node);node.parentElement=this}
  }};
 }
 const desktop=el(),phone=el(),ambient={muted:false};
 globalThis.document={documentElement:{lang:"en"},body:el(),head:el(),createElement:el,getElementById:()=>ambient,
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
  for(const f of raf.splice(0))f();
 }
 frame(!listen);
 if(!listen)desktop.children[0].onclick();
 return {world,plays,frame,audio,marker,ambient,listeners,desktop,player};
}
for(const id of installedFilms.filter(n=>n<13))test('Stage '+id+' plays seven tracks in order and restores study',()=>{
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
for(const id of installedFilms.filter(n=>n>=13))test('Caption clock '+id+' respects pause, seek and seven-aliyah end',()=>{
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


test('Scenery-only installs are not authored films',()=>{
 assert.deepEqual(sceneryOnly,[13,16]);
 assert.ok(sceneryOnly.every(id=>!installedFilms.includes(id)));
});
for(const id of sceneryOnly)test('English Listen '+id+' uses each real canonical track and preserves the real stage',async()=>{
 const {world,plays,frame,audio,marker,ambient,desktop,player}=setup(id,false,true);
 const listen=desktop.children[1];
 await getCatalog(); frame(false);
 assert.equal(desktop.children[0].hidden,true);
 assert.equal(listen.hidden,false);
 assert.match(listen.textContent,/Listen in English/);
 listen.onclick();
 for(let n=1;n<=7;n++){
  assert.equal(world.currentAliyahIndex,n-1);
  assert.equal(document.body.dataset.nativeStory,String(id));
  assert.equal(marker.visible,true);
  assert.equal(player.owns(id),false);
  assert.equal(ambient.muted,true);
  assert.equal(new URL(plays.at(-1)).pathname.split('/').slice(-2).join('/'),catalog.parshiyot[id][n].src);
  audio.onended();frame(false);
 }
 assert.equal(plays.length,7);
 assert.equal(document.body.dataset.nativeStory,undefined);
 assert.equal(marker.visible,true);
 assert.equal(ambient.muted,false);
});
test('Instinct and authored captioned Play remain distinct, even on the same island',async()=>{
 const {world,plays,frame,audio,marker,desktop,player}=setup(14,true,true);
 await getCatalog();frame();
 assert.equal(desktop.children[0].hidden,false);
 assert.equal(desktop.children[1].hidden,false);
 desktop.children[0].onclick();
 assert.equal(player.owns(14),true);assert.equal(marker.visible,false);assert.deepEqual(plays,[]);
 player.stop();frame();
 desktop.children[1].onclick();
 assert.equal(player.owns(14),false);assert.equal(marker.visible,true);
 assert.ok(plays[0].endsWith('/p14/a1.mp3'));player.stop();
});
test('English Listen cancels on navigation and cannot advance the next parsha',async()=>{
 const {world,plays,frame,audio,ambient,desktop}=setup(13,false,true);
 await getCatalog();frame(false);desktop.children[1].onclick();
 world.currentParsha.id=16;frame(false);audio.onended();frame(false);
 assert.equal(world.currentAliyahIndex,0);assert.equal(plays.length,1);
 assert.equal(document.body.dataset.nativeStory,undefined);assert.equal(ambient.muted,false);
});


test('English Listen keeps Exit reachable during playback, pause and queued handoff',async()=>{
 const {world,plays,frame,audio,marker,ambient,desktop}=setup(17,false,true);
 await getCatalog();frame(false);
 const listen=desktop.children[1],bar=document.body.children[0],[exit,seek,toggle]=bar.children;
 world.camera.view={offsetX:23};listen.onclick();
 assert.equal(document.activeElement,exit);
 assert.equal(audio.paused,false);assert.equal(bar.style.display,'flex');assert.notEqual(exit.style.display,'none');assert.equal(exit.textContent,'Exit');
 assert.equal(toggle.textContent,'Pause');toggle.onclick();assert.equal(audio.paused,true);assert.notEqual(seek.style.display,'none');
 seek.value=18;seek.oninput();assert.equal(audio.currentTime,18);toggle.onclick();assert.equal(audio.paused,false);
 world.camera.view.offsetX=88;exit.onclick();frame(false);
 assert.equal(audio.paused,true);assert.equal(ambient.muted,false);assert.equal(marker.visible,true);assert.equal(world.camera.view.offsetX,23);
 assert.equal(document.body.dataset.nativeStory,undefined);assert.equal(document.activeElement,listen);assert.equal(world.currentAliyahIndex,0);
 listen.onclick();audio.onended();assert.equal(world.currentAliyahIndex,1);assert.equal(bar.style.display,'flex');assert.notEqual(exit.style.display,'none');
 const count=plays.length;exit.onclick();frame(false);audio.onended();frame(false);
 assert.equal(plays.length,count);assert.equal(audio.paused,true);assert.equal(document.body.dataset.nativeStory,undefined);assert.equal(ambient.muted,false);
});

for(const [lang,labels] of [['es',['Salir','Pausar','Continuar']],['he',['יציאה','השהיה','המשך']]])test('Listen exit and transport labels: '+lang,async()=>{
 const {frame,desktop}=setup(17,false,true);document.documentElement.lang=lang;
 await getCatalog();frame(false);desktop.children[1].onclick();
 const [exit,,toggle]=document.body.children[0].children;
 assert.equal(exit.textContent,labels[0]);assert.equal(toggle.textContent,labels[1]);toggle.onclick();assert.equal(toggle.textContent,labels[2]);exit.onclick();frame(false);assert.equal(document.body.dataset.nativeStory,undefined);
});
