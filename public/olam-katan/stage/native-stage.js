import {playback} from './playback.js?v=instinct-en1';

// The existing atlas owns the scene, camera, renderer, labels and input.
const miniature = .215;
export function relativeNode(origin, other) {
  const dx = other.x - origin.x, dz = other.z - origin.z;
  const c = Math.cos(origin.angle), s = Math.sin(origin.angle);
  return {x: (dz*c-dx*s)/miniature, z: -(dx*c+dz*s)/miniature,
          yaw: origin.angle-other.angle};
}

export function placeNeighbor(world, parsha, entry) {
  const a = world.cosmosNodes[parsha.id-1], b = world.cosmosNodes[entry.parsha.id-1];
  const {x,z,yaw} = relativeNode(a,b);
  Object.assign(entry,{x,y:0,z,rotY:yaw});
}

// The selected Olam node rises and scales when spotlighted. Match the
// actual model transform at the boundary rather than its unselected origin.
function framing(node) {
  const model=node.island.children[0],scale=node.island.scale.y;
  return {y:node.island.position.y+scale*(model.position.y+.7*model.scale.y),
          size:scale*model.scale.y};
}
const stageZoom=.94;
function align(world,node) {
  world.setOlamSpotlight(node.parsha.id,false);
  const {y,size}=framing(node);
  world.cameraTarget.set(node.x,y,node.z);
  world.desiredCameraTarget.copy(world.cameraTarget);
  world.orbitAngle = world.targetOrbitAngle = node.angle+Math.PI;
  world.orbitElevation = world.targetOrbitElevation = .48;
  world.zoom = world.targetZoom = stageZoom/size;
}

export function fromStage(world,id,done) {
  if(world.flightActive)return;
  const a=world.cosmosNodes[world.currentParsha.id-1], b=world.cosmosNodes[id-1];
  if(a===b || matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
  world.flightActive=true;
  world.setViewMode('olam',true);
  align(world,a);
  const arc=Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle));
  const first=framing(a),last=framing(b);
  const start=performance.now(), duration=620+Math.abs(arc)*265;
  function fly(now) {
    const t=Math.min(1,Math.max(0,(now-start)/duration));
    const f=t*t*(3-2*t), angle=a.angle+f*arc, lift=Math.sin(Math.PI*f);
    const radius=Math.hypot(a.x,a.z);
    world.cameraTarget.set(radius*Math.cos(angle),first.y+(last.y-first.y)*f,radius*Math.sin(angle));
    world.desiredCameraTarget.copy(world.cameraTarget);
    world.orbitAngle=world.targetOrbitAngle=angle+Math.PI;
    world.zoom=world.targetZoom=stageZoom/(first.size+(last.size-first.size)*f+lift*(.15+Math.abs(arc)*.33));
    if(t<1)return requestAnimationFrame(fly);
    world.flightActive=false;
    world.setViewMode('stage',true);
    land(world);
    done();
  }
  requestAnimationFrame(fly);
}

export function land(world) {
  world.cameraTarget.copy(world.desiredCameraTarget);
  world.orbitAngle=world.targetOrbitAngle;
  world.orbitElevation=world.targetOrbitElevation;
  world.zoom=world.targetZoom=stageZoom;
}

export function aim(world,node) {
  const {y,size}=framing(node);
  world.targetZoom=stageZoom/size;
  world.desiredCameraTarget.set(node.x,y,node.z);
  const delta=node.angle+Math.PI-world.orbitAngle;
  world.targetOrbitAngle=world.orbitAngle+Math.atan2(Math.sin(delta),Math.cos(delta));
  world.targetOrbitElevation=.48;
}

export function leaveStage(world,done) {
  world.setViewMode('olam',true);
  align(world,world.cosmosNodes[world.currentParsha.id-1]);
  world.setViewMode('olam',true);
  world.desiredCameraTarget.set(0,1.35,0);
  setTimeout(()=>{world.flightActive=false;done?.()},420);
}

import {installed} from './installed.js';
import {createIslandLabel} from './stage-label.js';

export function connectStage(world) {
  const player=playback(world);
  const islandLabel=createIslandLabel(world);
  const entries=new Map([
    [9,{label:'Vayeshev',load:()=>import('./vayeshev.js')}],
    [10,{label:'Miketz',load:()=>import('./miketz-local/adapter.js')}],
    [11,{label:'Vayigash',load:()=>import('./vayigash-local/adapter.js')}],
    [12,{label:'Vayechi',load:()=>import('./vayechi-local/adapter.js')}],
  ]);
  entries.set(13,{label:'Shemot',load:()=>import('./shemot-island.js')});
  entries.set(16,{label:'Beshalach',load:()=>import('./beshalach-island.js')});
  for(const [id,label] of [[14,'Vaera'],[15,'Bo']]){
    entries.set(id,{label,load:async()=>{
      const {prepare}=await import('./exodus/adapter.js');
      return {prepare:(world,player)=>prepare(world,player,id)};
    }});
  }
  for(const id of entries.keys())if(id!==9&&!installed.includes(id))entries.delete(id);
  function load(entry){
    if(entry.loading || entry.story)return;
    entry.loading=true;
    entry.load().then(m=>m.prepare(world,player)).then(story=>{entry.story=story})
      .catch(error=>{console.warn(entry.label+' media unavailable',error);entry.loading=false});
  }
  let previous='';
  return {
    detach(){islandLabel.hide();player.stop();for(const entry of entries.values())entry.story?.detach()},
    frame(){
      const id=world.currentParsha.id, key=world.viewMode+':'+id;
      if(key!==previous){
        previous=key;
        const neighbor=(pid,delta)=>(pid-1+delta+54)%54+1;
        for(const [pid,entry] of entries)if(world.viewMode==='olam'||
          (world.viewMode==='stage'&&[neighbor(pid,-1),pid,neighbor(pid,1)].includes(id)))load(entry);
      }
      player.beginFrame();
      for(const entry of entries.values())entry.story?.frame();
      player.endFrame();
      islandLabel.frame();
    }
  }
}
