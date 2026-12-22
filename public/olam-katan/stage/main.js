import {g as pp} from '../runtime/part-6WPW2R7B.js';
import {makeWorld,mod} from './world.js';
import {direction} from './directions.js';
import {ease,clamp} from './theatre.js';
import {acceptPack,media,loadHosted} from './media.js';
import {readKit,stageCue,sculpt} from './kit.js';
import {translate,parshaClock} from './narration.js';
const P=new URLSearchParams(location.search);
const initial=Number(P.get('entry')?.split(':')[1])||9;

const host=document.createElement('section');
host.setAttribute('aria-label','Olam Katan');
host.dataset.noLocalize='';host.dataset.islandWorld='';
const root=host.attachShadow({mode:'open'});
root.append(document.getElementById('island-stage').content.cloneNode(true));
const shell=root.querySelector('.shell');

const style=P.get('stage')||'story',trial=style!=='classic';
// Keep local rehearsals available when the media host is offline.
const online=P.get('media')!=='local'&&style==='story';
let available=!!document.getElementById('island-stage').dataset.media;
if(online&&!available)available=await loadHosted().then(()=>true).catch(e=>{console.warn(e);return false});
async function assets(){return Promise.all([
 trial?readKit(style==='story'||style==='legacy'?style:style!=='kit').catch(e=>{
  return online?sculpt():readKit('legacy').catch(()=>readKit(true)).catch(()=>null)
 }):null,
 fetch(media('./rupert.json')).then(r=>r.json()).catch(()=>({}))
])}
let [kit,narration]=available?await assets():[await sculpt(),{}];
const $=id=>root.getElementById(id);
let world=makeWorld($('world'),kit);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function cue(i,...args){const f=direction(i,...args);return kit?stageCue(i,f):f}
let index=clamp((initial-1)/53)*53,indexTarget=Math.round(index),lvl=({adam:0,olam:1,stage:2})[P.get('level')]??2,level=lvl,focus=0,aliyah=Math.max(1,Math.min(7,parseInt(P.get('aliyah'))||1)),lang=['en','es','he'].includes(P.get('lang'))?P.get('lang'):'en';
const audio=new Audio(),books=[],directors=[],ready=[];
let state='idle',continuous=false,time=0,captions=false,voice='guide',anchor=0,nowAt=0,preview=false,wait=false;
const timing=()=>books[aliyah]?.audio[lang],doing=()=>state!=='idle',playing=()=>state==='play',local=()=>mod(indexTarget);
async function load(i){
 if(!ready[i])ready[i]=(async()=>{
 const m=await (await fetch(media(i+'.json'))).json();
 if(i<7)directors[i]=await import('./native-film-a'+i+'-cinematic-score.js');
 await world.theatre.load(m);books[i]=m;
 })().catch(e=>{console.error(e);ready[i]=null;message('Could not load the stage. Tap again to retry.')});
 return ready[i]
}
let timer;
function message(s){$('msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',3300)}
const langTitle={en:'English',es:'Español',he:'עברית'};
let manual=null,runTime=0,marks=null;
let parsha=parshaClock(narration);
const durationLabel=s=>Math.floor(s/60)+':'+String(Math.floor(s)%60).padStart(2,'0');
const narrator=()=>voice==='guide'&&lang==='en'?narration[aliyah]:null;
if(available&&style==='story'&&kit&&kit.painted!=='story')message('Textures unavailable. Showing the earlier island.');
if(trial&&!kit)message('The uploaded stage could not load. Using the original island.');

function selectedSet(){
 const d=world.decks[local()];if(!d)return;
 if(local()!==8||!available)return d.active;
 if(manual!==null)return d.parts[manual];
 if(!books[aliyah])return d.active;
 const key=cue(aliyah,books[aliyah],directors[aliyah],lang,0,true,reduced.matches).location;
 return d.parts.find(t=>t.key===key)
}
function chooseSet(i){
 const d=world.decks[local()];if(!d||doing())return;
 const dest=d.parts[(i+d.parts.length)%d.parts.length];
 if(local()===8)manual=dest.i;
 d.face(dest.key,runTime,reduced.matches);ui()
}
$('backset').onclick=()=>chooseSet(selectedSet().i-1);
$('nextset').onclick=()=>chooseSet(selectedSet().i+1);
function destination(mode){
 const url=new URL(location.href);
 url.searchParams.set('inside','1');
 url.searchParams.set('entry','parsha:'+(local()+1));
 url.searchParams.set('lang',lang);
 url.searchParams.set('atlas',mode);
 url.searchParams.delete('level');
 url.searchParams.delete('script');
 if(local()===8)url.searchParams.set('aliyah',aliyah);
 else url.searchParams.delete('aliyah');
 location.assign(url);
}
$('study').onclick=()=>destination('study');
$('study').textContent=({he:'לימוד',es:'Estudio',en:'Study'})[lang];
window.addEventListener('pagehide',()=>{
 if(playing())pause();
 root.querySelectorAll('audio').forEach(a=>a.pause())
});
function ui(){
 if(!doing())rememberView();
 shell.classList.toggle('show',doing());$('ui').inert=doing();$('pause').hidden=state!=='pause';$('cc').hidden=!hasTrack;$('cc').textContent=captions?'Hide text':'Show text';
 shell.dataset.level=['adam','olam','stage'][level];
 root.querySelectorAll('[data-go]').forEach((b,i)=>b.setAttribute('aria-current',i===level));
 const n=local(),p=pp[n],v=n===8,isStage=level===2;
 const d=isStage?world.decks[n]:null;
 shell.dataset.deck=!!d;
 $('location').hidden=!d;
 if(d){
 $('backset').hidden=$('nextset').hidden=d.parts.length<2;
 $('setname').textContent=selectedSet().label
 }
 $('book').textContent=level===0?'Olam Katan':level===1?'54 parshiyot':p.bookMeta.name+'  ·  '+(n+1)+' / 54';
 $('title').textContent=level===0?'Adam':level===1?'Olam':lang==='he'?p.hebrew:p.name;
 $('sub').textContent=level===0?'Moach  ·  Lev  ·  Kaved':level===1?p.name+'  ·  '+p.hebrew: (lang==='he'?p.name:p.hebrew)+'   ·   '+(isStage&&v?'Genesis '+p.aliyot[aliyah-1].verses:p.ref);
 $('previous').textContent='‹  '+pp[mod(n-1)].name;$('next').textContent=pp[mod(n+1)].name+'  ›';
 $('steps').hidden=!isStage||!v||!available;
 $('steps').innerHTML=Array.from({length:7},(_,k)=>'<button aria-label="Aliyah '+(k+1)+'" aria-current="'+(k+1===aliyah)+'">'+(k+1)+'</button>').join('');
 Array.from($('steps').children).forEach((b,k)=>b.onclick=()=>select(k+1));
 $('play').textContent=level===0?'Enter Olam':level===1?'Enter '+p.name:v&&!available?'Load rehearsal':v?(books[1]?'▶  Play parsha':'Preparing…'):'Read summary';
 $('play').disabled=isStage&&v&&available&&!books[1];
 $('solo').hidden=!isStage||!v||!available;$('solo').disabled=!books[aliyah];
 $('solo').textContent='Aliyah '+aliyah+' only';
 $('hint').textContent=level===0?'Follow the ring into the Torah':level===1?'Drag the ring or tap a parsha':v&&!available?'Choose Vayeshev-Instinct.zip · stays on this device':v?
 (narrator()&&parsha?'Rupert · 1.5× · '+durationLabel(Math.round(parsha.duration)):voice==='quiet'||aliyah===7||lang==='en'?'Captions only':langTitle[lang]+' · Guide')+'  ·  Swipe island to turn':
 d?.parts.length>1?'Tap a location or swipe to turn the island':'Swipe to travel along the ring';
 if(!doing())$('captions').textContent='';
}
async function select(i){manual=null;aliyah=i;ui();await load(i);ui()}
function travel(n){indexTarget+=mod(n-local()+27)-27;ui()}
function rememberView(){
 const url=new URL(location.href);
 url.searchParams.set('atlas','islands');
 url.searchParams.set('entry','parsha:'+(local()+1));
 url.searchParams.set('level',['adam','olam','stage'][level]);
 url.searchParams.set('lang',lang);
 if(local()===8)url.searchParams.set('aliyah',aliyah);
 else url.searchParams.delete('aliyah');
 if(url.href!==location.href)history.replaceState(history.state,'',url)
}
function go(n){if(doing())stop();level=n;ui()}
root.querySelectorAll('[data-go]').forEach((b,i)=>b.onclick=()=>go(i));
$('previous').onclick=()=>travel(local()-1);$('next').onclick=()=>travel(local()+1);
$('play').onclick=()=>level<2?go(level+1):local()===8?(available?start(true):picker.click()):summary();
$('solo').onclick=()=>start(false);
const pop=$('popup'),content=$('content');
function summary(){const p=pp[local()];content.innerHTML='<h2></h2>';content.firstChild.textContent=p.name;for(let a of p.aliyot){const el=document.createElement('p');el.textContent=a.verses+' · '+a.pshat;content.append(el)}pop.showModal()}
$('choose').onclick=()=>{
 content.innerHTML='<h2>All parshiyot</h2>';for(let p of pp){let b=document.createElement('button');b.textContent=p.id+' · '+p.name;b.classList.toggle('chosen',p.id===local()+1);b.onclick=()=>{pop.close();travel(p.id-1);if(level===0)go(1)};content.append(b)}
 pop.showModal();content.querySelector('.chosen').scrollIntoView({block:'center'})
};
let token=0,hasTrack=false,whole=false,position=0;
function stop(){
 token++;audio.pause();state='idle';time=0;wait=false;whole=false;
 $('position').hidden=true;ui()
}
function clock(t){anchor=t;nowAt=performance.now()}
function playAudio(){
 const cycle=token;
 audio.play().catch(()=>{
  if(cycle!==token||!playing())return;
  hasTrack=false;clock(whole?position:time);
  message('Audio unavailable. Continuing with text.')
 })
}
function cueWhole(t){
 position=Math.max(0,Math.min(t,parsha.duration));
 const frame=parsha.at(position);
 aliyah=frame.aliyah;time=frame.time;
 if(!books[aliyah])load(aliyah);
 if(state==='pause'){
  const label='Aliyah '+aliyah+' of 7 · '+durationLabel(position)+' / '+durationLabel(Math.round(parsha.duration));
  $('position').textContent=label;$('seek').setAttribute('aria-valuetext',label)
 }
}
function begin(){
 const cycle=++token;state='play';wait=false;time=0;position=0;clock(0);
 const take=narrator();
 whole=!!(continuous&&take&&parsha);
 const file=whole?'vayeshev-rupert.mp3':lang==='en'?take?.file:timing().file;
 marks=take?.marks;hasTrack=voice==='guide'&&!!file;
 $('seek').max=whole?parsha.duration:timing().duration;
 $('seek').removeAttribute('aria-valuetext');
 audio.pause();if(hasTrack){
  audio.src=media(file);audio.playbackRate=1; // The speech is already mixed at 1.5×.
  audio.onended=()=>{if(cycle===token&&playing()&&hasTrack)end()};
  playAudio()
 }
 if(whole){
  // Start audio inside the tap handler. Prepare the remaining puppet sheets
  // in the background so a change of aliyah never restarts the sound.
  for(let i=2;i<=7;i++)load(i)
 }else if(continuous&&aliyah<7)load(aliyah+1);
 ui()
}
function start(all){
 if(doing()||!books[all?1:aliyah])return;
 manual=null;continuous=all;if(all)aliyah=1;begin()
}
async function end(){
 if(wait)return;
 if(!whole&&continuous&&aliyah<7){
  wait=true;const id=token;await load(aliyah+1);
  if(token!==id||!playing()){wait=false;return}
  if(books[aliyah+1]){aliyah++;begin();return}
 }
 stop()
}
function pause(){
 if(!doing())return;
 if(playing()){
  state='pause';audio.pause();
  if(whole)cueWhole(hasTrack?audio.currentTime:position);
  $('position').hidden=!whole;
  $('seek').value=whole?position:time
 }else{
  state='play';$('position').hidden=true;
  if(hasTrack)playAudio();clock(whole?position:time)
 }
 ui()
}
$('resume').onclick=pause;$('leave').onclick=stop;$('cc').onclick=()=>{captions=!captions;ui()};
$('seek').oninput=e=>{
 const t=+e.target.value;
 if(whole)cueWhole(t);else time=t;
 if(hasTrack)audio.currentTime=whole?position:translate(marks,time,true);
 clock(t)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())pause()});
let drag;
const area=$('world');
area.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,origin:indexTarget,slice:level===2&&!doing()&&world.decks[local()]?.parts.length>1?world.pickSlice(local(),e.clientX,e.clientY):null};area.setPointerCapture(e.pointerId)};
area.onpointermove=e=>{if(!drag||doing()||level===0)return;let dx=e.clientX-drag.x;if(Math.abs(dx)>12){drag.moved=true;if(drag.slice!=null)return;indexTarget=drag.origin-Math.round(dx/(level===1?22:Math.max(72,innerWidth*.36)));ui()}};
area.onpointerup=e=>{if(!drag)return;const d=drag;drag=null;
 if(doing()){pause();return}
 const dx=e.clientX-d.x;
 if(d.slice!=null){
  if(!d.moved)chooseSet(d.slice);else if(Math.abs(dx)>22)chooseSet(selectedSet().i-Math.sign(dx));
  return
 }
 if(d.moved){if(indexTarget===d.origin&&Math.abs(dx)>32)travel(local()-Math.sign(dx));return}
 if(level===0){go(1);return}
 const [hit,dist]=world.nearest(e.clientX,e.clientY);
 if(level===1){if(hit>=0&&dist<65){if(hit===local())go(2);else travel(hit)}return}
 if(hit!==local()&&hit>=0&&dist<innerWidth*.37)travel(hit);else if(local()===8&&books[1])start(true);else if(local()!==8)summary()
};
area.onpointercancel=()=>drag=null;
document.onkeydown=e=>{if(pop.open||e.composedPath()[0].tagName==='INPUT')return;
 if(e.key==='Escape'){if(doing())stop();else go(Math.max(0,level-1))}
 else if(e.key===' '&&(!e.composedPath()[0].closest('button')||doing())){e.preventDefault();if(doing())pause();else $('play').click()}
 else if(!doing()&&e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowUp')go(Math.min(2,level+1));else if(e.key==='ArrowDown')go(Math.max(0,level-1));else travel(local()+(e.key==='ArrowLeft'?-1:1))}};
function line(f,t){
 const b=f.b,s=b.caption.split(/(?<=[.!?])\s+/),weights=s.map(x=>x.length+5),total=weights.reduce((a,b)=>a+b,0);let sum=0;
 for(let k=0;k<s.length-1;k++){sum+=weights[k];const at=narrator()?.lines?.[b.id]?.[k]??b.cues?.[['secondSentenceStart','thirdSentenceStart','fourthSentenceStart','fifthSentenceStart'][k]]??b.start+(b.end-b.start)*sum/total;
 if(t<at)return s[k]}
 return s.at(-1)
}
let last=0,tightness=0,lastDraw=-1000,drawKey="",prevMode='',prevT=-1;
function step(now){
 const elapsed=now-last,dt=Math.min(.1,elapsed/1000);last=now;
 function approach(x,y,v){const d=y-x;return reduced.matches||Math.abs(d)<.00025?y:x+Math.sign(d)*Math.min(Math.abs(d),Math.max(.002,Math.abs(d)*(1-Math.exp(-dt*v))))}
 lvl=approach(lvl,level,5);index=approach(index,indexTarget,6.5);focus=approach(focus,+doing(),6);
 if(playing()&&!wait){
  const t=hasTrack?audio.currentTime:anchor+(now-nowAt)/1000;
  if(whole){
   cueWhole(t);if(t>=parsha.duration)end()
  }else{
   time=hasTrack?translate(marks,t):t;
   if(time>=timing().duration-.005)end()
  }
 }
 if(state!=='pause')runTime+=Math.min(260,elapsed);
 const m=books[aliyah];let close=0;
 const turning=Object.values(world.decks).some(d=>d.moving);
 const key=[level,lvl,index,indexTarget,focus,aliyah,lang,state,!!m,innerWidth,innerHeight,time,captions].join("/");
 if(!turning&&!playing()&&key===drawKey&&now-lastDraw<220){requestAnimationFrame(step);return}
 drawKey=key;lastDraw=now;
 for(const d of Object.values(world.decks))if((d!==world.theatre.deck||!m)&&d.moving)d.face(d.active.key,runTime,reduced.matches);
 if(m){
 let f=cue(aliyah,m,directors[aliyah],lang,time,!doing(),reduced.matches);
 const jump=state==='pause'&&Math.abs(time-prevT)>.001;
 world.theatre.paint(m,f,runTime,jump||reduced.matches,doing()||manual===null?null:world.theatre.deck.parts[manual].key);
 const caption=doing()&&(captions||!hasTrack)?line(f,time):'';
 if($('captions').textContent!==caption)$('captions').textContent=caption;
 close=f.cast.length<=2?Math.max(0,Math.min(1.68,6.94-2*Math.max(...f.cast.map(o=>Math.abs(o.x)+.51*o.h)))):0;
 tightness=approach(tightness,close,6);
 prevMode=state;prevT=time
 }
 world.draw(lvl,index,focus,now,tightness);requestAnimationFrame(step)
}
const picker=document.createElement('input');
picker.type='file';picker.accept='.zip,application/zip';
picker.onchange=async()=>{
 const file=picker.files[0];if(!file)return;
 picker.value='';
 try{
  await acceptPack(file);
  const [model,takes]=await assets();
  const clock=parshaClock(takes);
  if(!model||!clock)throw Error('Please check the media pack.');
  kit=model;narration=takes;parsha=clock;manual=null;
  world.dispose();world=makeWorld($('world'),kit);available=true;
  ui();await Promise.all([load(1),load(aliyah)]);ui()
 }catch(error){message(error.message)}
};
ui();if(available)Promise.all([load(1),load(aliyah)]).then(ui);requestAnimationFrame(step);

pop.onclose=()=>{content.querySelectorAll('audio').forEach(o=>o.pause());ui()};
$('voices').onclick=()=>{
 content.innerHTML=`<div class="small">Vayeshev</div><h2>Sound & script</h2>
 <label>Language<select id="locale"><option value="en">English</option><option value="es">Español</option><option value="he">עברית</option></select></label>
 <label>Stage audio<select id="track"><option value="guide">Rupert · 1.5× · All seven</option><option value="quiet">Captions only</option></select></label>
 <label><input type="checkbox" id="subs"> Show captions during narration</label>
 <button id="reader">Illustrated Reader</button>
 <button id="spoken">Rupert’s script</button>
 <button id="read">Alternate recording draft</button>`;
 if(!available){
  $('spoken').hidden=$('read').hidden=true;
  $('track').closest('label').hidden=$('subs').closest('label').hidden=true
 }
 $('reader').onclick=()=>destination('reader');
 const setLabel=()=>$('track').options[0].textContent=lang==='en'?'Rupert · 1.5× · All seven':'Guide · 1–6, text for 7';
 setLabel();$('locale').value=lang;$('locale').onchange=e=>{lang=e.target.value;setLabel();ui()};
 $('track').value=voice;$('track').onchange=e=>{voice=e.target.value;ui()};
 $('subs').checked=captions;$('subs').onchange=e=>captions=e.target.checked;
 $('read').onclick=()=>showText(false);

 $('spoken').onclick=()=>showText(true);
 pop.showModal()
}
async function showText(spoken){
 const data=await(await fetch(media('recording.json'))).json();
 const body=document.createDocumentFragment();
 function write(tag,text,css=''){
  const el=document.createElement(tag);el.className=css;el.textContent=text;body.append(el)
 }
 write('div',spoken?'Rupert · 1.5×':'Alternate recording draft','small');write('h2','Vayeshev');
 for(let [i,t] of data.entries()){
  const clip=narration[i+1];
  write('h3',(i+1)+' · '+t.title);
  write('div','Genesis '+t.verses,'small');
  if(spoken&&clip){
   const player=document.createElement('audio');player.controls=true;player.preload='none';player.src=media(clip.file);player.style.width='100%';
   player.onplay=()=>content.querySelectorAll('audio').forEach(o=>{if(o!==player)o.pause()});
   body.append(player)
  }
  const paragraphs=spoken?(await(await fetch(media((i+1)+'.json'))).json()).audio.en.beats.map(b=>b.caption):t.paragraphs;
  for(let para of paragraphs)write('p',para,'reading')
 }
 content.replaceChildren(body);if(!pop.open)pop.showModal();pop.scrollTop=0
}
document.body.append(host);
for(const child of document.body.children)if(child!==host&&child.id!=='ok-ambience'&&child.id!=='ok-gate'){
 child.hidden=true;child.inert=true;child.style.setProperty('display','none','important')
}
if(available&&P.get('script')==='rupert')showText(true)
