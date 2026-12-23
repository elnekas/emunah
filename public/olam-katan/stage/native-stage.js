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
  world.bereshitRehearsal?.beforeNativeChange('fromStage');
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
  world.bereshitRehearsal?.beforeNativeChange('land');
  world.cameraTarget.copy(world.desiredCameraTarget);
  world.orbitAngle=world.targetOrbitAngle;
  world.orbitElevation=world.targetOrbitElevation;
  world.zoom=world.targetZoom=stageZoom;
}

export function aim(world,node) {
  world.bereshitRehearsal?.beforeNativeChange('aim');
  const {y,size}=framing(node);
  world.targetZoom=stageZoom/size;
  world.desiredCameraTarget.set(node.x,y,node.z);
  const delta=node.angle+Math.PI-world.orbitAngle;
  world.targetOrbitAngle=world.orbitAngle+Math.atan2(Math.sin(delta),Math.cos(delta));
  world.targetOrbitElevation=.48;
}

export function leaveStage(world,done) {
  world.bereshitRehearsal?.beforeNativeChange('leaveStage');
  world.setViewMode('olam',true);
  align(world,world.cosmosNodes[world.currentParsha.id-1]);
  world.setViewMode('olam',true);
  world.desiredCameraTarget.set(0,1.35,0);
  setTimeout(()=>{world.flightActive=false;done?.()},420);
}

export function connectStage(world) {
  if(world.bereshitHost)new URL(location.href).searchParams.get('nativeRehearsal')==='1'&&
    import('../bereshit-a4/host/native-host.mjs').then(m=>m.installBereshitHost(world)).catch(error=>console.warn('Private Bereshit rehearsal unavailable',error));
  let story, loading=false;
  function load(){
    if(loading || story)return;
    loading=true;
    import('./vayeshev.js').then(m=>m.prepare(world)).then(value=>{story=value})
      .catch(error=>{console.warn('Vayeshev media unavailable',error);loading=false});
  }
  let previous='';
  return {
    detach(){ story?.detach() },
    frame(){
      const key=world.viewMode+':'+world.currentParsha.id;
      if(key!==previous){
        previous=key;
        if(world.viewMode==='olam'||(world.viewMode==='stage'&&[8,9,10].includes(world.currentParsha.id)))load();
      }
      story?.frame()
    }
  }
}
