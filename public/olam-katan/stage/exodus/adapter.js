import * as T from './vendor.js';
import {loadCast} from './cast.js';

const rad=Math.PI/180;
const url=p=>new URL(p,import.meta.url).href;
async function read(p){
 const r=await fetch(url(p));
 if(!r.ok)throw Error(p+' '+r.status);
 return r.json();
}
function replace(parent,original,model){
 const visible=original.visible;
 original.visible=false;
 parent.add(model);
 return {original,restore(){model.removeFromParent();original.visible=visible}};
}
export async function prepare(world,player,id){
 const [model,score]=await Promise.all([
  new T.GLTFLoader().loadAsync(url(id+'.glb')).then(g=>g.scene),read(id+'.json')
 ]);
 const root=new T.Group(),idle=model.clone(true);
 root.add(idle);
 let active,neighbor,ring,show,loading=false;
 const slices=new Map(score.slices.map(s=>[s.id,s]));
 function miniature(original,entry){
  const copy=model.clone(true);
  copy.position.copy(original.position);copy.scale.copy(original.scale);copy.rotation.copy(original.rotation);
  copy.traverse(m=>{m.userData={parshaId:id,type:entry?'neighborParsha':'cosmosParsha',
   ...(entry?{dir:entry.dir,name:entry.parsha.name,hebrew:entry.parsha.hebrew}:{})}});
  return copy;
 }
 function detach(){
  active?.restore();neighbor?.restore();active=neighbor=null;
 }
 function frame(){
  const circle=world.cosmosNodes[id-1]?.island,mini=circle?.children[0];
  if(mini&&mini!==ring?.original){
   ring?.restore();ring=replace(circle,mini,miniature(mini));
  }
  if(world.viewMode!=='stage'){detach();return}
  if(world.currentParsha.id!==id){
   active?.restore();active=null;
   const entry=world.neighborStages.find(n=>n.parsha.id===id),original=entry?.group.children[0];
   if(original!==neighbor?.original){
    neighbor?.restore();neighbor=original?replace(entry.group,original,miniature(original,entry)):null;
   }
   return;
  }
  neighbor?.restore();neighbor=null;
  const original=world.lowPolyStage?.group;
  if(!original)return;
  if(original!==active?.original){active?.restore();active=replace(world.stageGroup,original,root)}
  const index=world.currentAliyahIndex??0;
  if(!loading){
   loading=true;
   makeShow(world,root,model,id,score,slices).then(s=>show=s).catch(e=>console.error('Stage '+id+' unavailable',e));
  }
  idle.visible=!player.owns(id);
  if(!idle.visible)return;
  const first=score.frames.find(s=>s.aliyah===index+1);
  idle.rotation.y=(slices.get(first.set)?.stage_rotate_y_deg??0)*rad;
  if(show&&!world.flightActive)player.ready(show(index,world.currentParsha.aliyot[index].pshat));
 }
 return {frame,detach};
}

// Keep each supplied set and its animated dressing on one rotating island.
async function makeShow(world,root,island,id,score,slices){
 const [shots,cel,cast]=await Promise.all([
  import('./shots'+id+'.js'),import('./cel'+id+'.js'),
  read(id===13?'shemot-cast.json':'cast.json').then(loadCast)
 ]);
 const scene=new T.Group(),turn=new T.Group(),camera=world.camera,renderer=world.renderer;
 const look={tint:{value:new T.Vector3(1,1,1)},mix:{value:.9}};
 const sky=new T.HemisphereLight(0xffebd8,0x888198,1.15),key=new T.DirectionalLight(0xffce95,2.25),fill=new T.DirectionalLight(0xb9dbff,.8);
 fill.position.set(4,3,-4);
 scene.visible=false;root.add(scene);scene.add(turn);turn.add(island,sky,key,fill);
 cel.applyBedsideToon(island,true,true,true,look);
 const play=id===13?shots.buildReview(island,turn,score,cast):await shots.buildShots(island,turn,cast,score,score);
 const hud=document.createElement('div'),line=document.createElement('div'),panel=document.createElement('div');
 hud.style.cssText='position:absolute;inset:0;pointer-events:none;color:#fff3d9;text-align:center;z-index:40;text-shadow:0 1px 4px #211522';
 line.style.cssText='position:absolute;bottom:0;left:0;right:0;padding:4vh 6% max(3vh,env(safe-area-inset-bottom));background:linear-gradient(transparent,#171123ec);white-space:pre-line;font:clamp(15px,2.6vh,24px)/1.35 Georgia,serif';
 panel.style.cssText='position:absolute;inset:0;padding:19vh 8% 0;background:#21192cde;white-space:pre-line;font:clamp(16px,3vh,28px)/1.55 Georgia,serif';
 hud.append(panel,line);hud.hidden=true;world.container.append(hud);
 let old,shot,view,yaw=0,from=0,last=0;
 function select(s){
  // Source raycasts and anchors are expressed in the unrotated model.
  turn.rotation.y=0;turn.updateWorldMatrix(true,true);
  if(id===13)play.set(s);else play.select(s.id);
  const base=slices.get(s.set);
  view={...base,...s.camera};
  if(id===13){
   const f=play.focus(s.set);
   Object.assign(view,{focus_xyz:f.xyz,focus_width:f.width});
  }
  if(id===14)Object.assign(view,vaera[s.set]??{focus_width:1.45});
  const a=(view.stage_rotate_y_deg??0)*rad;
  from=shot?yaw:a;yaw=from+Math.atan2(Math.sin(a-from),Math.cos(a-from));
  shot=s;
  scene.traverse(o=>o.layers.enable(14));
  hud.dataset.shot=s.id;panel.hidden=!s.panel;panel.textContent=s.panel?.join('\n')??'';
  const [r,g,b,m,h,d,c,f]=lights[s.prop==='hail'?'hail':s.light]??lights.day;
  look.tint.value.set(r,g,b);look.mix.value=m;
  sky.intensity=h;key.intensity=d;key.color.setHex(c);fill.intensity=f;
  renderer.shadowMap.needsUpdate=true;
 }
 const target=new T.Vector3(),axis=new T.Vector3(0,1,0);
 const chapters=[];
 return (index,summary)=>chapters[index]??=(function(){
  const frames=score.frames.filter(s=>s.aliyah===index+1);
  const duration=60,span=duration/frames.length;
  const phrases=summary.match(/.{1,91}(?:\s+|$)/g)??[summary];
  // Give every supplied scene its opening line and keep summary text in order.
  const lines=frames.map(s=>[s.caption]);
  phrases.forEach((line,i)=>lines[Math.floor(i*frames.length/phrases.length)].push(line));
  return {id,root,captioned:true,duration,eligible:()=>world.currentAliyahIndex===index,
   onStart(){
    const m=renderer.shadowMap;
    old={background:world.scene.background,fog:world.scene.fog,layers:camera.layers.mask,shadow:{enabled:m.enabled,type:m.type,autoUpdate:m.autoUpdate}};
    world.scene.background=new T.Color('#343a45');world.scene.fog=null;
    camera.layers.set(14);cel.storybookLight(renderer,key,{sun:[-6.8,5.9,4.9]});
    scene.visible=true;hud.hidden=false;last=0;
   },
   paint(t,now,reduced){
    const k=Math.min(frames.length-1,Math.floor(t/span)),u=t-k*span;
    if(shot!==frames[k])select(frames[k]);
    const f=reduced?1:Math.min(1,u/1.7),ease=f*f*(3-2*f);
    turn.rotation.y=from+(yaw-from)*ease;
    if(f<1)renderer.shadowMap.needsUpdate=true;
    turn.updateMatrixWorld(true);
    const aspect=world.container.clientWidth/Math.max(1,world.container.clientHeight);
    const focus=view.focus_width??1.7;
    const wide=Math.abs(yaw-from)>.05?1-ease:0;
    const width=(focus+(4.85-focus)*wide)*(reduced?1:1.06-.09*u/span);
    const half=Math.max(width*.83,width/aspect);
    target.fromArray(view.focus_xyz??[0,1,0]).applyAxisAngle(axis,yaw).multiplyScalar(1-wide);
    const angle=(view.camera_offset_deg??0)*rad;
    camera.position.set(Math.sin(angle)*11,view.camera_height??(id===13?5.05:id===14?5.25:4.55),Math.cos(angle)*11).add(target);
    camera.lookAt(target);
    camera.projectionMatrix.makeOrthographic(-half*aspect,half*aspect,half,-half,.03,100);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    play.update(camera,reduced?0:Math.max(0,Math.min(.06,t-last)));last=t;
    const caption=lines[k][Math.min(lines[k].length-1,Math.floor(u*lines[k].length/span))];
    const text=shot.title+'   ·   '+shot.ref+'\n'+caption.trim();
    if(line.textContent!==text)line.textContent=text;
   },
   onStop(){
    scene.visible=false;hud.hidden=true;camera.layers.mask=old.layers;
    world.scene.background=old.background;world.scene.fog=old.fog;
    Object.assign(renderer.shadowMap,old.shadow,{needsUpdate:true});
   }};
 })();
}
const vaera={
 nile:{focus_xyz:[-.27,.28,2.71],focus_width:1.55,camera_offset_deg:-43},
 court:{focus_xyz:[2.44,.87,1.44],focus_width:1.55,camera_offset_deg:3},
 household:{focus_xyz:[-2.29,.52,1.35],focus_width:1.22},
 field:{focus_xyz:[.72,.54,-2.65],focus_width:1.50,camera_offset_deg:4}
};
const lights={
 day:[1,1,1,.9,1.15,2.25,0xffce95,.8],dawn:[.97,.83,.72,.88,1.12,2.1,0xffb979,.83],
 hail:[1,1,1,.9,.84,1.24,0xdce8ff,.88],dimming:[.63,.58,.49,.88,.87,1.71,0xe3ca99,.75],
 darkness:[.038,.058,.114,.88,.28,.19,0xc3d7ff,.22],lamplight:[.18,.19,.30,.67,.49,.56,0xf8c681,.35],
 midnight:[.086,.112,.21,.86,.34,.32,0xb2c8fa,.35],sunrise:[1.04,.90,.83,.88,1.18,2.06,0xffc487,.82]
};
