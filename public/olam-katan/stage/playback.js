import {getCatalog,mediaURL,listenText,claimAudio} from './instinct-media.js';
// One play/seek/input owner for the native atlas. Story adapters supply media and paint.
export function playback(world){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ambient=document.getElementById('ok-ambience');
 const narration=new Audio();narration.preload='none';
 let audio=narration;
 // Captioned scenes have no recording. Use the same transport and pause/seek controls.
 let offset=0,started=null;
 const silent={
  get currentTime(){return offset+(started===null?0:(performance.now()-started)/1000)},
  set currentTime(t){offset=t;if(started!==null)started=performance.now()},
  get paused(){return started===null},
  async play(){if(started===null)started=performance.now()},
  pause(){offset=this.currentTime;started=null}
 };
 let next=null, releaseAudio=null;
 let catalog;getCatalog().then(data=>{catalog=data});
 function available(id,index){return catalog?.parshiyot[id]?.[index+1]}
 function recording(){
  const id=world.currentParsha.id,index=world.currentAliyahIndex??0,t=available(id,index);
  if(world.viewMode!=='stage'||world.flightActive||!t)return null;
  return {id,instinct:true,src:mediaURL(t),duration:t.duration,
   eligible:()=>world.viewMode==='stage'&&world.currentParsha.id===id&&(world.currentAliyahIndex??0)===index};
 }
 let owner=null,offered=null,saved=[],muted=false,priorView=null,attempt=0;
 const button=(name,action)=>{
  const b=document.createElement('button');b.type='button';b.className='play-btn';b.textContent=name;b.onclick=action;return b;
 };
 const buttons=['.stage-caption','.phone-route-actions'].map(selector=>{
  const b=button('▶ Play parsha',start);b.hidden=true;document.querySelector(selector).append(b);return b;
 });
 const listenButtons=buttons.map(old=>{
  const b=button('',()=>{start(true);if(owner?.instinct)exit.focus({preventScroll:true})});b.dataset.instinctListen='';b.dataset.noLocalize='';b.hidden=true;old.parentElement.append(b);return b;
 });
 const phone=buttons[1].parentElement;
 const pause=document.createElement('div');pause.className='top-actions';pause.dataset.storyPause='';
 pause.style.cssText='position:fixed;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:99999;display:none';
 const seek=document.createElement('input');seek.type='range';seek.min=0;seek.step=.1;seek.setAttribute('aria-label','Story position');
 seek.oninput=()=>{if(owner)audio.currentTime=Number(seek.value)};
 const exit=button('Exit',leave), transport=button('▶ Resume',()=>{if(owner){audio.paused?resume():hold()}});
 pause.append(exit,seek,transport);document.body.append(pause);
 function controls(mode='off'){
  const l=({es:['Salir','Pausar','Continuar'],he:['יציאה','השהיה','המשך']})[document.documentElement.lang]||['Exit','Pause','Resume'];
  exit.textContent=l[0];transport.textContent=mode==='playing'?l[1]:l[2];
  pause.style.display=mode==='off'?'none':'flex';
  seek.style.display=mode==='paused'?'':'none';transport.style.display=mode==='handoff'?'none':'';
 }
 function leave(){stop();requestAnimationFrame(()=>{const b=[...listenButtons,...buttons].find(b=>!b.hidden&&b.getClientRects().length);b?.focus({preventScroll:true})})}
 const style=document.createElement('style');
 style.textContent='body[data-native-story] > :not(#canvas-root):not([data-story-pause]){visibility:hidden!important;pointer-events:none!important}body[data-native-story] > :not(#canvas-root):not([data-story-pause]) *{visibility:hidden!important;pointer-events:none!important}';
 style.textContent+='[data-story-pause]{max-width:calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right));box-sizing:border-box}[data-story-pause] button{min-width:44px;min-height:44px}[data-story-pause] input{max-width:32vw;min-width:0}';
 document.head.append(style);
 function start(useRecording=false){
  // DOM click handlers pass an Event, not true. An authored Play never selects alternate audio.
  const story=useRecording===true?recording():offered;
  if(!story||owner||world.flightActive||world.viewMode!=='stage'||world.currentParsha.id!==story.id||story.eligible?.()===false)return;
  releaseAudio=claimAudio(stop);
  owner=story;priorView=world.camera.view?{...world.camera.view}:null;muted=ambient?.muted;
  if(ambient)ambient.muted=true;
  audio=story.captioned?silent:narration;
  if(audio===narration&&audio.getAttribute('src')!==story.src)audio.src=story.src;
  audio.currentTime=0;seek.max=story.duration;seek.value=0;
  document.body.dataset.nativeStory=String(story.id);
  if(story.id===9)document.body.dataset.vayeshevShow='';
  story.onStart?.();
  // A listening-only track has no authored paint/isolated root; keep the entire real island and cast.
  saved=story.instinct?[]:world.stageGroup.children.filter(o=>o!==story.root&&o.visible);
  for(const child of saved)child.visible=false;
  resume();
 }
 function resume(){
  if(!owner)return;
  controls(owner.instinct?'playing':'off');const ticket=++attempt;
  audio.play().catch(()=>{if(ticket===attempt)stop()});
 }
 function hold(){
  if(!owner)return;
  audio.pause();seek.value=audio.currentTime;controls('paused');
 }
 function stop(){
  controls('off');
  if(next)delete document.body.dataset.nativeStory;
  next=null;
  if(!owner)return;
  const story=owner;owner=null;attempt++;audio.pause();releaseAudio?.();releaseAudio=null;
  for(const child of saved)child.visible=true;saved=[];
  if(ambient)ambient.muted=muted;
  delete document.body.dataset.nativeStory;delete document.body.dataset.vayeshevShow;
  story.onStop?.();world.camera.view=priorView;world.camera.updateProjectionMatrix();
 }
 narration.onerror=()=>{if(audio===narration)stop()};
 narration.onended=()=>{if(audio===narration)advance()};
 function advance(){
  if(!owner)return;
  const id=owner.id,index=world.currentAliyahIndex??0,instinct=owner.instinct===true;
  stop();
  if(index>=6||world.viewMode!=='stage'||world.currentParsha.id!==id||
     (instinct?!available(id,index+1):(id<10||id>15)))return;
  world.moveToAliyah(index+1);
  next={id,index:index+1,instinct,deadline:performance.now()+20000};
  document.body.dataset.nativeStory=String(id);if(instinct)controls('handoff');
 };

 document.addEventListener('visibilitychange',()=>{if(owner&&document.hidden)hold()});
 window.addEventListener('pagehide',stop);
 window.addEventListener('keydown',e=>{
  if(next&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();leave();return}
  if(!owner||(pause.contains(e.target)&&e.key!=='Escape'))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.key==='Escape')leave();
  if(e.code==='Space')audio.paused?resume():hold();
 },true);
 for(const event of ['pointerdown','pointermove','pointerup','click','dblclick','wheel'])window.addEventListener(event,e=>{
  if(!owner||pause.contains(e.target))return;
  e.stopImmediatePropagation();if(event==='click'&&!audio.paused)hold();
 },true);
 return {
  beginFrame(){
   offered=null;
   if(next&&(world.viewMode!=='stage'||world.currentParsha.id!==next.id||
     world.currentAliyahIndex!==next.index||document.hidden||performance.now()>next.deadline))stop();
   if(owner&&(world.viewMode!=='stage'||world.currentParsha.id!==owner.id||world.flightActive||owner.eligible?.()===false))stop();
  },
  ready(story){offered=story},
  owns(id){return owner?.id===id&&!owner.instinct},
  stop,
  endFrame(){
   if(next&&(next.instinct?recording()?.id:offered?.id)===next.id&&!world.flightActive){
    const useRecording=next.instinct;stop();
    start(useRecording);
   }
   const visible=!!offered&&!owner&&!next;
   const label=visible&&offered.id>=10&&offered.id<=15
    ? (world.currentAliyahIndex ? '▶ Play from Aliyah '+(world.currentAliyahIndex+1) : '▶ Play parsha')
    : offered?.label;
   for(const b of buttons){b.hidden=!visible;if(visible&&b.textContent!==label)b.textContent=label}
   const listenAvailable=!owner&&!next&&world.viewMode==='stage'&&!world.flightActive&&!!available(world.currentParsha.id,world.currentAliyahIndex??0);
   for(const b of listenButtons){b.hidden=!listenAvailable;
    if(listenAvailable){const label=listenText(document.documentElement.lang,(world.currentAliyahIndex??0)+1);if(b.textContent!==label)b.textContent=label;}
   }
   const listenColumn=visible&&listenAvailable?'1 / -1':'';
   if(listenButtons[1].style.gridColumn!==listenColumn)listenButtons[1].style.gridColumn=listenColumn;
   const columns=(visible||listenAvailable)?'minmax(0,1fr) auto auto':'';
   if(phone.style.gridTemplateColumns!==columns)phone.style.gridTemplateColumns=columns;
   if(owner&&audio===silent&&audio.currentTime>=owner.duration)advance();
   if(owner)owner.paint?.(audio.currentTime,performance.now(),reduced.matches||audio.paused);
  }
 };
}
