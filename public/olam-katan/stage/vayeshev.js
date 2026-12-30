import {_ as Group} from '../runtime/part-6WPW2R7B.js';
import {readKit,stageCue} from './kit.js';
import {rig} from './theatre.js';
import {loadHosted,media} from './media.js';
import {direction} from './directions.js';
import {parshaClock} from './narration.js';

export async function prepare(world,player) {
  await loadHosted();
  const read=async name=>(await fetch(media(name+'.json'))).json();
  const [kit,takes]=await Promise.all([readKit('story'),read('rupert')]);
  const root=new Group(), show=rig(root,kit), {deck}=show;
  const clock=parshaClock(takes);
  const books=[],scores=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let attached,neighbor,ready=false,loading=false;
  const performanceStory={id:9,root,src:media('vayeshev-rupert.mp3'),duration:clock.duration,label:'▶ Play parsha',
    paint,onStop(){show.cast.visible=false;deck.illuminate(0)}};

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
  function frame(){
    const active=world.viewMode==='stage'&&world.currentParsha.id===9;
    if(active&&!world.flightActive&&ready)player.ready(performanceStory);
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
    if(!player.owns(9)){
      show.cast.visible=false;
      for(const p of deck.parts)if(p.court)p.court.visible=false;
      const index=world.currentAliyahIndex;
      deck.face(['hebron','dotan','dotan','enaim','potiphar','prison','prison'][index],now,reduced.matches);
      deck.illuminate(0);
      return;
    }
  }
  function paint(seconds,now,instant){
    const {aliyah:i,time}=clock.at(seconds);
    const cue=stageCue(i,direction(i,books[i],scores[i],'en',time,false,reduced.matches));
    show.paint(books[i],cue,now,instant);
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
