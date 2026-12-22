import {_ as Group} from '../runtime/part-6WPW2R7B.js';
import {readKit,stageCue} from './kit.js';
import {rig} from './theatre.js';
import {loadHosted,media} from './media.js';
import {direction} from './directions.js';
import {parshaClock} from './narration.js';

export async function prepare(world) {
  await loadHosted();
  const read=async name=>(await fetch(media(name+'.json'))).json();
  const [kit,takes]=await Promise.all([readKit('story'),read('rupert')]);
  const root=new Group(), show=rig(root,kit), {deck}=show;
  const clock=parshaClock(takes);
  const books=[],scores=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const audio=new Audio();
  audio.preload='none';
  audio.src=media('vayeshev-rupert.mp3');
  let attached,neighbor,playing=false,saved=[],muted=false,ready=false,loading=false;
  const ambient=document.getElementById('ok-ambience');
  const button=(name,action)=>{
    const b=document.createElement('button');
    b.type='button';b.className='play-btn';b.textContent=name;b.onclick=action;
    return b;
  };
  const buttons=['.stage-caption','.phone-route-actions'].map(selector=>{
    const b=button('▶ Play parsha',start);
    b.hidden=true;
    document.querySelector(selector).append(b);
    return b;
  });
  const phone=buttons[1].parentElement;
  const pause=document.createElement('div');
  pause.className='top-actions';
  pause.style.cssText='position:fixed;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:99999;display:none';
  const seek=document.createElement('input');
  seek.type='range';seek.min=0;seek.max=clock.duration;seek.step=.1;
  seek.setAttribute('aria-label','Story position');
  seek.oninput=()=>{audio.currentTime=Number(seek.value)};
  pause.append(button('Exit',stop),seek,button('▶ Resume',resume));
  document.body.append(pause);
  const style=document.createElement('style');
  style.textContent='body[data-vayeshev-show] > :not(#canvas-root):not([data-story-pause]){visibility:hidden!important;pointer-events:none!important}body[data-vayeshev-show] > :not(#canvas-root):not([data-story-pause]) *{visibility:hidden!important;pointer-events:none!important}';
  pause.dataset.storyPause='';
  document.head.append(style);

  // Reuse the GLB's geometry in the native ring and the two adjacent views.
  function model(type) {
    const group=new Group();
    for(const child of deck.turn.children.slice(0,8))group.add(child.clone());
    group.rotation.y=-deck.parts[0].angle;
    group.traverse(m=>{if(m.isMesh)m.userData={type,parshaId:9}});
    return group;
  }
  const ring=world.cosmosNodes[8].island,original=ring.children[0];
  const mini=model('cosmosParsha');
  mini.scale.copy(original.scale);mini.position.copy(original.position);
  original.visible=false;ring.add(mini);
  const side=model('neighborParsha');
  function detach(){
    if(playing)stop();
    root.removeFromParent();side.removeFromParent();
    attached=neighbor=null;
  }
  async function preload(){
    loading=true;
    try {
      await Promise.all(clock.chapters.map(async({i})=>{
        const m=await read(i);
        if(i<7)scores[i]=await import('./native-film-a'+i+'-cinematic-score.js');
        await show.load(m);books[i]=m;
      }));
      ready=true;
    } catch(error) {
      console.warn('Could not prepare Vayeshev',error);
      setTimeout(()=>{loading=false},15000);
    }
  }
  function start(){
    if(!ready||playing||world.flightActive)return;
    playing=true;
    audio.currentTime=0;
    muted=ambient?.muted;
    if(ambient)ambient.muted=true;
    document.body.dataset.vayeshevShow='';
    saved=world.stageGroup.children.filter(o=>o!==root&&o.visible);
    for(const child of saved)child.visible=false;
    resume();
  }
  function resume(){
    pause.style.display='none';
    audio.play().catch(stop);
  }
  function hold(){
    audio.pause();seek.value=audio.currentTime;pause.style.display='flex';
  }
  function stop(){
    if(!playing)return;
    playing=false;audio.pause();
    pause.style.display='none';
    for(const child of saved)child.visible=true;
    saved=[];
    if(ambient)ambient.muted=muted;
    delete document.body.dataset.vayeshevShow;
    show.cast.visible=false;
    deck.illuminate(0);
    world.camera.view=priorView;
    world.camera.updateProjectionMatrix();
  }
  audio.onended=audio.onerror=stop;
  document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden)hold()});
  window.addEventListener('pagehide',stop);
  window.addEventListener('keydown',e=>{
    if(!playing)return;
    if(pause.contains(e.target)&&e.key!=='Escape')return;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.key==='Escape')stop();
    if(e.code==='Space')audio.paused?resume():hold();
  },true);
  for(const event of ['pointerdown','pointermove','pointerup','click','dblclick','wheel']){
    window.addEventListener(event,e=>{
      if(!playing||pause.contains(e.target))return;
      e.stopImmediatePropagation();
      if(event==='click'&&!audio.paused)hold();
    },true);
  }
  let priorView=world.camera.view;
  function frame(){
    const active=world.viewMode==='stage'&&world.currentParsha.id===9;
    if(!active&&playing)stop();
    if(!playing)priorView=world.camera.view;
    const visible=active&&!world.flightActive&&ready;
    if(buttons[0].hidden===visible){
      for(const b of buttons)b.hidden=!visible;
      phone.style.gridTemplateColumns=visible?'minmax(0,1fr) auto auto':'';
    }
    if(world.viewMode!=='stage')return;
    if(!active){
      const entry=world.neighborStages.find(n=>n.parsha.id===9);
      if(entry&&entry!==neighbor){
        neighbor=entry;
        entry.group.children[0].visible=false;
        side.traverse(m=>{if(m.isMesh)m.userData={type:'neighborParsha',parshaId:9,dir:entry.dir}});
        entry.group.add(side);
      }
      return;
    }
    if(!loading)preload();
    if(attached!==world.lowPolyStage){
      attached=world.lowPolyStage;
      attached.group.visible=false;
      world.stageGroup.add(root);
    }
    const now=performance.now();
    if(!playing){
      show.cast.visible=false;
      for(const p of deck.parts)if(p.court)p.court.visible=false;
      const index=world.currentAliyahIndex;
      deck.face(['hebron','dotan','dotan','enaim','potiphar','prison','prison'][index],now,reduced.matches);
      deck.illuminate(0);
      return;
    }
    const {aliyah:i,time}=clock.at(audio.currentTime);
    const cue=stageCue(i,direction(i,books[i],scores[i],'en',time,false,reduced.matches));
    show.paint(books[i],cue,now,reduced.matches||audio.paused);
    const lift=deck.lift;
    deck.illuminate(1-.86*lift);
    // Use the atlas camera and restore the measured study viewport on exit.
    const camera=world.camera,aspect=world.container.clientWidth/world.container.clientHeight;
    const height=Math.max(2.14,2.73/aspect)*(1-lift)+Math.max(7.28,7.18/aspect)*lift;
    const y=.80+.24*lift,z=deck.active.apron.position.z*(1-.62*lift),pitch=.45+.23*lift;
    camera.view=null;
    camera.zoom=(camera.top-camera.bottom)/height;
    camera.position.set(0,y+28*Math.sin(pitch),z+28*Math.cos(pitch));
    camera.lookAt(0,y,z);camera.updateProjectionMatrix();
  }
  return {frame,detach};
}
