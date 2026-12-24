// Untimed private Bereshit A4 rehearsal. Existing application owns entry, native
// navigation, go() measurement, shared camera and render loop. No synthetic click.
import {loadNativeAssets} from './native-assets.mjs';
import {createNativePerformanceController} from './reference/performance-qa/native-performance-controller.mjs';
const usingSettlement=()=>new URL(location.href).searchParams.get('settlement')==='1';
const usingBoundary=()=>new URL(location.href).searchParams.get('boundary')==='1';
const captions={en:['Outside Gan Eden','The Tree of Life','The guarded way','The turning flame'],es:['Fuera de Gan Edén','El árbol de la vida','El camino custodiado','La llama que gira'],he:['מחוץ לגן עדן','עץ החיים','הדרך השמורה','להט החרב המתהפכת']};
const words={
 en:['Previous','Next','Exit','Manual rehearsal'],
 es:['Anterior','Siguiente','Salir','Ensayo manual'],
 he:['הקודם','הבא','יציאה','חזרה ידנית']
};
function manualBar(step,exit){
 const doc=document, lang=(doc.documentElement.lang||'en').split('-')[0], w=words[lang]||words.en;
 const bar=doc.createElement('div'), label=doc.createElement('span');bar.dataset.a4Controls='';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label',w[3]);
 bar.style.cssText='position:fixed;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:4px;z-index:5000;box-sizing:border-box;max-width:calc(100vw - 16px);white-space:nowrap;border-radius:22px;background:#122820ed;color:#fff8dc;border:1px solid #eee1a855;padding:1px 5px;font:500 14px/1 system-ui,sans-serif;pointer-events:auto;';
 label.style.cssText='min-width:3.3ch;text-align:center;font-size:12px;font-variant-numeric:tabular-nums;';label.setAttribute('aria-live','polite');label.setAttribute('aria-atomic','true');
 const button=(s,f)=>{const b=doc.createElement('button');b.type='button';b.textContent=s;b.style.cssText='font:inherit;min-height:44px;min-width:44px;cursor:pointer;background:none;border:0;color:inherit;padding:0 8px;';b.addEventListener('click',f);return b};
 const prev=button(w[0],()=>step(-1)),next=button(w[1],()=>step(1)),end=button(w[2],exit);prev.disabled=next.disabled=true;
 bar.append(prev,label,next,end);
 const caption=(usingBoundary()||usingSettlement())?doc.createElement('div'):null;
 if(caption){bar.prepend(caption);bar.style.display='grid';bar.style.gridTemplateColumns='auto auto auto auto';bar.style.rowGap='0';caption.style.cssText='grid-column:1/-1;text-align:center;font-size:12px;height:20px;line-height:20px;font-family:inherit';caption.setAttribute('aria-live','polite');caption.setAttribute('dir','auto')}
 if(usingSettlement()&&caption){
  bar.style.width='min(36rem, calc(100vw - 20px))';bar.style.whiteSpace='normal';bar.style.justifyItems='center';bar.style.borderRadius='15px';
  caption.style.cssText='grid-column:1/-1;width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;white-space:normal;overflow-wrap:anywhere;font:inherit;font-size:13px;line-height:1.28;height:4.9em;overflow-y:auto;padding:3px 8px;';
 }
 const stop=e=>e.stopPropagation();
 for(const ev of ['pointerdown','pointerup','pointermove','click','dblclick','wheel','touchstart','touchend'])bar.addEventListener(ev,stop);
 const keys=e=>{ if(e.key==='Escape'){e.preventDefault();exit()} };
 doc.addEventListener('keydown',keys,true);doc.body.append(bar);
 return {update(i,n,anchor,shot){if(caption){caption.textContent=shot?.display?.[lang]||shot?.display?.en||(usingBoundary()&&(captions[lang]||captions.en)[i])||String(anchor||'').replace(/^Genesis/,lang==='he'?'בראשית':lang==='es'?'Génesis':'Genesis');}label.textContent=(i+1)+'/'+n;label.setAttribute('aria-label',w[3]+' '+(i+1)+'/'+n+(anchor?': '+anchor:''));prev.disabled=i===0;next.disabled=i===n-1;prev.style.opacity=prev.disabled?'.4':'1';next.style.opacity=next.disabled?'.4':'1';},
  focus(){end.focus({preventScroll:true})},remove(){doc.removeEventListener('keydown',keys,true);bar.remove()}};
}
function getOwnership(w,host){
 const propsRoot=host.propsRoot();
 if(!host.canStart()||w.viewMode!=='stage'||w.currentParsha?.id!==1||w.currentAliyahIndex!==3||
  !w.camera||!w.stageGroup||!propsRoot||w.lowPolyStage?.propsRoot!==propsRoot||propsRoot.parent!==w.lowPolyStage?.group)return null;
 return {camera:w.camera,stage:w.stageGroup,group:w.lowPolyStage.group,propsRoot};
}
const matches=(a,b)=>!!a&&!!b&&['camera','stage','group','propsRoot'].every(k=>a[k]===b[k]);
function nextFrame(signal){return new Promise((res,rej)=>{
 if(signal.aborted)return rej(new DOMException('Rehearsal canceled','AbortError'));
 const abort=()=>{cancelAnimationFrame(id);rej(new DOMException('Rehearsal canceled','AbortError'))},
  id=requestAnimationFrame(()=>{signal.removeEventListener('abort',abort);res()});
 signal.addEventListener('abort',abort,{once:true});
})}
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.002;
function settled(w){return !w.flightActive&&!w.adamLeap?.active&&!w.isPointerDown&&near(w.zoom,w.targetZoom)&&near(w.orbitAngle,w.targetOrbitAngle)&&near(w.orbitElevation,w.targetOrbitElevation)&&w.cameraTarget?.distanceTo(w.desiredCameraTarget)<.002;}
export function mountNativeRehearsal(T,world,host){
 for(const k of ['propsRoot','canStart','enterPresentation','readLayout'])if(typeof host?.[k]!=='function')throw new Error('Missing native host method '+k);
 let session=null,dead=false;
 const status=m=>host.onStatus?.(m);
 function end(reason,expected=session){
  const s=expected;if(!s||s!==session)return;
  // Clear the token *first* so rAF, network resolution and host re-entry cannot resurrect it.
  session=null;s.abort.abort();clearTimeout(s.timer);
  try{s.controller?.beforeNativeChange()}finally{
   try{s.bar?.remove()}finally{
    try{s.restore?.()}finally{s.pack?.dispose();if(reason)status(reason)}
   }
  }
 }
 function move(dir){
  const s=session,c=s?.controller;if(!c||c.closed)return;
  const i=c.currentIndex+dir;if(i<0||i>=c.plan.shots.length)return;
  try{
   if(!c.setManualShot(i)){end('Rehearsal closed: native stage changed',s);return}
   s.bar.update(i,c.plan.shots.length,c.plan.shots[i].shot.ref,c.plan.shots[i].shot);
  }catch(e){end('Manual rehearsal closed: '+e.message,s)}
 }
 async function open(){
  if(dead||session)return false;
  const own=getOwnership(world,host);if(!own){status('Manual rehearsal is only available on Bereshit, fourth aliyah, with Insights closed.');return false}
  const s={abort:new AbortController(),pack:null,restore:null,bar:null,controller:null,timer:null};session=s;
  const live=()=>session===s&&!s.abort.signal.aborted;
  s.timer=setTimeout(()=>end('Manual rehearsal held: native media or layout did not become ready.',s),18000);
  try{
   const settlement=usingSettlement()?await import('./settlement/suffix.mjs'):null;
   if(!live())return false;
   const pack=await loadNativeAssets(T,s.abort.signal,usingBoundary(),usingSettlement());
   if(!live()){pack.dispose();return false}
   s.pack=pack;
   if(!matches(own,getOwnership(world,host)))throw Error('Native stage changed while loading');
   // Manual bar must exist before go() takes its measurement. No controller owns the world yet.
   const entryFocus=document.activeElement;
   s.bar=manualBar(move,()=>{end('Rehearsal closed.',s);if(entryFocus?.isConnected&&typeof entryFocus.focus==='function')entryFocus.focus({preventScroll:true})});
   const restore=host.enterPresentation();if(typeof restore!=='function')throw Error('Native presentation was not entered');
   if(!live()){restore();return false}
   s.restore=restore;
   let last='',stable=0,ready=false;
   for(let i=0;i<240;i++){
    await nextFrame(s.abort.signal);if(!live())return false;
    if(!matches(own,getOwnership(world,host)))throw Error('Native stage changed before mount');
    const l=host.readLayout();
    if(!l||!l.scope?.layoutStable||!l.pointerIdle||!settled(world)){last='';stable=0;continue}
    const key=JSON.stringify([l.viewport,l.safe,l.scope,l.pointerIdle]);
    stable=key===last?stable+1:1;last=key;
    if(stable>=2){ready=true;break}
   }
   if(!ready)throw Error('Native layout or camera did not settle');
   s.controller=createNativePerformanceController(T,world,s.pack.manifest,s.pack.textures,own.propsRoot,()=>host.readLayout(),usingBoundary(),settlement);
   clearTimeout(s.timer);s.bar.update(0,s.controller.plan.shots.length,s.controller.plan.shots[0].shot.ref,s.controller.plan.shots[0].shot);
   s.bar.focus();if(!live())return false;status('Manual pose rehearsal. No narration or automatic timing.');return live();
  }catch(e){if(live())end('Manual rehearsal held: '+e.message,s);return false}
 }
 return {open,beforeNativeChange(reason='Native stage changed'){end(typeof reason==='string'?reason:'Native stage changed')},
  frame(){const s=session,c=s?.controller;if(!c)return false;try{if(!c.frame()){end('Manual rehearsal closed: native framing changed.',s);return false}return true}catch(e){end('Manual rehearsal closed: '+e.message,s);return false}},
  destroy(){dead=true;end('')},get active(){return !!session?.controller&&!session.controller.closed},get pending(){return !!session&&!session.controller}};
}
