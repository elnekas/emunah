import {Vector3,Color,HemisphereLight,DirectionalLight} from './exodus/vendor.js';
// Only the five authored held illustrations. They are picked by the learner,
// never timed to the voice. All other aliyot keep the ordinary island.
export const poses=Object.freeze([
 {id:'a1-pillar',a:1,water:'closed',yaw:-300,ref:'13:17–22',focus:[-2.33,1.23,1.48],w:1.58,h:4.8,angle:6,light:'day',label:['Pillar of cloud','La columna de nube','עמוד הענן']},
 {id:'a3-before',a:3,water:'closed',yaw:0,ref:'14:19–21',focus:[0,.66,2.53],w:1.83,h:5.2,angle:7,light:'night',label:['Before the sea opens','Antes de abrirse el mar','לפני בקיעת הים']},
 {id:'a3-crossing',a:3,water:'open',yaw:0,ref:'14:21–22',focus:[0,.66,2.53],w:1.83,h:5.2,angle:7,light:'night',label:['The dry crossing','El paso en seco','המעבר ביבשה']},
 {id:'a4-return',a:4,water:'closed',yaw:0,ref:'14:26–31',focus:[0,.66,2.53],w:1.83,h:5.2,angle:7,light:'dawn',label:['The waters return','Las aguas vuelven','המים שבים']},
 {id:'a4-miriam',a:4,water:'closed',yaw:-60,ref:'15:20–21',focus:[2.42,.72,1.52],w:1.32,h:4.45,angle:-6,light:'day',label:['Miriam with the timbrels','Miriam con los panderos','מרים והתופים']}
]);
const strings=[
 ['Illustrated scenes','Choose a scene','Exodus','Return to the whole island','Loading the scene…','This scene could not load. Close and reopen to retry.'],
 ['Escenas ilustradas','Elige una escena','Éxodo','Volver a la isla completa','Cargando la escena…','No se pudo cargar la escena. Cierra y vuelve a abrir para reintentar.'],
 ['תמונות הסיפור','בחרו תמונה','שמות','חזרה לתצוגת האי','טוען את התמונה…','לא ניתן לטעון את התמונה. סגרו ופתחו שוב כדי לנסות שנית.']
];
const rad=Math.PI/180,axis=new Vector3(0,1,0);
export function prepareHeldViews(world,loadViews,doc=globalThis.document){
 let original,copy,kit,request,form,pick,summary,caption,close,mode='',lang=-1,slot=0,active=null,openCam,walls=[],version=0;
 const tintCache=new Map();let oldMask=null,skyMask=null,rig=null;
 const layer=15;
 function enterStageView(p){
  if(!world.camera?.layers||!copy)return;
  if(oldMask==null){
   oldMask=world.camera.layers.mask;skyMask=world.skyDome?.layers.mask??null;
   world.camera.layers.set(layer);world.skyDome?.layers.enable(layer);
   const sky=new HemisphereLight(0xffebd8,0x888198,1.15),key=new DirectionalLight(0xffce95,2.25),fill=new DirectionalLight(0xb9dbff,.8);
   key.position.set(-6.8,5.9,4.9);fill.position.set(4,3,-4);rig=[sky,key,fill];copy.add(...rig);
   doc.body.classList.add('beshalach-held-focus');
   if(!doc.getElementById('beshalach-held-focus-style')){
    const style=doc.createElement('style');style.id='beshalach-held-focus-style';style.textContent='.beshalach-held-focus #neighbor-labels-layer,.beshalach-held-focus #aliyah-labels-layer,.beshalach-held-focus #native-current-island-label,.beshalach-held-focus #character-labels-layer{visibility:hidden!important}';doc.head.append(style)
   }
  }
  const [sky,key,fill]=rig;const night=p.light==='night',dawn=p.light==='dawn';
  sky.intensity=night?.49:dawn?1.12:1.15;key.intensity=night?.57:dawn?2.1:2.25;key.color.setHex(night?0xb1c3f1:dawn?0xffb979:0xffce95);fill.intensity=night?.44:dawn?.83:.8;
  copy.traverse(o=>o.layers.enable(layer));
 }
 function exitStageView(){
  if(oldMask==null)return;
  world.camera.layers.mask=oldMask;oldMask=null;if(world.skyDome&&skyMask!==null)world.skyDome.layers.mask=skyMask;skyMask=null;
  for(const light of rig||[]){light.removeFromParent();light.dispose?.()}rig=null;copy?.traverse(o=>o.layers.disable(layer));doc.body.classList.remove('beshalach-held-focus');
 }
 function resetTint(){for(const [mesh,entry] of tintCache){mesh.material=entry.original;entry.ours.dispose()}tintCache.clear()}
 function tint(light){
  resetTint();if(light==='day')return;
  const tint=light==='night'?new Color(.55,.67,.94):new Color(1,.85,.71);
  copy.traverse(m=>{if(!m.isMesh||!m.material?.isMaterial||!m.material.color)return;
   const original=m.material,ours=original.clone();ours.color.multiply(tint);m.material=ours;tintCache.set(m,{original,ours})});
 }
 function clear(restoreCamera){
  version++;exitStageView();if(kit){kit.removeFromParent();kit=null}
  for(const [w,v] of walls)w.visible=v;walls=[];resetTint();
  if(copy&&original!=null)copy.rotation.y=original;original=null;
  if(restoreCamera&&openCam){world.targetOrbitAngle=openCam.a;world.targetOrbitElevation=openCam.e;world.targetZoom=openCam.z;world.desiredCameraTarget?.copy(openCam.p);world.zoom=openCam.z;world.cameraTarget?.copy(openCam.p)}
  openCam=null;active=null;
 }
 function saveCamera(){if(openCam||!world.desiredCameraTarget)return;openCam={a:world.targetOrbitAngle,e:world.targetOrbitElevation,z:world.targetZoom,p:world.desiredCameraTarget.clone()}}
 function aim(p){if(!world.desiredCameraTarget)return;const target=copy.localToWorld(new Vector3(...p.focus));world.desiredCameraTarget.copy(target);
  world.targetOrbitAngle=Math.PI/2-p.angle*rad;world.targetOrbitElevation=Math.atan(p.h/11);const cam=world.camera,aspect=(world.viewfinder?.width||world.container?.clientWidth||1)/(world.viewfinder?.height||world.container?.clientHeight||1);
  const half=Math.max(p.w*.8,p.w/Math.max(.1,aspect)),frustumH=cam?.isOrthographicCamera?Math.abs(cam.top-cam.bottom):15.2;
  world.targetZoom=world.zoom=Math.min(9,Math.max(1,frustumH/(2*half*(world.frameScale||1))));
  world.orbitAngle=world.targetOrbitAngle;world.orbitElevation=world.targetOrbitElevation;world.cameraTarget?.copy(target);
 }
 function paint(p){
  if(!kit||!copy)return;active=p;
  for(const child of kit.children)child.visible=child.name===p.id;
  for(const [w] of walls)w.visible=p.water==='open';
  copy.rotation.y=(world.lowPolyStage?.group?.rotation.y??0)+p.yaw*rad;copy.updateWorldMatrix(true,true);
  tint(p.light);enterStageView(p);aim(p);caption.textContent=strings[lang][2]+' '+p.ref;
 }
 async function show(){
  if(!form?.open||!copy)return;const p=poses.find(x=>x.id===pick.value&&x.a===slot);if(!p)return;
  if(kit){paint(p);return}
  const stamp=++version,where=copy;saveCamera();caption.textContent=strings[lang][4];
  try{const model=await (request??=loadViews());if(stamp!==version||copy!==where||!form?.open)return;
   const names=new Set(model.children.map(x=>x.name));
   if(!poses.every(x=>names.has(x.id)))throw Error('Incomplete Beshalach views');
   kit=model.clone(true);kit.name='BeshalachHeldScenery';copy.add(kit);
   walls=['Water_Wall_Left_Open','Water_Wall_Right_Open'].map(n=>copy.getObjectByName(n)).filter(Boolean).map(w=>[w,w.visible]);paint(p);
  }catch{if(stamp!==version)return;request=null;clear(true);caption.textContent=strings[lang][5]}
 }
 function refresh(){
  const keep=pick.value,t=strings[lang];summary.textContent=t[0];pick.setAttribute('aria-label',t[1]);close.textContent=t[3];pick.replaceChildren();
  for(const p of poses.filter(p=>p.a===slot)){const o=doc.createElement('option');o.value=p.id;o.textContent=p.label[lang];pick.append(o)}
  if([...pick.options].some(o=>o.value===keep))pick.value=keep;
  form.dir=lang===2?'rtl':'ltr';if(form.open)void show()
 }
 function mount(host){
  form=doc.createElement('details');form.id='beshalach-stage-views';form.className='depth-card';form.dataset.noLocalize='';form.style.cssText='margin:.5rem 0;padding:.6rem .75rem;';
  summary=doc.createElement('summary');summary.style.cssText='cursor:pointer;min-height:32px;font-weight:600';pick=doc.createElement('select');pick.style.cssText='max-width:100%;width:100%;min-height:44px;font:inherit';caption=doc.createElement('div');caption.setAttribute('role','status');caption.style.cssText='margin:.5rem 0;font-size:.9em';close=doc.createElement('button');close.type='button';close.className='ghost-btn';close.style.minHeight='44px';form.append(summary,pick,caption,close);host.after(form);
  form.ontoggle=()=>{if(form.open)void show();else clear(true)};pick.onchange=()=>void show();close.onclick=()=>{form.open=false;summary.focus()};
 }
 function detach(){clear(world.viewMode==='stage'&&world.currentParsha?.id===16&&!world.flightActive);if(form){form.remove();form=null}copy=null;slot=0;lang=-1;mode=''}
 function frame(){
  const id=world.currentParsha?.id,n=(world.currentAliyahIndex??0)+1,
   enabled=world.viewMode==='stage'&&id===16&&[1,3,4].includes(n)&&!world.flightActive&&!doc?.body?.hasAttribute('data-native-story');
  if(!enabled){if(form||copy)detach();return}
  const which=world.stageGroup?.children.find(c=>c.name==='NativeIsland-16-stage');if(!which){if(copy)detach();return}
  const l=doc?.documentElement?.lang?.split('-')[0],i=l==='he'?2:l==='es'?1:0;
  const key=n+':'+i;
  if(copy!==which){detach();copy=which} 
  if(!form){const host=doc?.querySelector('#inspector-story-view .aliyah-banner');if(!host)return;mount(host)}
  if(mode!==key){if(slot&&slot!==n){clear(true);form.open=false}slot=n;lang=i;mode=key;refresh()}
  if(active&&kit)copy.rotation.y=(world.lowPolyStage?.group?.rotation.y??0)+active.yaw*rad;
 }
 return {frame,detach};
}

