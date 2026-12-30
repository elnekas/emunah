import {T as Basic,o as Both,M as V3,P as Mat4,V as Geom,U as Attr,W as Mesh} from '../runtime/part-6WPW2R7B.js';
function bakeDistant(original,metadata){const mat=new Basic({vertexColors:true,side:Both,toneMapped:false});const xyz=[],rgb=[],indices=[],p=new V3();original.updateWorldMatrix(true,true);const inverse=new Mat4().copy(original.matrixWorld).invert(),local=new Mat4();original.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const g=o.geometry,a=g?.attributes?.position;if(!a)return;local.multiplyMatrices(inverse,o.matrixWorld);const col=g.attributes.color,norm=g.attributes.normal,normalMatrix=new Mat4().copy(local).invert().transpose(),n=new V3();const mats=Array.isArray(o.material)?o.material:[o.material],ix=g.index,sub=g.groups?.length?g.groups:[{start:0,count:ix?.count??a.count,materialIndex:0}];for(const group of sub){const m=mats[group.materialIndex]||mats[0];if(m?.visible===false||m?.opacity===0)continue;const color=m?.color??{r:.5,g:.62,b:.69};const remap=new Map(),end=Math.min((ix?.count??a.count),group.start+group.count);for(let z=group.start;z<end;z++){const vi=ix?ix.getX(z):z;let j=remap.get(vi);if(j==null){j=xyz.length/3;remap.set(vi,j);p.fromBufferAttribute(a,vi).applyMatrix4(local);xyz.push(p.x,p.y,p.z);if(norm)n.fromBufferAttribute(norm,vi).transformDirection(normalMatrix);else n.set(0,1,0);const l=m?.isMeshBasicMaterial?1:.69+.37*Math.max(0,-.42*n.x+.83*n.y+.36*n.z);rgb.push(color.r*(col?col.getX(vi):1)*l,color.g*(col?col.getY(vi):1)*l,color.b*(col?col.getZ(vi):1)*l);}indices.push(j);}}});const g=new Geom();g.setAttribute('position',new Attr(new Float32Array(xyz),3));g.setAttribute('color',new Attr(new Float32Array(rgb),3));g.setIndex(indices);g.computeBoundingSphere();const out=new Mesh(g,mat);out.rotation.copy(original.rotation);out.frustumCulled=true;out.userData=metadata;return out;}
const TAU=2*Math.PI, STEP=TAU/54, ease=t=>t*t*(3-2*t), wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
export function stationPose(id,phase,w,h,yaw,pitch){const d=wrap((id-phase)*STEP),a=d+.82*Math.tanh(Math.sin(d)/.10)*(1+Math.cos(d))/2, u=(1-Math.cos(a))*.5, side=.445*w*Math.sin(a),depth=.42*h*u, elev=-.32*h*u/Math.max(.30,Math.cos(pitch))+depth*Math.tan(pitch),c=Math.cos(yaw),s=Math.sin(yaw);const abs=Math.abs(d)/STEP;const k=.047+.953*Math.exp(-1.50*abs);return {x:s*side+c*depth,y:elev,z:-c*side+s*depth,scale:k};}
// Olam’s islands face its centre. Their chord toward any other island advances
// toward the observer, not away; nearer ground appears below the focused island.
// radius, lateral spacing, vertical extent always come from the actual grid cell; uniformly scaling meshes preserves their silhouette. No ring camera/snapshot reset.
export function createStageWheel(world){const G=world.stageGroup.constructor,back=new G();back.name='NativeStageWheel';back.visible=false;world.scene.add(back);const slots=world.cosmosNodes.map(n=>{const marker=new G();back.add(marker);return {n,marker,source:null,copy:null};});let phase=null,active=false,tx=null,origins=new Map();function save(o){if(!origins.has(o))origins.set(o,[o.position.clone(),o.scale.clone(),o.rotation.y]);}function reset(){for(const [o,[p,s,ry]] of origins){o.position.copy(p);o.scale.copy(s);o.rotation.y=ry;}origins.clear();back.visible=false;active=false;}function sizes(){const cam=world.camera,f=world.stageSafeFraction??{x:1,y:1};return {w:Math.max(.5,(cam.right-cam.left)*f.x/Math.max(.01,cam.zoom)),h:Math.max(.5,(cam.top-cam.bottom)*f.y/Math.max(.01,cam.zoom))};} const fallback=n=>{const cs=n.island.children,b=cs[0];return !b||b.visible?b:cs.slice(1).find(c=>c.visible&&c.isGroup)||b;};function updateShape(slot){const native=world.nativeMiniatures?.get(slot.n.parsha.id),original=native??fallback(slot.n);if(!original||slot.source===original)return;if(slot.copy){slot.marker.remove(slot.copy);if(!slot.shared){slot.copy.geometry.dispose();slot.copy.material.dispose();}}const meta={type:'neighborParsha',dir:'station',parshaId:slot.n.parsha.id,name:slot.n.parsha.name,hebrew:slot.n.parsha.hebrew};const copy=native?native.clone(true):bakeDistant(original,meta);if(native)copy.traverse(o=>{o.userData={...meta};if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});slot.shared=!!native;slot.source=original;slot.copy=copy;slot.marker.add(copy);}
function frame(){if(world.viewMode!=='stage'||document.body.hasAttribute('data-native-story')){if(active)reset();return;} const center=world.currentParsha.id,focus=phase??center,near=new Map(world.neighborStages.map(e=>[e.parsha.id,e])),g=world.stageGroup,{w,h}=sizes(),yaw=world.orbitAngle,pitch=world.orbitElevation,p=stationPose(center,focus,w,h,yaw,pitch);active=true;back.visible=true;save(g);g.position.set(p.x,p.y,p.z);g.scale.setScalar(p.scale);g.rotation.y=-wrap((center-focus)*STEP);const ca=Math.cos(g.rotation.y),sa=Math.sin(g.rotation.y);for(const slot of slots){const id=slot.n.parsha.id,entry=near.get(id);slot.marker.visible=id!==center&&!entry;if(id===center)continue;const t=stationPose(id,focus,w,h,yaw,pitch);if(entry){const n=entry.group;save(n);const dx=t.x-p.x,dz=t.z-p.z;n.position.set((ca*dx-sa*dz)/p.scale,(t.y-p.y)/p.scale,(sa*dx+ca*dz)/p.scale);n.rotation.y=-wrap((id-focus)*STEP)-g.rotation.y;n.scale.setScalar(t.scale/p.scale);}else{updateShape(slot);slot.marker.position.set(t.x,t.y,t.z);slot.marker.scale.setScalar(t.scale);slot.marker.rotation.y=-wrap((id-focus)*STEP);}} back.updateMatrixWorld(true);g.updateMatrixWorld(true);}
function cancel(){if(tx){cancelAnimationFrame(tx.raf);tx=null;world.flightActive=false;}phase=null;reset();}
function pick(){return !active||world.flightActive?null:back;}
function travel(id,done){const from=world.currentParsha.id;if(!Number.isInteger(id)||id<1||id>54||world.flightActive)return false;if(id===from||world.viewMode!=='stage'||matchMedia('(prefers-reduced-motion: reduce)').matches){reset();done();frame();return true;}const delta=wrap((id-from)*STEP)/STEP, duration=620+Math.min(950,Math.abs(delta)*46);
 // Move the existing islands in the existing scene, not behind a screen-space
 // cover. A single clock means a cold load cannot freeze the wheel halfway.
 world.flightActive=true;
 const run=tx={raf:0};let committed=false,warm=true;
 const start=performance.now();
 try{
   const pending=world.vayeshevStage?.prewarm?.(id);
   if(pending?.then){warm=false;Promise.resolve(pending).then(()=>{warm=true},()=>{warm=true});}
   function step(now){
     if(tx!==run)return;
     try{
       if(world.viewMode!=='stage'){cancel();return;}
       const t=Math.max(0,Math.min(1,(now-start)/duration));
       phase=from+delta*ease(t);
       // Keep the real destination miniature on screen if its full model is
       // cold. At arrival loadParsha synchronously installs a visible stage
       // even on network failure; the authored adapter replaces it when ready.
       if(!committed&&((t>=.5&&warm)||t===1)){
         committed=true;reset();done();world.vayeshevStage?.frame();
       }
       frame();
       if(t<1){run.raf=requestAnimationFrame(step);return;}
       tx=null;phase=null;world.flightActive=false;frame();
     }catch(error){cancel();throw error;}
   }
   run.raf=requestAnimationFrame(step);
 }catch(error){cancel();throw error;}
 return true;}return {frame,travel,pick,reset,cancel};}
