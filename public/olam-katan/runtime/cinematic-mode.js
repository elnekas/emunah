// Native cinematic viewport adapter. Does not instantiate a renderer, canvas or scene.
// Intended hook: after native projectLabels(), before existing renderer.render().
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(n)=>typeof n==='number'&&Number.isFinite(n);
const q=(v)=>Array.isArray(v)&&v.length===3&&v.every(finite);
const arr=v=>v?.toArray?.()??[v?.x,v?.y,v?.z];
const set=(v,p)=>v.set(...p);
const context=w=>({viewMode:w.viewMode,parsha:w.currentParsha?.id,aliyah:w.currentAliyahIndex,group:w.stageGroup,terrain:w.lowPolyStage});
const contextMatches=(a,b)=>a&&b&&Object.keys(a).every(k=>a[k]===b[k]);
const HIDE=['.phone-transport','.field-shelf','.insights-float','#phone-follow-hero','.top-hud','#inspector-panel','#macro-timeline-dock','#stage-dock','#character-timeline-dock','#cosmos-bar','#adam-labels-layer','#adam-cast-container','#cosmos-labels-layer','#neighbor-labels-layer','#aliyah-labels-layer','#character-labels-layer','#rel-labels-layer','#world-tooltip','.size-grip','.atlas-reader-link'];
const STR={
 en:{label:'Cinematic scene controls',pause:'Pause',play:'Play',exit:'Exit scene',seek:'Scene timeline',ready:'Preparing scene…'},
 es:{label:'Controles de escena',pause:'Pausa',play:'Reproducir',exit:'Salir de la escena',seek:'Cronología de la escena',ready:'Preparando escena…'},
 he:{label:'בקרת סצנה',pause:'השהיה',play:'הפעלה',exit:'יציאה מהסצנה',seek:'ציר הזמן של הסצנה',ready:'מכין את הסצנה…'}
};
export const SHOTS=Object.freeze({
 // Default native stage dimensions 7.6 x 6.2 and floor .22. Specific cinematic sector bounds
 // are supplied by the corresponding chapter director; never inferred from historical geography.
 stage:{target:[0,.9,0],azimuth:Math.PI*.04,elevation:.48,bounds:{min:[-3.8,.22,-3.1],max:[3.8,2.7,3.1]},padding:.2},
 center:{target:[0,1.0,.5],azimuth:Math.PI*.04,elevation:.35,bounds:{min:[-2.6,.22,-1.4],max:[2.6,2.4,2.6]},padding:.22}
});
export function normalizeShot(shot=SHOTS.stage){
 const b=shot.bounds;
 if(!b||!q(b.min)||!q(b.max)||b.min.some((x,i)=>x>=b.max[i]))throw Error('Cinematic bounds must be finite non-empty world AABB');
 const target=q(shot.target)?shot.target:b.min.map((v,i)=>(v+b.max[i])/2);
 if(!finite(shot.azimuth)||!finite(shot.elevation)||shot.elevation<-.02||shot.elevation>Math.PI/2-.02)throw Error('Invalid cinematic camera angle');
 return {target:[...target],azimuth:shot.azimuth,elevation:shot.elevation,bounds:{min:[...b.min],max:[...b.max]},padding:finite(shot.padding)?clamp(shot.padding,.02,2):.28,maxZoom:finite(shot.maxZoom)?clamp(shot.maxZoom,.1,8):4};
}
function union(a,b){return{min:a.min.map((x,i)=>Math.min(x,b.min[i])),max:a.max.map((x,i)=>Math.max(x,b.max[i]))}}
export function projectExtents(bounds,target,theta,phi){
 const right=[Math.cos(theta),0,-Math.sin(theta)],up=[-Math.sin(theta)*Math.sin(phi),Math.cos(phi),-Math.cos(theta)*Math.sin(phi)];
 let x=0,y=0;for(let i=0;i<8;i++){const v=bounds.min.map((n,j)=>((i>>j)&1?bounds.max[j]:n)-target[j]);x=Math.max(x,Math.abs(v.reduce((s,n,j)=>s+n*right[j],0)));y=Math.max(y,Math.abs(v.reduce((s,n,j)=>s+n*up[j],0)))}
 return {halfWidth:x,halfHeight:y};
}
export function fitShot(shot,{width,height,safe,camera}){
 shot=normalizeShot(shot);
 const e=projectExtents(shot.bounds,shot.target,shot.azimuth,shot.elevation);
 const w=Math.max(1,width),h=Math.max(1,height),bw=Math.max(1,safe.width),bh=Math.max(1,safe.height);
 const spanX=camera.right-camera.left,spanY=camera.top-camera.bottom;
 if(![spanX,spanY].every(v=>finite(v)&&v>0))throw Error('Invalid native camera frustum');
 const zoom=Math.min(shot.maxZoom,spanX*bw/w/(2*(e.halfWidth+shot.padding)),spanY*bh/h/(2*(e.halfHeight+shot.padding)));
 return {zoom,offsetX:(w-bw)/2-safe.left,offsetY:(h-bh)/2-safe.top,extents:e};
}
function styleText(){return`
 body[data-ok-cinematic] .phone-transport,body[data-ok-cinematic] .field-shelf,body[data-ok-cinematic] .insights-float,body[data-ok-cinematic] #phone-follow-hero,body[data-ok-cinematic] .top-hud,body[data-ok-cinematic] #inspector-panel,body[data-ok-cinematic] #macro-timeline-dock,body[data-ok-cinematic] #stage-dock,body[data-ok-cinematic] #character-timeline-dock,body[data-ok-cinematic] #cosmos-bar,body[data-ok-cinematic] #adam-labels-layer,body[data-ok-cinematic] #adam-cast-container,body[data-ok-cinematic] #cosmos-labels-layer,body[data-ok-cinematic] #neighbor-labels-layer,body[data-ok-cinematic] #aliyah-labels-layer,body[data-ok-cinematic] #character-labels-layer,body[data-ok-cinematic] #rel-labels-layer,body[data-ok-cinematic] #world-tooltip,body[data-ok-cinematic] .size-grip,body[data-ok-cinematic] .atlas-reader-link {visibility:hidden!important;pointer-events:none!important}
 body[data-ok-cinematic] #canvas-root canvas{pointer-events:none!important;touch-action:auto!important}
 .ok-cinematic-controls{--ok-cine-safe-l:env(safe-area-inset-left,0px);--ok-cine-safe-r:env(safe-area-inset-right,0px);--ok-cine-safe-t:env(safe-area-inset-top,0px);position:fixed!important;z-index:2147482000;pointer-events:none;inset-inline:0;bottom:0;box-sizing:border-box;display:flex;justify-content:center;padding:8px max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:linear-gradient(transparent,rgba(15,26,29,.69));color:#fff5d9;font-family:inherit}
 .ok-cinematic-controls[hidden]{display:none!important}
 .ok-cinematic-shell{width:min(740px,100%);display:grid;gap:3px;min-width:0;pointer-events:none}
 .ok-cinematic-caption{text-align:center;margin:0;min-height:0;padding:0 8px;text-shadow:0 1px 5px #111;font-size:clamp(.85rem,2.4vw,1.05rem);line-height:1.27;white-space:normal;overflow-wrap:anywhere;max-height:min(6em,30dvh);overflow-y:auto;pointer-events:auto}
 .ok-cinematic-command{display:flex;align-items:center;gap:5px;min-width:0;pointer-events:auto}
 .ok-cinematic-controls button{min-width:44px;min-height:44px;padding:0 10px;border:1px solid #b9a987;border-radius:20px;color:inherit;background:rgba(35,43,39,.85);font:inherit;font-size:.85rem;white-space:nowrap;cursor:pointer}
 .ok-cinematic-controls input{flex:1 1 auto;width:0;min-width:64px;min-height:44px;touch-action:pan-x;accent-color:#e8c480;direction:ltr}
 .ok-cinematic-time{font-size:.72rem;font-variant-numeric:tabular-nums;white-space:nowrap;direction:ltr}
 .ok-cinematic-controls :focus-visible{outline:2px solid #ffcf82;outline-offset:3px}
 @media(max-width:360px){.ok-cinematic-time{display:none}.ok-cinematic-command{gap:2px}.ok-cinematic-controls button{padding-inline:7px}}
 @media(prefers-reduced-motion:reduce){.ok-cinematic-controls *{transition:none!important;animation:none!important}}
 `}
function snapshotCamera(w){
 return {orbitAngle:w.orbitAngle,orbitElevation:w.orbitElevation,targetOrbitAngle:w.targetOrbitAngle,targetOrbitElevation:w.targetOrbitElevation,zoom:w.zoom,targetZoom:w.targetZoom,frameScale:w.frameScale,cameraTarget:arr(w.cameraTarget),desiredCameraTarget:arr(w.desiredCameraTarget),cameraPosition:arr(w.camera.position),cameraZoom:w.camera.zoom,cameraView:w.camera.view?{...w.camera.view}:null};
}
function restoreCamera(w,s){
 for(const k of ['orbitAngle','orbitElevation','targetOrbitAngle','targetOrbitElevation','zoom','targetZoom','frameScale']){if(s[k]!==undefined)w[k]=s[k];else delete w[k]}
 set(w.cameraTarget,s.cameraTarget);set(w.desiredCameraTarget,s.desiredCameraTarget);set(w.camera.position,s.cameraPosition);w.camera.zoom=s.cameraZoom;
 if(s.cameraView?.enabled&&typeof w.camera.setViewOffset==='function'){
  const v=s.cameraView;w.camera.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height)
 }else w.camera.clearViewOffset?.();
 w.updateCameraFrustum?.();w.camera.lookAt(w.cameraTarget);w.camera.updateProjectionMatrix?.();
}
function fpsStamp(sec){sec=Math.max(0,Math.floor(sec||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
export function createCinematicMode(world,{doc=globalThis.document,win=globalThis.window,onExit=()=>{},onTogglePause=()=>{},onSeek=()=>{},getState=null}={}){
 if(!world?.camera?.isOrthographicCamera||!world.renderer?.domElement||!doc?.body||!win)throw Error('Cinematic mode requires native orthographic stage and DOM');
 let active=false, disposed=false, saved=null, stage=null, goal=null,current=null, lastTime=0,transitionStart=0,actualFitZoom=null;
 let root=null,style=null,controls=null,state={caption:'',paused:true,time:0,duration:0,locale:'en',status:''},scrubbing=false;
 let previousFocus=null,domSnapshots=[],visibilitySnapshots=[],listeners=[],canvasSnapshot=null;
 const reduced=()=>!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function listen(target,type,f,opt){target?.addEventListener(type,f,opt);listeners.push(()=>target?.removeEventListener(type,f,opt))}
 function rememberDOM(){
  const list=new Set(HIDE.flatMap(sel=>Array.from(doc.querySelectorAll(sel))));
  for(const node of list){
   domSnapshots.push({node,aria:node.getAttribute('aria-hidden'),inert:node.hasAttribute('inert')});
   node.setAttribute('aria-hidden','true');node.setAttribute('inert','');
  }
  canvasSnapshot={node:world.renderer.domElement,aria:world.renderer.domElement.getAttribute('aria-hidden'),tab:world.renderer.domElement.getAttribute('tabindex')};
  canvasSnapshot.node.setAttribute('aria-hidden','true');canvasSnapshot.node.setAttribute('tabindex','-1')
 }
 function hide3D(keep3D){
  const keep=new Set([world.lowPolyStage?.group,world.charactersGroup,...(keep3D||[])]);
  for(const node of world.stageGroup?.children||[]){
   if(keep.has(node))continue;
   visibilitySnapshots.push({node,visible:node.visible});node.visible=false;
  }
 }
 function renderControlState(patch={}){
  state={...state,...patch};const lang=STR[state.locale]?state.locale:'en',t=STR[lang];
  if(!controls)return;
  root.lang=lang;root.dir=lang==='he'?'rtl':'ltr';root.setAttribute('aria-label',t.label);
  const {caption,pause,exit,seek,time}=controls;
  const currentText=String(state.caption||state.status||'');
  if(caption.textContent!==currentText)caption.textContent=currentText;
  pause.textContent=state.paused?t.play:t.pause;pause.setAttribute('aria-label',pause.textContent);pause.setAttribute('aria-pressed',String(!state.paused));
  exit.textContent=t.exit;exit.setAttribute('aria-label',t.exit);
  const duration=finite(state.duration)?Math.max(0,state.duration):0,clock=clamp(finite(state.time)?state.time:0,0,duration);
  seek.setAttribute('aria-label',t.seek);seek.max=String(Math.max(.01,duration));seek.disabled=duration<=0;
  if(!scrubbing)seek.value=String(clock);
  time.textContent=fpsStamp(scrubbing?Number(seek.value):clock)+' / '+fpsStamp(duration);
  seek.setAttribute('aria-valuetext',time.textContent);
 }
 function mountControls(){
  style=doc.createElement('style');style.textContent=styleText();doc.head.appendChild(style);
  root=doc.createElement('section');root.className='ok-cinematic-controls';root.setAttribute('role','region');
  const shell=doc.createElement('div');shell.className='ok-cinematic-shell';
  const caption=doc.createElement('p');caption.className='ok-cinematic-caption';caption.setAttribute('role','status');caption.setAttribute('aria-live','polite');
  const cmd=doc.createElement('div');cmd.className='ok-cinematic-command';
  const pause=doc.createElement('button');pause.type='button';
  const exit=doc.createElement('button');exit.type='button';
  const seek=doc.createElement('input');seek.type='range';seek.min='0';seek.max='1';seek.step='.05';
  const time=doc.createElement('span');time.className='ok-cinematic-time';
  cmd.append(pause,seek,time,exit);shell.append(caption,cmd);root.append(shell);doc.body.append(root);
  controls={caption,pause,exit,seek,time};
  listen(pause,'click',()=>safeInvoke(onTogglePause));
  listen(exit,'click',()=>exitMode('control'));
  listen(seek,'pointerdown',()=>{scrubbing=true});
  listen(seek,'input',()=>{const value=Number(seek.value);renderControlState({time:value});safeInvoke(onSeek,value)});
  listen(seek,'change',()=>{scrubbing=false;safeInvoke(onSeek,Number(seek.value))});
  listen(seek,'pointercancel',()=>{scrubbing=false});listen(win,'pointerup',()=>{scrubbing=false});
  listen(doc,'keydown',e=>{if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();exitMode('escape');return}
   if(!root.contains?.(e.target)&&(/^[1-7]$/.test(e.key)||['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))){e.preventDefault();e.stopPropagation()}},true);
  // Native world shortcuts are window-level bubble listeners. Keep transport keystrokes local
  // while allowing the range's own keyboard default and normal Tab navigation.
  listen(root,'keydown',e=>{if(active)e.stopPropagation()});
  // Native pointer events on the renderer can rotate/jump existing tiers; capture only while active.
  for(const event of ['pointerdown','pointermove','pointerup','wheel','dblclick','click','contextmenu','touchstart','touchmove']){
   listen(world.renderer.domElement,event,e=>{if(active){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false})
  }
  renderControlState();
 }
 function safeInvoke(fn,...args){try{let result=fn(...args);if(result?.catch)result.catch(()=>exitMode('callback-error'))}catch{exitMode('callback-error')}}
 function setShot(shot=SHOTS.stage,{immediate=false}={}){
  const next=normalizeShot(shot);if(!immediate&&goal&&JSON.stringify(goal)===JSON.stringify(next))return;goal=next;
  if(!current||immediate||reduced()){current={...next,bounds:next.bounds,target:[...next.target]};actualFitZoom=null;}transitionStart=performanceNow();
 }
 function performanceNow(){return win.performance?.now?.()??Date.now()}
 function visibleSafe(){
  const c=world.renderer.domElement.getBoundingClientRect(),dock=root.getBoundingClientRect();
  const width=c.width,height=c.height;
  if(width<1||height<1)return null;
  const css=win.getComputedStyle?.(root),inset=key=>Math.max(0,parseFloat(css?.getPropertyValue?.('--ok-cine-safe-'+key))||0);
  const topInset=Math.max(12,inset('t')+8),side=Math.min(28,width*.035),left=Math.max(side,inset('l')+8),right=Math.max(side,inset('r')+8);
  const foot=Math.max(12,c.bottom-dock.top+8);
  const safeWidth=width-left-right,safeHeight=height-topInset-foot;
  if(safeWidth<80||safeHeight<64)throw Error('Cinematic visible area too small');
  return {width,height,safe:{left,top:topInset,width:safeWidth,height:safeHeight}};
 }
 function tick(){
  if(!active)return false;
  if(!contextMatches(stage,context(world))){exitMode('navigation');return false}
  try{
   const nextState=getState?.();if(nextState)renderControlState(nextState);
   const frame=visibleSafe();if(!frame)return true;
   const now=performanceNow(),dt=clamp((now-lastTime)/1000,0,.08);lastTime=now;
   const ease=reduced()?1:1-Math.exp(-dt*8);
   const prevBounds=current.bounds;
   // During transition retain union so nothing on either shot is clipped by an instantaneous crop.
   const blend=(old,v)=>old+(v-old)*ease;
   const turn=Math.atan2(Math.sin(goal.azimuth-current.azimuth),Math.cos(goal.azimuth-current.azimuth));
   current.target=current.target.map((v,i)=>blend(v,goal.target[i]));
   current.azimuth+=turn*ease;current.elevation=blend(current.elevation,goal.elevation);
   current.padding=blend(current.padding,goal.padding);current.maxZoom=goal.maxZoom;
   if(now-transitionStart>750||reduced())current.bounds=goal.bounds;else current.bounds=union(prevBounds,goal.bounds);
   const nativeWidth=Math.max(1,Math.round(frame.width)),nativeHeight=Math.max(1,Math.round(frame.height));
   // Native resize observer already owns actual drawing buffer; only request resize if dimension changed.
   if(world.viewfinder&&(world.viewfinder.width!==nativeWidth||world.viewfinder.height!==nativeHeight))world.resizeViewfinder?.(nativeWidth,nativeHeight,nativeWidth/nativeHeight);
   const {camera}=world;
   world.updateCameraFrustum?.();
   const fit=fitShot(current,{...frame,camera});
   world.orbitAngle=world.targetOrbitAngle=Math.PI/2-current.azimuth;world.orbitElevation=world.targetOrbitElevation=current.elevation;
   set(world.cameraTarget,current.target);set(world.desiredCameraTarget,current.target);
   const r=28,[x,y,z]=current.target,t=current.azimuth,p=current.elevation;
   camera.position.set(x+Math.sin(t)*Math.cos(p)*r,y+Math.sin(p)*r,z+Math.cos(t)*Math.cos(p)*r);
   actualFitZoom=actualFitZoom===null||reduced()||fit.zoom<actualFitZoom?fit.zoom:blend(actualFitZoom,fit.zoom);
   world.zoom=world.targetZoom=actualFitZoom;world.frameScale=1;camera.zoom=actualFitZoom;
   camera.lookAt(world.cameraTarget);
   camera.setViewOffset(nativeWidth,nativeHeight,fit.offsetX,fit.offsetY,nativeWidth,nativeHeight);
   world.updateCameraFrustum?.();camera.updateProjectionMatrix?.();
   return true;
  }catch{exitMode('camera-error');return false}
 }
 function enter({shot=SHOTS.stage,bounds=null,locale='en',caption='',paused=true,duration=0,time=0,status='',keep3D=[]}={}){
  if(disposed)throw Error('Disposed cinematic mode');
  if(active)throw Error('Cinematic mode already active');
  if(world.viewMode!=='stage'||world.flightActive)return false;
  stage=context(world);if(!stage.terrain||!stage.group)return false;
  const q=normalizeShot(bounds?{...shot,bounds}:shot);if(doc.body.hasAttribute('data-ok-cinematic'))return false;
  previousFocus=doc.activeElement;saved=snapshotCamera(world);state={caption,paused,time,duration,locale,status};current=goal=null;
  active=true;lastTime=performanceNow();transitionStart=lastTime;
  try{
   // Do not replace the native hidden/collapsed state. Only temporary scoped visibility.
   rememberDOM();hide3D(keep3D);doc.body.setAttribute('data-ok-cinematic','1');
   mountControls();setShot(q,{immediate:true});controls.exit.focus({preventScroll:true});
   if(!tick())return false;return true;
  }catch{exitMode('entry-error');return false}
 }
 function exitMode(reason='programmatic',{notify=true}={}){
  if(!active)return false;
  active=false;const same=contextMatches(stage,context(world));
  // Every cleanup independently attempted; an optional listener error cannot strand a panel.
  const tryIt=fn=>{try{fn()}catch{}};
  for(const fn of listeners.splice(0))tryIt(fn);
  for(const a of domSnapshots.splice(0))tryIt(()=>{if(a.aria===null)a.node.removeAttribute('aria-hidden');else a.node.setAttribute('aria-hidden',a.aria);if(!a.inert)a.node.removeAttribute('inert')});
  if(canvasSnapshot)tryIt(()=>{for(const [attr,val] of [['aria-hidden',canvasSnapshot.aria],['tabindex',canvasSnapshot.tab]]){if(val===null)canvasSnapshot.node.removeAttribute(attr);else canvasSnapshot.node.setAttribute(attr,val)}});
  for(const a of visibilitySnapshots.splice(0))tryIt(()=>{a.node.visible=a.visible});
  tryIt(()=>doc.body.removeAttribute('data-ok-cinematic'));tryIt(()=>root?.remove());tryIt(()=>style?.remove());
  if(saved&&same)tryIt(()=>restoreCamera(world,saved));
  // On actual navigation don't restore stale camera destination into different stage; remeasure current view instead.
  tryIt(()=>win.dispatchEvent(new win.Event('resize')));
  if(previousFocus?.isConnected&&previousFocus?.focus&&same)tryIt(()=>previousFocus.focus({preventScroll:true}));
  saved=stage=current=goal=root=style=controls=previousFocus=canvasSnapshot=null;actualFitZoom=null;scrubbing=false;
  if(notify)tryIt(()=>onExit(reason));
  return true;
 }
 return {enter,setShot,tick,setState:renderControlState,exit:exitMode,dispose(){if(disposed)return;exitMode('disposed',{notify:false});disposed=true},isActive:()=>active};
}
