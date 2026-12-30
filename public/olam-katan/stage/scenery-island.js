// Native scenery replacement for authentic, independently reviewed island geometry.
// This is study geography, not a timed performance. Do not offer a movie from it.
export async function prepareScenery(world,{id,loadModel,stageYaw}){
 const model=await loadModel();
 model.name='NativeIsland-'+id;
 const rad=Math.PI/180;
 let active=null,neighbor=null,ring=null;
 function replacement(parent,original,kind,entry){
  if(!original||!parent)return null;
  const copy=model.clone(true);
  copy.name='NativeIsland-'+id+'-'+kind;
  if(kind!=='stage'){
   copy.position.copy(original.position);
   copy.scale.copy(original.scale);
   copy.rotation.copy(original.rotation);
  }
  if(kind!=='stage')copy.traverse(o=>{o.userData={
   type:kind==='ring'?'cosmosParsha':'neighborParsha',parshaId:id,
   ...(entry?{dir:entry.dir,name:entry.parsha.name,hebrew:entry.parsha.hebrew}:{})
  };if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  const wasVisible=original.visible;
  original.visible=false;parent.add(copy);
  return {original,copy,restore(){copy.removeFromParent();original.visible=wasVisible;}};
 }
 function detach(){active?.restore();neighbor?.restore();active=neighbor=null;}
 function frame(){
  const circle=world.cosmosNodes[id-1]?.island,mini=circle?.children[0];
  if(mini!==ring?.original){ring?.restore();ring=replacement(circle,mini,'ring');}
  if(world.viewMode!=='stage'){detach();return;}
  if(world.currentParsha.id!==id){
   active?.restore();active=null;
   const entry=world.neighborStages.find(n=>n.parsha.id===id),mini=entry?.group.children[0];
   if(mini!==neighbor?.original){neighbor?.restore();neighbor=replacement(entry?.group,mini,'neighbor',entry);}
   return;
  }
  neighbor?.restore();neighbor=null;
  const original=world.lowPolyStage?.group;
  if(original!==active?.original){active?.restore();active=replacement(world.stageGroup,original,'stage');}
  if(active){
   const target=(stageYaw[world.currentAliyahIndex??0]??0)*rad;
   active.copy.rotation.y=target;
  }
 }
 return {frame,detach};
}
