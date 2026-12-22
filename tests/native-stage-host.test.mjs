import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import crypto from 'node:crypto';
import {weeklyReading,selectWeeklyEntry,effectiveRegion} from '../public/olam-katan/runtime/weekly-parsha.js';
const here=path.dirname(fileURLToPath(import.meta.url)),proj=path.dirname(here);
const manifest=JSON.parse(fs.readFileSync(path.join(proj,'public/olam-katan/assets/animation/vayeshev/manifest.json'),'utf8'));
let checks=0;const check=(label,fn)=>{fn();console.log('PASS',label);checks++};
const date=new Date('2026-12-22T11:00:00Z'),base='https://ani-mamin.base44.app/olam-katan/index.html';
check('weekly native source resolves current Vayechi for Israel',()=>{let r=weeklyReading(date,'auto','Asia/Jerusalem');assert.deepEqual(r.ids,[12]);assert.equal(r.readingDate,'2026-12-26');assert.equal(effectiveRegion('auto','Asia/Jerusalem'),'israel')});
const weekly=weeklyReading(date,'auto','Asia/Jerusalem');
check('weekly default and existing deep-link contracts',()=>{
 assert.equal(selectWeeklyEntry(base+'?from=parsha&lang=es',weekly).searchParams.get('entry'),'parsha:12');
 for(const query of ['entry=parsha%3A9&inside=1','entry=actor%3Ayosef&inside=1&atlas=reader','entry=parsha%3A9&atlas=reader&lang=he','entry=tier%3Alev&inside=1']){const u=new URL(base+'?'+query);assert.equal(selectWeeklyEntry(u,weekly).href,u.href)}
});
const patched=fs.readFileSync(path.join(proj,'public/olam-katan/runtime/part-4MVUQFOT.js'),'utf8');
const baselineAnchor='import{a as K}from"./part-XSK345WC.js";';
const offset=patched.indexOf(baselineAnchor);
assert.ok(offset>0,'guarded prefix and original bundle remain present');
const src=patched.slice(offset).replace('this.projectLabels(),optionalVayeshevSprites(this,e),this.renderer.render(this.scene,this.camera)','this.projectLabels(),this.renderer.render(this.scene,this.camera)');
check('native exact stage bytes changed by hook alone',()=>{
 assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'e4617df2e02b744315af78e72cfcd1d8b1beaa118f86e7e1751ccb132aef60fa');
 const old='this.projectLabels(),this.renderer.render(this.scene,this.camera)',now='this.projectLabels(),optionalVayeshevSprites(this,e),this.renderer.render(this.scene,this.camera)';
 assert.equal(src.split(old).length,2);assert.equal(patched.split(now).length,2);
 const stripped=patched.slice(patched.indexOf(src.slice(0,100))).replace(now,old);assert.equal(stripped,src);
});
const staticFiles=['part-6WPW2R7B.js','native-sprite-stage.js','native-sprite-binder.js','native-vayeshev-director.js'];
const fixture=fs.mkdtempSync(path.join((await import('node:os')).tmpdir(),'native-host-'));
fs.writeFileSync(path.join(fixture,'package.json'),'{"type":"module"}');
for(const file of staticFiles){
 let source=path.join(proj,'public/olam-katan/runtime',file);
 fs.copyFileSync(source,path.join(fixture,file));
}
let requests=[],imageLoads=[],audioObjects=[],focus=null,reduce=false,phone=false,failTexture=false;
class Element {
 constructor(tag,doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.parentNode=null;this.listeners={};this.textContent='';this.className='';this.hidden=false;this.disabled=false;this.value='';this.attributes={};this.style={}}
 append(...children){for(const c of children){if(c.parentNode)c.remove();this.children.push(c);c.parentNode=this}}
 remove(){if(this.parentNode){let p=this.parentNode;p.children=p.children.filter(c=>c!==this);this.parentNode=null}}
 setAttribute(k,v){this.attributes[k]=String(v)}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
 async fire(type){if(type==='click'&&this.disabled)return;for(const f of this.listeners[type]??[])await f({target:this,currentTarget:this,type})}
 focus(){focus=this}
 find(predicate){if(predicate(this))return this;for(const child of this.children){const c=child.find(predicate);if(c)return c}return null}
}
const doc={defaultView:{getComputedStyle(el){return {display:el===dock&&phone?'none':'grid'}}},documentElement:{lang:'en'},body:{classList:{contains:v=>v==='world-phone-ready'}},createElement(tag){return new Element(tag,this)},getElementById(id){return id==='stage-dock'?dock:null},querySelector(s){return s.includes('phone-transport')?phoneDock:null}};
const dock=doc.createElement('footer'),phoneDock=doc.createElement('nav'),nativeSlider=doc.createElement('input'),nativeRoute=doc.createElement('select');phoneDock.className='phone-transport';phoneDock.append(nativeSlider,nativeRoute);globalThis.document=doc;globalThis.location=new URL(base+'?entry=parsha%3A9&inside=1');
globalThis.matchMedia=q=>({matches:q.includes('reduced-motion')?reduce:phone});
globalThis.fetch=async url=>{requests.push(String(url));return {ok:true,json:async()=>structuredClone(manifest)}};
class FakeAudio {
 constructor(){this.currentTime=0;this.paused=true;this.ended=false;this.listeners={};audioObjects.push(this)}
 setAttribute(){} removeAttribute(){} load(){} addEventListener(type,fn){this.listeners[type]=fn}
 async play(){this.paused=false;this.onplay?.()}
 pause(){this.paused=true;this.onpause?.()}
}
globalThis.Audio=FakeAudio;
const core=await import(pathToFileURL(path.join(fixture,'part-6WPW2R7B.js')));
const stage=await import(pathToFileURL(path.join(fixture,'native-sprite-stage.js')));
const {Group,PlaneGeometry,MeshBasicMaterial,Mesh,TextureLoader}= {Group:core._,PlaneGeometry:core.wa,MeshBasicMaterial:core.T,Mesh:core.W,TextureLoader:core.Ka};
class Vec2{set(x,y){this.x=x;this.y=y;return this}}
class Tex {constructor(w,h){this.image={width:w,height:h};this.repeat=new Vec2;this.offset=new Vec2;this.disposed=false} clone(){return new Tex(this.image.width,this.image.height)}dispose(){this.disposed=true}}
TextureLoader.prototype.loadAsync=async function(url){imageLoads.push(url);if(failTexture)throw Error('fixture image failure');let raw=url.includes('dream-sheaf')?manifest.props.dream_sheaf:manifest.actors.yosef_coat;return new Tex(raw.width,raw.height)};
function world(variant='yosef_coat'){
 const w={viewMode:'stage',currentParsha:{id:9},currentAliyahIndex:0,stageGroup:new Group(),lowPolyStage:{stageFloorY:.22},charactersGroup:new Group(),characterEntryMap:new Map(),camera:{position:{x:0,y:5,z:8}}};
 const root=new Group;root.userData.spriteUrl='./assets/cast/'+variant+'.png';w.charactersGroup.add(root);
 const geo=new PlaneGeometry(2.25,2.25);geo.translate(0,1.08,0);const tex=new Tex(384,384);const mat=new MeshBasicMaterial();mat.map=tex;const card=new Mesh(geo,mat);card.name='cutoutCard';card.userData={type:'character',characterId:'yosef'};
 root.add(card);const hit=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial);root.add(hit);w.characterEntryMap.set('yosef',{mesh:root,profile:{id:'yosef'}});
 return {w,root,card,geo,tex,hit};
}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
const frame=async (w,t=0)=>{stage.stepNativeSprites(w,t);await wait();stage.stepNativeSprites(w,t);await wait()};
const findC=cls=>dock.find(e=>e.className===cls)||phoneDock.find(e=>e.className===cls);
const findButton=text=>findC('ok-vayeshev-dream-controls')?.find(e=>e.tagName==='BUTTON'&&e.textContent===text);
const findInput=()=>findC('ok-vayeshev-dream-controls')?.find(e=>e.tagName==='INPUT');
const findVoice=()=>findC('ok-vayeshev-dream-controls')?.find(e=>e.tagName==='SELECT');
const findGroup=w=>w.stageGroup.children.find(n=>n.name==='olam-vayeshev-dream-director');
let a=world();
for(const mode of ['adam','olam','character','reader']){a.w.viewMode=mode;await frame(a.w)}
a.w.viewMode='stage';a.w.currentParsha.id=12;await frame(a.w);
a.w.currentParsha.id=9;a.w.currentAliyahIndex=1;await frame(a.w);
check('all noneligible modes, Vayechi and further aliyot leave native world alone',()=>{assert.equal(requests.length,0);assert.equal(dock.children.length,0);assert.equal(a.card.material.map,a.tex)});
a.w.currentAliyahIndex=0;await frame(a.w);
check('ordinary eligible stage mounts discoverable control without playing',()=>{assert.ok(findButton('Play Yosef’s dream'));assert.equal(audioObjects.length,0);assert.equal(a.w.stageGroup.children.length,0);assert.equal(a.card.material.map,a.tex)});
await findButton('Play Yosef’s dream').fire('click');await frame(a.w,.1);
check('explicit click starts dream, uses existing native stage only',()=>{assert.equal(audioObjects.length,1);assert.equal(audioObjects[0].paused,false);assert.ok(findGroup(a.w));assert.notEqual(a.card.material.map,a.tex);assert.equal(a.root.children[1],a.hit);assert.equal(a.w.charactersGroup.visible,true)});
await findButton('Pause').fire('click');await frame(a.w,.2);
check('Pause and time independent of RAF progress',()=>{assert.ok(audioObjects[0].paused);assert.equal(audioObjects[0].currentTime,0)});
await findButton('Play').fire('click');await frame(a.w,.3);
check('Resume from a user click',()=>assert.equal(audioObjects[0].paused,false));
let en=manifest.audio.en,beat=en.beats[3];findInput().value=String(beat.start+(beat.end-beat.start)*.45);
await findInput().fire('input');await frame(a.w,.4);
check('seek into bow dream beat only changes presentation, native groups still exist',()=>{assert.equal(a.w.charactersGroup.visible,false);assert.equal(findGroup(a.w).visible,true);assert.equal(findGroup(a.w).children.length,6);assert.equal(a.w.currentParsha.id,9);assert.equal(a.w.currentAliyahIndex,0)});
findVoice().value='es';await findVoice().fire('change');await frame(a.w,.5);
const es=manifest.audio.es;
check('voice switch preserves beat-relative position and playback',()=>{const now=audioObjects.at(-1);assert.equal(now.paused,false);assert.ok(Math.abs(now.currentTime-(es.beats[3].start+(es.beats[3].end-es.beats[3].start)*.45))<1e-4);assert.equal(findC('ok-dream-caption').textContent,es.beats[3].caption)});
await findButton('Cerrar').fire('click');await frame(a.w,.6);
check('close restores exact native pose, grouping, visibility and focus',()=>{assert.equal(a.card.material.map,a.tex);assert.equal(a.card.geometry,a.geo);assert.equal(a.w.charactersGroup.visible,true);assert.equal(findGroup(a.w),undefined);assert.equal(focus,findButton('Play Yosef’s dream'))});
await findButton('Play Yosef’s dream').fire('click');await frame(a.w,1);
a.w.currentAliyahIndex=2;await frame(a.w,1.1);
check('aliyah navigation unmounts component and restores native state',()=>{assert.equal(dock.children.length,0);assert.equal(a.card.material.map,a.tex);assert.equal(a.w.charactersGroup.visible,true);assert.equal(audioObjects.at(-1).paused,true)});
let b=world('yosef_viceroy');await frame(b.w,2);await findButton('Play Yosef’s dream').fire('click');await frame(b.w,2.1);
check('wrong costume native map never replaced',()=>assert.equal(b.card.material.map,b.tex));
b.w.viewMode='olam';await frame(b.w,2.2);
let c=world();c.w.characterEntryMap.delete('yosef');await frame(c.w,3);await findButton('Play Yosef’s dream').fire('click');await frame(c.w,3.1);
check('absent actor safe no synthetic character',()=>assert.equal(c.card.material.map,c.tex));
c.w.viewMode='character';await frame(c.w,3.2);
let d=world();reduce=true;await frame(d.w,4);await findButton('Play Yosef’s dream').fire('click');await frame(d.w,4.1);
check('reduced-motion prefers idle sprite, no footprint position mutation',()=>{assert.notEqual(d.card.material.map,d.tex);const f=manifest.actors.yosef_coat.frames.find(r=>r.name===manifest.actors.yosef_coat.actions.idle.frames[0]);assert.equal(d.card.material.map.offset.x,f.x/manifest.actors.yosef_coat.width);assert.equal(d.root.position.x,0)});
d.w.viewMode='reader';await frame(d.w,4.2);
globalThis.location=new URL(base+'?entry=parsha%3A9&inside=1&sprites=0');
let e=world();const rollback=await import(pathToFileURL(path.join(fixture,'native-sprite-stage.js')).href+'?fresh-disabled-page');const before=requests.length;rollback.stepNativeSprites(e.w,5);await wait();
check('rollback switch on fresh URL suppresses eligible control and media',()=>{assert.equal(dock.children.length,0);assert.equal(e.card.material.map,e.tex);assert.equal(requests.length,before)});
globalThis.location=new URL(base+'?entry=parsha%3A9&inside=1');let f=world();failTexture=true;await frame(f.w,6);await findButton('Retry loading dream').fire('click');await frame(f.w,6.1);
check('asset fetch/image load error retains native original and does not build scene',()=>{assert.equal(f.card.material.map,f.tex);assert.equal(findGroup(f.w),undefined);assert.equal(f.w.charactersGroup.visible,true);assert.ok(findButton('Retry loading dream'));assert.equal(findC('ok-dream-status').hidden,false)});
f.w.viewMode='adam';await frame(f.w,6.2);failTexture=false;
let g=world();phone=true;await frame(g.w,7);
check('real native mobile CSS hides stage-dock; enhancement moves into existing phone-transport',()=>{assert.equal(dock.children.length,0);assert.equal(phoneDock.children[0],nativeSlider);assert.equal(phoneDock.children[1],nativeRoute);assert.equal(findC('ok-vayeshev-dream-controls').parentNode,phoneDock);assert.ok(findButton('Play Yosef’s dream'))});
await findButton('Play Yosef’s dream').fire('click');await frame(g.w,7.1);const playing=audioObjects.at(-1);
phone=false;await frame(g.w,7.2);
check('mobile to desktop resize keeps one controller and audio position',()=>{assert.equal(findC('ok-vayeshev-dream-controls').parentNode,dock);assert.equal(phoneDock.children.length,2);assert.equal(audioObjects.at(-1),playing);assert.equal(playing.paused,false)});
phone=true;await frame(g.w,7.3);
check('desktop to phone resize relocates same active controls, native controls untouched',()=>{assert.equal(findC('ok-vayeshev-dream-controls').parentNode,phoneDock);assert.equal(dock.children.length,0);assert.equal(audioObjects.at(-1),playing);assert.equal(phoneDock.children[0],nativeSlider)});
g.w.currentParsha.id=12;await frame(g.w,7.4);
check('weekly/native parsha transition leaves phone transport intact and stops media',()=>{assert.equal(dock.children.length,0);assert.equal(phoneDock.children.length,2);assert.equal(playing.paused,true)});
console.log('PASS total',checks,'native host fixture assertions, with real core Three geometry and simulated DOM/media; no actual GPU/browser claim.');

fs.rmSync(fixture,{recursive:true,force:true});
