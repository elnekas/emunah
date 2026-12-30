import {playback} from './playback.js?v=listen-exit1';
import {createStageWheel} from './island-travel.js?v=inside2';
import {createNativeMinis} from './native-miniatures.js?v=inside1';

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
  return world.stageWheel.travel(id,done);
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

export function connectStage(world,loadMini) {
  const minis=world.nativeMiniatures=createNativeMinis(world,loadMini);
  const player=playback(world);
  const wheel=world.stageWheel=createStageWheel(world);
  const islandLabel=createIslandLabel(world);
  const entries=new Map([
    [9,{label:'Vayeshev',load:()=>import('./vayeshev.js')}],
    [10,{label:'Miketz',load:()=>import('./miketz-local/adapter.js')}],
    [11,{label:'Vayigash',load:()=>import('./vayigash-local/adapter.js')}],
    [12,{label:'Vayechi',load:()=>import('./vayechi-local/adapter.js')}],
  ]);
  entries.set(13,{label:'Shemot',load:()=>import('./shemot-island.js?v=r42')});
  entries.set(16,{label:'Beshalach',load:()=>import('./beshalach-island.js')});
  for(const [id,label] of [[14,'Vaera'],[15,'Bo']]){
    entries.set(id,{label,load:async()=>{
      const {prepare}=await import('./exodus/adapter.js');
      return {prepare:(world,player)=>prepare(world,player,id)};
    }});
  }
  for(const id of entries.keys())if(id!==9&&!installed.includes(id))entries.delete(id);
  function load(entry){
    if(entry.story)return Promise.resolve(entry.story);
    if(entry.loading)return entry.pending;
    entry.loading=true;
    entry.pending=entry.load().then(m=>m.prepare(world,player)).then(story=>{entry.story=story;return story})
      .catch(error=>{console.warn(entry.label+' media unavailable',error);entry.loading=false;return null});
    return entry.pending;
  }
  let previous='';
  return {
    prewarm(id){const e=entries.get(id);if(e)return load(e);},
    detach(){minis.detachNeighbors();wheel.reset();islandLabel.hide();player.stop();for(const entry of entries.values())entry.story?.detach()},
    frame(){
      const id=world.currentParsha.id, key=world.viewMode+':'+id+':'+minis.epoch;
      if(key!==previous){
        previous=key;
        const neighbor=(pid,delta)=>(pid-1+delta+54)%54+1;
        for(const [pid,entry] of entries)if((world.viewMode==='stage'&&pid===id)||(!minis.covers(pid)&&(world.viewMode==='olam'||
          (world.viewMode==='stage'&&[neighbor(pid,-1),pid,neighbor(pid,1)].includes(id)))))load(entry);
      }
      player.beginFrame();
      for(const entry of entries.values())entry.story?.frame();
      player.endFrame();minis.frame();
      islandLabel.frame();
    }
  }
}
