// Actual native Three geometry + Qt terrain + film renderer + camera adapter + host.
// Deterministic mock image decode, DOM and Audio only; no GPU/browser/sound playback claim.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
const repo=new URL('../',import.meta.url),runtime=new URL('public/olam-katan/runtime/',repo),media=new URL('public/olam-katan/assets/animation/vayeshev-cinematic/',repo);
const core=await import(new URL('part-6WPW2R7B.js',runtime).href), {createNativeSpriteHost}=await import(new URL('native-sprite-stage.js',runtime).href),{createNativeFilm}=await import(new URL('cinematic-native-renderer.js',runtime).href),{composeFrame}=await import(new URL('cinematic-score.js',runtime).href);
const src=fs.readFileSync(new URL('part-4MVUQFOT.js',runtime),'utf8'),aliases=src.match(/import\{([^}]+)\}from"\.\/part-6WPW2R7B\.js"/)[1].split(',').map(x=>x.split(' as '));
const piece=src.slice(src.indexOf('function ot('),src.indexOf('function Jt('));
const load0=core.Ka.prototype.load;core.Ka.prototype.load=function(){return {isTexture:true}};
const Qt=new Function(...aliases.map(x=>x[1]??x[0]),piece+'\nreturn Qt')(...aliases.map(x=>core[x[0]]));const p=core.g.find(x=>x.id===9);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',media),'utf8'));
class N {
 constructor(tag='div'){this.tag=tag;this.attrs=new Map();this.children=[];this.events=new Map();this.parentNode=null;this.isConnected=true;this.textContent='';this.hidden=false;this.disabled=false;this.value='';this.rect={left:0,top:0,width:390,height:844,right:390,bottom:844}}
 setAttribute(k,v){this.attrs.set(k,String(v))}getAttribute(k){return this.attrs.get(k)??null}hasAttribute(k){return this.attrs.has(k)}removeAttribute(k){this.attrs.delete(k)}contains(n){return this===n||this.children.some(c=>c.contains(n))}
 appendChild(n){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(v=>v!==n);this.children.push(n);n.parentNode=this;n.isConnected=true;return n}append(...a){a.forEach(n=>this.appendChild(n))}remove(){this.parentNode&&(this.parentNode.children=this.parentNode.children.filter(v=>v!==this));this.isConnected=false}
 addEventListener(k,f,o){let a=this.events.get(k)||[];a.push([f,o]);this.events.set(k,a)}removeEventListener(k,f,o){this.events.set(k,(this.events.get(k)||[]).filter(([x])=>x!==f))}
 fire(k,extra={}){let e={key:'',target:this,cancelable:true,preventDefault(){this.defaultPrevented=true},stopPropagation(){this.stopped=true},stopImmediatePropagation(){this.stopped=true},...extra};for(const [f] of [...(this.events.get(k)||[])])f(e);return e}
 getBoundingClientRect(){return this.rect}focus(){this.focused=true}
}
const flush=()=>new Promise(ok=>setTimeout(ok,0));
function setup(){
 const Group=core._,Scene=core.$,Vector3=core.M,Camera=core.Oa;
 const terrain=Qt(p,0),scene=new Scene(),stageGroup=new Group(),charactersGroup=new Group(),plinth=new Group();stageGroup.add(terrain.group,charactersGroup,plinth);scene.add(stageGroup);
 const camera=new Camera(-3.51,3.51,7.6,-7.6,-90,190);
 camera.position.set(0,8,26);camera.lookAt(0,1,0);
 const canvas=new N('canvas'),doc=new N('document'),win=new N('window'),desk=new N('footer'),phone=new N('nav'),ins=new N('aside'),field=new N('div'),top=new N('header');
 doc.head=new N('head');doc.body=new N('body');doc.documentElement={lang:'en'};doc.activeElement=new N('button');doc.hidden=false;
 doc.getElementById=id=>id==='stage-dock'?desk:null;const lookup={'.phone-transport':[phone],'.field-shelf':[field],'.insights-float':[ins],'#stage-dock':[desk],'#inspector-panel':[ins],'.top-hud':[top]};
 doc.querySelector=s=>lookup[s]?.[0]||null;doc.querySelectorAll=s=>lookup[s]||[];
 doc.createElement=tag=>{let n=new N(tag);if(tag==='section')n.rect={left:0,top:744,width:390,height:100,right:390,bottom:844};return n};
 let mobile=true,t=100;
 win.Event=class{constructor(type){this.type=type}};win.dispatchEvent=e=>win.fire(e.type);win.performance={now:()=>t};win.matchMedia=()=>({matches:true});win.getComputedStyle=n=>({display:n===desk&&mobile?'none':'block',getPropertyValue:()=> '0px'});win.location={href:'https://example.com/olam-katan/index.html'};
 const w={viewMode:'stage',currentParsha:p,currentAliyahIndex:0,stageGroup,lowPolyStage:terrain,scene,charactersGroup,camera,renderer:{domElement:canvas},cameraTarget:new Vector3(0,.7,.2),desiredCameraTarget:new Vector3(0,.7,.2),orbitAngle:Math.PI*.46,orbitElevation:.48,targetOrbitAngle:Math.PI*.46,targetOrbitElevation:.48,zoom:.72,targetZoom:.72,frameScale:.55,viewfinder:{width:390,height:844},flightActive:false,resizeViewfinder(a,b){this.viewfinder={width:a,height:b};this.updateCameraFrustum()},updateCameraFrustum(){this.camera.left=-7.6*this.viewfinder.width/this.viewfinder.height;this.camera.right=-this.camera.left;this.camera.top=7.6;this.camera.bottom=-7.6;this.camera.updateProjectionMatrix()}};
 const defs=Object.values({...manifest.actors,...manifest.props});const textures=[],audios=[],logs=[];
 function texture(d){const tex={image:{width:d.width,height:d.height},repeat:{set(){}},offset:{set(){}},clone(){const child=texture(d);return child},dispose(){tex.disposed=true}};textures.push(tex);return tex}
 const loader={async loadAsync(url){const d=defs.find(x=>url.endsWith('/'+x.texture));assert.ok(d,'texture path matches media manifest '+url);return texture(d)}};
 class AudioFake extends N{
  constructor(){super('audio');this.paused=true;this.currentTime=0;this.ended=false;audios.push(this)}
  load(){}play(){this.paused=false;logs.push('play');return Promise.resolve()}pause(){this.paused=true}
 }
 const host=createNativeSpriteHost({doc,win,AudioCtor:AudioFake,fetcher:async()=>({ok:true,json:async()=>manifest}),createFilm:(THREE,...args)=>{
  assert.equal(THREE.Group,Group);assert.equal(THREE.PlaneGeometry,core.wa);assert.equal(THREE.Mesh,core.W);assert.equal(THREE.MeshBasicMaterial,core.T);assert.equal(THREE.LinearFilter,1006);assert.equal(THREE.MagFilter,1006);
  return createNativeFilm(THREE,...args,{loader})
 }});
 const old=terrain.group.children.map(n=>n.visible);
 return{host,w,doc,win,desk,phone,ins,field,top,canvas,terrain,stageGroup,charactersGroup,plinth,old,textures,audios,logs,advance:()=>t+=33,mobile:v=>mobile=v,button:()=>phone.children[0]?.children[0]||desk.children[0]?.children[0]};
}
async function start(x){x.host.step(x.w);await flush();assert.equal(x.host.inspect(x.w).phase,'ready');assert.equal(x.stageGroup.children.length,3);assert.deepEqual(x.terrain.group.children.map(n=>n.visible),x.old);x.button().fire('click');await flush();assert.equal(x.host.inspect(x.w).phase,'active');assert.equal(x.charactersGroup.visible,false);assert.equal(x.plinth.visible,false);assert.equal(x.doc.body.getAttribute('data-ok-cinematic'),'1');assert.equal(x.stageGroup.children.length,4);return x;}
await test('actual native core aliases and complete real film renderer across all 8 visual beats in all 3 languages',async()=>{
 const x=setup();
 for(const lang of ['en','es','he']){
  x.doc.documentElement.lang=lang;await start(x);
  const a=x.audios.at(-1),filmRoot=x.stageGroup.children.find(n=>n.name==='ok-cinematic-native-vayeshev');
  assert.ok(filmRoot);assert.equal(x.phone.hasAttribute('inert'),true);
  for(const cue of manifest.audio[lang].beats){
   for(const f of [.01,.5,.98]){
    a.currentTime=cue.visualStart+(cue.visualEnd-cue.visualStart)*f;x.advance();x.terrain.update(a.currentTime,x.w.camera);x.host.step(x.w);
    assert.equal(x.host.inspect(x.w).phase,'active');assert.equal(filmRoot.userData.beatId,cue.id);
    assert.ok(filmRoot.children.some(n=>n.visible));x.w.scene.updateMatrixWorld(true);
   }
  }
  const before=x.logs.length;
  x.doc.fire('keydown',{key:'Escape'});assert.equal(x.stageGroup.children.length,3);assert.equal(x.charactersGroup.visible,true);assert.equal(x.plinth.visible,true);assert.deepEqual(x.terrain.group.children.map(n=>n.visible),x.old);assert.equal(x.doc.body.hasAttribute('data-ok-cinematic'),false);assert.equal(a.paused,true);assert.equal(x.logs.length,before);assert.ok(x.textures.every(t=>t.disposed));x.host.dispose(x.w);
 }
});
await test('native terrain signature drift during active renderer render exits and restores every borrowed visibility flag',async()=>{
 const x=await start(setup());x.terrain.group.children[7].position.x+=.3;x.host.step(x.w);assert.equal(x.host.inspect(x.w).phase,'error');assert.equal(x.stageGroup.children.length,3);assert.equal(x.charactersGroup.visible,true);assert.equal(x.plinth.visible,true);assert.deepEqual(x.terrain.group.children.map(n=>n.visible),x.old);assert.equal(x.audios.at(-1).paused,true);assert.equal(x.doc.body.hasAttribute('data-ok-cinematic'),false);assert.ok(x.textures.every(t=>t.disposed));x.host.dispose(x.w);
});
await test('actual renderer camera adapter failure (tiny viewport) restores and exposes retry',async()=>{
 const x=await start(setup());const controls=x.doc.body.children[0];controls.rect={left:0,top:20,width:390,height:824,right:390,bottom:844};x.host.step(x.w);assert.equal(x.host.inspect(x.w).phase,'error');assert.equal(x.stageGroup.children.length,3);assert.equal(x.charactersGroup.visible,true);assert.equal(x.audios.at(-1).paused,true);assert.deepEqual(x.terrain.group.children.map(n=>n.visible),x.old);assert.equal(x.doc.body.hasAttribute('data-ok-cinematic'),false);x.host.dispose(x.w);
});
await test('audio decoder error during actual renderer display restores native stage, then explicit retry prepares safely',async()=>{const x=await start(setup());x.audios.at(-1).fire('error');assert.equal(x.host.inspect(x.w).phase,'error');assert.equal(x.stageGroup.children.length,3);assert.equal(x.charactersGroup.visible,true);assert.equal(x.plinth.visible,true);assert.deepEqual(x.terrain.group.children.map(n=>n.visible),x.old);assert.equal(x.audios.at(-1).paused,true);assert.ok(x.textures.every(t=>t.disposed));assert.ok(!x.doc.body.hasAttribute('data-ok-cinematic'));const plays=x.logs.length;x.button().fire('click');await flush();assert.equal(x.host.inspect(x.w).phase,'ready');assert.equal(x.logs.length,plays);assert.equal(x.stageGroup.children.length,3);x.host.dispose(x.w);});
await test('language swap while active disposes actual film, leaves native visible, prepares selected locale without autoplay',async()=>{
 const x=await start(setup());const a=x.audios.at(-1),played=x.logs.length;
 x.doc.documentElement.lang='es';x.host.step(x.w);assert.equal(x.stageGroup.children.length,3);assert.equal(x.charactersGroup.visible,true);assert.ok(a.paused);await flush();assert.equal(x.host.inspect(x.w).phase,'ready');assert.equal(x.host.inspect(x.w).locale,'es');assert.equal(x.logs.length,played);assert.ok(!x.doc.body.hasAttribute('data-ok-cinematic'));
 x.button().fire('click');await flush();assert.equal(x.host.inspect(x.w).phase,'active');x.w.currentAliyahIndex=1;x.host.step(x.w);assert.equal(x.host.inspect(x.w),null);assert.equal(x.stageGroup.children.length,3);assert.equal(x.phone.children.length,0);assert.ok(x.textures.every(t=>t.disposed));
});

await test('all 21 course assets match source ledger hashes; 3 clocks cover the entire native A1',()=>{
 const sha=b=>createHash('sha256').update(b).digest('hex');const dict=[...Object.values(manifest.actors),...Object.values(manifest.props),...Object.values(manifest.audio)];assert.equal(dict.length,21);
 for(const d of dict){const file=d.texture||d.file;assert.match(file,/^(actors|props|scenery|tracks)\/[a-z0-9_-]+\.(webp|mp3)$/);assert.equal(sha(fs.readFileSync(new URL(file,media))),d.sha256,file)}
 for(const [lang,track]of Object.entries(manifest.audio)){assert.ok(track.duration>=60&&track.duration<=90);assert.equal(track.beats.length,8);
  const at=(id,f)=>{let b=track.beats.find(x=>x.id===id);return composeFrame(manifest,lang,b.start+(b.end-b.start)*f,false,.5)};
  assert.equal(at('report',.1).actors.find(x=>x.id==='yosef').frame,'pasture-idle');assert.ok(at('report',.87).actors.some(x=>x.id==='yaakov'));
  const sheep=at('sheaves',.9),sky=at('stars',.9);assert.equal(sheep.props.filter(x=>x.asset==='dream_sheaf').length,7);assert.equal(sky.props.filter(x=>x.asset==='star').length,11);assert.ok(sky.props.some(x=>x.asset==='sun')&&sky.props.some(x=>x.asset==='moon'));
  const timed=new Set;for(const b of track.beats){const q=at(b.id,.24);assert.equal(q.caption,b.caption);for(const act of q.actors)if(!['yosef','yaakov'].includes(act.id))timed.add(act.id)}assert.equal(timed.size,10);
 }
});
await test('not eligible outside Vayeshev 1: native modes/other parsha/other aliyah untouched',()=>{
 const x=setup();for(const mode of ['adam','olam','character','reader']){x.w.viewMode=mode;x.host.step(x.w);assert.equal(x.host.inspect(x.w),null)}
 x.w.viewMode='stage';x.w.currentParsha={id:12};x.host.step(x.w);assert.equal(x.host.inspect(x.w),null);x.w.currentParsha=p;x.w.currentAliyahIndex=1;x.host.step(x.w);assert.equal(x.host.inspect(x.w),null);
 assert.equal(x.logs.length,0);assert.equal(x.stageGroup.children.length,3);
});
core.Ka.prototype.load=load0;
