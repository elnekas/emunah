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
 let next=null;
 let owner=null,offered=null,saved=[],muted=false,priorView=null,attempt=0;
 const button=(name,action)=>{
  const b=document.createElement('button');b.type='button';b.className='play-btn';b.textContent=name;b.onclick=action;return b;
 };
 const buttons=['.stage-caption','.phone-route-actions'].map(selector=>{
  const b=button('▶ Play parsha',start);b.hidden=true;document.querySelector(selector).append(b);return b;
 });
 const phone=buttons[1].parentElement;
 const pause=document.createElement('div');pause.className='top-actions';pause.dataset.storyPause='';
 pause.style.cssText='position:fixed;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:99999;display:none';
 const seek=document.createElement('input');seek.type='range';seek.min=0;seek.step=.1;seek.setAttribute('aria-label','Story position');
 seek.oninput=()=>{if(owner)audio.currentTime=Number(seek.value)};
 pause.append(button('Exit',stop),seek,button('▶ Resume',resume));document.body.append(pause);
 const style=document.createElement('style');
 style.textContent='body[data-native-story] > :not(#canvas-root):not([data-story-pause]){visibility:hidden!important;pointer-events:none!important}body[data-native-story] > :not(#canvas-root):not([data-story-pause]) *{visibility:hidden!important;pointer-events:none!important}';
 document.head.append(style);
 function start(){
  const story=offered;
  if(!story||owner||world.flightActive||world.viewMode!=='stage'||world.currentParsha.id!==story.id||story.eligible?.()===false)return;
  owner=story;priorView=world.camera.view;muted=ambient?.muted;
  if(ambient)ambient.muted=true;
  audio=story.captioned?silent:narration;
  if(audio===narration&&audio.getAttribute('src')!==story.src)audio.src=story.src;
  audio.currentTime=0;seek.max=story.duration;seek.value=0;
  document.body.dataset.nativeStory=String(story.id);
  if(story.id===9)document.body.dataset.vayeshevShow='';
  story.onStart?.();
  saved=world.stageGroup.children.filter(o=>o!==story.root&&o.visible);
  for(const child of saved)child.visible=false;
  resume();
 }
 function resume(){
  if(!owner)return;
  pause.style.display='none';const ticket=++attempt;
  audio.play().catch(()=>{if(ticket===attempt)stop()});
 }
 function hold(){
  if(!owner)return;
  audio.pause();seek.value=audio.currentTime;pause.style.display='flex';
 }
 function stop(){
  if(next)delete document.body.dataset.nativeStory;
  next=null;
  if(!owner)return;
  const story=owner;owner=null;attempt++;audio.pause();pause.style.display='none';
  for(const child of saved)child.visible=true;saved=[];
  if(ambient)ambient.muted=muted;
  delete document.body.dataset.nativeStory;delete document.body.dataset.vayeshevShow;
  story.onStop?.();world.camera.view=priorView;world.camera.updateProjectionMatrix();
 }
 narration.onerror=()=>{if(audio===narration)stop()};
 narration.onended=()=>{if(audio===narration)advance()};
 function advance(){
  if(!owner)return;
  const id=owner.id,index=world.currentAliyahIndex;
  stop();
  if(id<10||id>15||index>=6||world.viewMode!=='stage'||world.currentParsha.id!==id)return;
  world.moveToAliyah(index+1);
  next={id,index:index+1,deadline:performance.now()+20000};
  document.body.dataset.nativeStory=String(id);
 };

 document.addEventListener('visibilitychange',()=>{if(owner&&document.hidden)hold()});
 window.addEventListener('pagehide',stop);
 window.addEventListener('keydown',e=>{
  if(next&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();stop();return}
  if(!owner||(pause.contains(e.target)&&e.key!=='Escape'))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.key==='Escape')stop();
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
  owns(id){return owner?.id===id},
  stop,
  endFrame(){
   if(next&&offered?.id===next.id&&!world.flightActive){
    stop();
    start();
   }
   const visible=!!offered&&!owner&&!next;
   const label=visible&&offered.id>=10&&offered.id<=15
    ? (world.currentAliyahIndex ? '▶ Play from Aliyah '+(world.currentAliyahIndex+1) : '▶ Play parsha')
    : offered?.label;
   for(const b of buttons){b.hidden=!visible;if(visible&&b.textContent!==label)b.textContent=label}
   const columns=visible?'minmax(0,1fr) auto auto':'';
   if(phone.style.gridTemplateColumns!==columns)phone.style.gridTemplateColumns=columns;
   if(owner&&audio===silent&&audio.currentTime>=owner.duration)advance();
   if(owner)owner.paint(audio.currentTime,performance.now(),reduced.matches||audio.paused);
  }
 };
}
