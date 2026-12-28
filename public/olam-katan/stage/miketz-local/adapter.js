import { _ as Group } from '../../runtime/part-6WPW2R7B.js';
import { wheel } from '../theatre.js';
import { loadRelief, sectors, facingGround } from './kit.js';

const id=10;
const idleSectors=['egypt','egypt','egypt','canaan','canaan','egypt','egypt'];
export async function prepare(world,player) {
 const {meshes, ground}=await loadRelief();
 for(const {anchor,key} of sectors)if(ground(...anchor)===null)throw Error(`Miketz ${key} ground missing`);
 const root=new Group();root.name='MiketzLocalActive';
 const deck=wheel(root,id,{ground:meshes[0], install(turn){
  turn.add(...meshes);
  return sectors.map(({key,angle,node,anchor})=>({key,angle,mesh:meshes.find(m=>m.name===node),anchor}));
 }});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,neighbor=null,ring=null;
 const posed=new Set();
 const shows=new Map(),started=new Set();
   for(const s of deck.parts){
   s.apron=new Group();root.add(s.apron);
   s.groundAt=(x,z)=>facingGround(ground,s.angle,x,z);
  }
 function replace(parent,original,model){
  const visible=original.visible;
  original.visible=false;parent.add(model);
  return {original,parent,restore(){model.removeFromParent();original.visible=visible}};
 }
 function miniature(name,type,original,entry){
  const g=new Group();g.name=name;
  for(const m of meshes){const copy=m.clone();copy.userData={type,parshaId:id,...(entry?{dir:entry.dir,name:entry.parsha.name,hebrew:entry.parsha.hebrew}:{})};g.add(copy)}
  g.rotation.y=-sectors[0].angle;
  g.scale.copy(original.scale);g.position.copy(original.position);
  return g;
 }
 function restoreCast(){
  for(const entry of posed){entry.mesh.position.copy(entry.targetPos);entry.mesh.visible=entry.scaleCur>.04}
  posed.clear();
 }
 function poseCast(sector){
  const entries=[...world.characterEntryMap.values()].filter(entry=>entry.active)
   .sort((a,b)=>a.targetPos.x-b.targetPos.x);
  if(entries.length>3){restoreCast();return} // no invented lanes for unknown casts
  // Keep the atlas billboard meshes/picking and their vertical bob; move only
  // the idle anchors. Do not make editorial cast or action claims here.
  const configured=sectors.find(s=>s.key===sector);
  const slots=entries.length===3?configured.study:entries.length===2?
   (sector==='egypt'?configured.study.slice(1):configured.study.slice(0,2)):
   [sector==='egypt'?configured.study[1]:configured.study[0]];
  for(const entry of posed)if(!entries.includes(entry)){
   entry.mesh.position.copy(entry.targetPos);entry.mesh.visible=false;posed.delete(entry);
  }
  entries.forEach((entry,i)=>{
   const [x,z]=slots[i], floor=facingGround(ground,-deck.turn.rotation.y,x,z);
   posed.add(entry);
   if(deck.moving||floor===null){entry.mesh.visible=false;return}
   const mesh=entry.mesh, bob=Math.max(0,mesh.position.y-entry.baseY);
   mesh.position.set(x,floor+bob,z);
   mesh.rotation.y=Math.atan2(world.camera.position.x-x,world.camera.position.z-z);
  });
 }
 function detach(){restoreCast();active?.restore();neighbor?.restore();active=neighbor=null}
 function frame(){
  const parent=world.cosmosNodes[id-1]?.island,original=parent?.children[0];
  if(original&&ring?.parent!==parent){ring?.restore();ring=replace(parent,original,miniature('MiketzLocalMini','cosmosParsha',original))}
  if(world.viewMode!=='stage'){detach();return}
  const selected=world.currentParsha.id===id;
  if(selected){
   neighbor?.restore();neighbor=null;
   const original=world.lowPolyStage?.group;
   if(!original)return;
   const changed=active?.original!==original;
   if(changed){active?.restore();active=replace(world.stageGroup,original,root)}
   const aliyah=world.currentAliyahIndex;
   const chapter=(aliyah??0)+1;
   if(chapter&&!started.has(chapter)){
    started.add(chapter);
    const load=chapter===1?import('./a1.js').then(m=>m.prepareA1):chapter===2?import('./a2.js').then(m=>m.prepareA2):chapter===3?import('./a3.js').then(m=>m.prepareA3):chapter===4?import('./a4.js').then(m=>m.prepareA4):chapter===5?import('./a5.js').then(m=>m.prepareA5):chapter===6?import('./a6.js').then(m=>m.prepareA6):import('./a7.js').then(m=>m.prepareA7);
    load.then(make=>make(world,root,deck)).then(ready=>shows.set(chapter,ready))
      .catch(error=>console.warn(`Miketz A${chapter} rehearsal unavailable`,error));
   }
   const show=shows.get(chapter);
   if(show&&!world.flightActive)player.ready(show);
   if(player.owns(id))return;
   const sector=idleSectors[world.currentAliyahIndex]??idleSectors[0];
   root.userData.sector=sector;
   deck.face(sector,performance.now(),changed||reduced.matches);
   poseCast(sector);
  }else{
   restoreCast();active?.restore();active=null;
   const entry=world.neighborStages.find(n=>n.parsha.id===id), original=entry?.group.children[0];
   if(neighbor?.original!==original){
    neighbor?.restore();neighbor=null;
    if(original)neighbor=replace(entry.group,original,miniature('MiketzLocalNeighbor','neighborParsha',original,entry));
   }
  }
 }
 return {frame,detach};
}
