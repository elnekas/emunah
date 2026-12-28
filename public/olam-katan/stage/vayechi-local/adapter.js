import { _ as Group } from '../../runtime/part-6WPW2R7B.js';
import { loadModel, rehearsal } from './scene.bundle.js';

const id = 12;
const assets = new URL('./source/vayechi/', import.meta.url);
const stageYaw = [0, 0, 0, 0, 0, -1.1, -.50];
const adjacent = (a,b)=>Math.min(Math.abs(a-b),54-Math.abs(a-b))===1;

function replace(parent, original, model) {
 const wasVisible=original.visible;
 original.visible=false;parent.add(model);
 return {original,parent,restore(){model.removeFromParent();original.visible=wasVisible;}};
}

export async function prepare(world, player) {
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./caption.css',import.meta.url);document.head.append(style);
 const model=await loadModel(new URL('vayechi_strata_review.glb',assets).href);
 const root=new Group(),idle=model.clone(true);
 root.name='VayechiLocalActive';root.add(idle);
 let active=null,neighbor=null,ring=null;
 const ready=new Map(), loading=new Set(), failed=new Set();
 function clearReady(except){for(const [chapter,other] of ready)if(chapter!==except){other.dispose();ready.delete(chapter);}}
 function makeMini(kind, original, entry){
  const copy=model.clone(true);copy.name='VayechiLocalMini';
  copy.position.copy(original.position);copy.scale.copy(original.scale);
  copy.rotation.copy(original.rotation);
  copy.traverse(m=>{m.userData={type:kind,parshaId:id,...(entry?{dir:entry.dir,name:entry.parsha.name,hebrew:entry.parsha.hebrew}:{})};});
  return copy;
 }
 function detach(){active?.restore();neighbor?.restore();active=neighbor=null;clearReady();}
 function frame(){
  const circle=world.cosmosNodes[id-1]?.island,originalMini=circle?.children[0];
  if(originalMini&&originalMini!==ring?.original){
   ring?.restore();ring=replace(circle,originalMini,makeMini('cosmosParsha',originalMini));
  }
  if(world.viewMode!=='stage'){detach();return;}
  const current=world.currentParsha.id;
  if(current!==id){
   active?.restore();active=null;clearReady();
   const entry=adjacent(id,current)?world.neighborStages.find(n=>n.parsha.id===id):null;
   const original=entry?.group.children[0];
   if(original!==neighbor?.original){
    neighbor?.restore();neighbor=original?replace(entry.group,original,makeMini('neighborParsha',original,entry)):null;
   }
   return;
  }
  neighbor?.restore();neighbor=null;
  const original=world.lowPolyStage?.group;
  if(!original)return;
  if(original!==active?.original){active?.restore();active=replace(world.stageGroup,original,root);}
  const index=world.currentAliyahIndex??0,aliyah=index+1;
  idle.visible=!player.owns(id);
  if(!idle.visible)return;
  idle.rotation.y=stageYaw[index]??stageYaw[0];
  if(aliyah>=1&&aliyah<=7&&!ready.has(aliyah)&&!failed.has(aliyah)&&!loading.has(aliyah)){
   loading.add(aliyah);
   rehearsal({world,root,model,aliyah,assets}).then(show=>{
    if(world.viewMode!=='stage'||world.currentParsha.id!==id||(world.currentAliyahIndex??0)+1!==aliyah){show.dispose();return;}
    clearReady(aliyah);ready.set(aliyah,show);
   }).catch(error=>{failed.add(aliyah);console.warn('Vayechi local rehearsal unavailable',error);})
    .finally(()=>loading.delete(aliyah));
  }
  if(ready.has(aliyah)&&!world.flightActive)player.ready(ready.get(aliyah));
 }
 return {frame,detach};
}
