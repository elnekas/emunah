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

function align(world,node) {
  world.cameraTarget.set(node.x,.4,node.z);
  world.desiredCameraTarget.copy(world.cameraTarget);
  world.orbitAngle = world.targetOrbitAngle = node.angle+Math.PI;
  world.orbitElevation = world.targetOrbitElevation = .48;
  world.zoom = world.targetZoom = 1.08/miniature;
  world.setOlamSpotlight(node.parsha.id,false);
}

export function fromStage(world,id,done) {
  if(world.flightActive)return;
  const a=world.cosmosNodes[world.currentParsha.id-1], b=world.cosmosNodes[id-1];
  if(a===b || matchMedia('(prefers-reduced-motion: reduce)').matches)return done();
  world.flightActive=true;
  world.setViewMode('olam',true);
  align(world,a);
  const arc=Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle));
  const start=performance.now(), duration=620+Math.abs(arc)*265;
  function fly(now) {
    const t=Math.min(1,Math.max(0,(now-start)/duration));
    const f=t*t*(3-2*t), angle=a.angle+f*arc, lift=Math.sin(Math.PI*f);
    const radius=Math.hypot(a.x,a.z);
    world.cameraTarget.set(radius*Math.cos(angle),.4,radius*Math.sin(angle));
    world.desiredCameraTarget.copy(world.cameraTarget);
    world.orbitAngle=world.targetOrbitAngle=angle+Math.PI;
    world.zoom=world.targetZoom=1.08/(miniature+lift*(.15+Math.abs(arc)*.33));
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
  world.zoom=world.targetZoom=1.08;
}

export function aim(world,node) {
  world.targetZoom=1.08/miniature;
  world.desiredCameraTarget.set(node.x,.4,node.z);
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

export function connectStage(world) {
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
