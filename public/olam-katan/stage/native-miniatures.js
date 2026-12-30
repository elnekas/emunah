// One view-independent native miniature per authored station. Assets contain their
// authored A1 bearing. Layout, hit metadata and localized names stay with the view.
const ids=Object.freeze([9,10,11,12,13,14,15,16]);
export function createNativeMinis(world,loadGLB,available=ids) {
 const entries=new Map(available.map(id=>[id,{id,state:'cold',model:null}]));
 const ring=new Map(),neighbors=new Map(),queue=[];let busy=0,epoch=0;
 const tagged=new WeakMap();
 function fullMini(group,id,kind){
  if(!group.isGroup)return false;
  if(tagged.has(group))return tagged.get(group);
  let found=false;group.traverse(o=>{if(o.isMesh&&o.userData?.parshaId===id&&o.userData.type===kind)found=true});
  tagged.set(group,found);return found;
 }
 function remove(slots){
  for(const s of slots.values()){
   s.copy?.removeFromParent();
   for(const [node,visibility] of s.before)if(node.parent===s.parent)node.visible=visibility;
  }
  slots.clear();
 }
 function pump(){
  while(busy<2&&queue.length){
   const e=queue.shift();busy++;e.state='loading';
   Promise.resolve().then(()=>loadGLB(new URL('./mini/'+e.id+'.glb?v=native-r42-1',import.meta.url).href))
    .then(g=>{if(!g.scene)throw Error('no miniature scene');e.model=g.scene;e.state='ready'})
    .catch(error=>{e.state='failed';epoch++;console.warn('Native miniature '+e.id+' unavailable',error)})
    .finally(()=>{busy--;pump()});
  }
 }
 function schedule(id){
  const e=entries.get(id);if(e?.state==='cold'){e.state='queued';queue.push(e)}
 }
 function sync(slots,parent,id,meta){
  const e=entries.get(id),original=parent?.children?.[0];if(!original||!e)return;
  let s=slots.get(parent);
  if(!s){s={parent,before:new Map(),copy:null};slots.set(parent,s)}
  if(e.state==='failed'){if(s.before.size){for(const [n,v] of s.before)if(n.parent===parent)n.visible=v;s.before.clear()}return}
  // Keep the existing geometry visible while the replacement loads.
  if(!e.model)return;
  if(!s.copy){
   const copy=e.model.clone(true);copy.name='NativeMini-'+id;copy.position.copy(original.position);
   copy.scale.copy(original.scale);copy.traverse(o=>{o.userData={...meta};if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
   // A separate root preserves baked node transforms. No legacy procedural yaw.
   parent.add(copy);s.copy=copy;
  }
  // Leave the rim, selection/picking helpers and labels intact; authored adapters
  // can still mount full-study art but must not draw two models of one station.
  for(const c of parent.children)if(c!==s.copy&&(c===original||fullMini(c,id,meta.type))){
   if(!s.before.has(c))s.before.set(c,c.visible);c.visible=false;
  }
 }
 function frame(){
  const view=world.viewMode;if(view!=='olam'&&view!=='stage')return;
  const id=world.currentParsha?.id??13;
  for(const i of [id,id%54+1,(id+52)%54+1,13,...available])schedule(i);pump();
  for(const i of available){
   const n=world.cosmosNodes[i-1];
   if(n)sync(ring,n.island,i,{type:'cosmosParsha',parshaId:i});
  }
  if(view==='stage')for(const e of world.neighborStages??[]){
   const p=e.parsha;sync(neighbors,e.group,p.id,{type:'neighborParsha',dir:e.dir,parshaId:p.id,name:p.name,hebrew:p.hebrew});
  }
 }
 return {frame,get epoch(){return epoch},detachNeighbors:()=>remove(neighbors),restore:()=>{remove(neighbors);remove(ring)},
  get:id=>entries.get(id)?.model??null,
  covers:id=>entries.has(id)&&entries.get(id).state!=='failed'
 };
}
