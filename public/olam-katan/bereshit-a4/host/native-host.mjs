// Private staging ONLY. Use the original world's own Three implementations; no extra scene/renderer.
import { _ as Group, P as Matrix4, M as Vector3, Ua as Raycaster, wa as PlaneGeometry,
         qa as CircleGeometry, W as Mesh, T as MeshBasicMaterial, o as DoubleSide,
         K as Texture, F as SRGBColorSpace } from '../../runtime/part-6WPW2R7B.js';
import {mountNativeRehearsal} from '../adapter/native-preview.mjs';
export const nativeConstructors={Group, Matrix4, Vector3, Raycaster, PlaneGeometry, CircleGeometry,
   Mesh, MeshBasicMaterial, DoubleSide, Texture, SRGBColorSpace};
const words={en:'Rehearse aliyah',es:'Ensayar la aliyá',he:'חזרה על העלייה'};
export function installBereshitHost(world){
 if(!world.bereshitHost||world.bereshitRehearsal||new URL(location.href).searchParams.get('nativeRehearsal')!=='1')return;
 const {refit,layout}=world.bereshitHost, doc=document,body=doc.body;
 const panel=doc.getElementById('inspector-panel'),buttons=[], disposers=[];
 const phone=matchMedia('(max-width: 900px), (max-width: 980px) and (max-height: 520px)');
 const canvas=world.renderer.domElement,root=world.container, safe=doc.querySelector('.viewfinder-safe-measure');
 const hosts=['.stage-caption','.phone-route-actions'].map(sel=>doc.querySelector(sel));
 if(!panel||!safe||!hosts.every(Boolean)||!canvas||!root)return;
 const insightsOpen=()=>phone.matches?body.classList.contains('phone-insights-open'):!panel.classList.contains('collapsed');
 const current=()=>world.viewMode==='stage'&&world.currentParsha?.id===1&&world.currentAliyahIndex===3;
 const canStart=()=>current()&&doc.body.dataset.scene==='stage'&&!insightsOpen()&&!doc.hidden&&!doc.querySelector('dialog[open]')&&
   !body.hasAttribute('data-vayeshev-show')&&!world.flightActive&&!world.adamLeap?.active&&!world.isPointerDown&&
   root.isConnected&&canvas.isConnected&&root.contains(canvas)&&!!world.bereshitHost;
 let presenting=false,entryFocus=null,lastUI='';
 const style=doc.createElement('style');
 style.textContent=`body[data-a4-presentation] > :not(#canvas-root):not(.viewfinder-safe-measure):not([data-a4-controls]),
 body[data-a4-presentation] > :not(#canvas-root):not(.viewfinder-safe-measure):not([data-a4-controls]) *{visibility:hidden!important;pointer-events:none!important}
 body[data-a4-presentation] .viewfinder-safe-measure{position:fixed!important;grid-area:auto!important;inset:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 0 max(8px,env(safe-area-inset-left))!important;margin:0!important;width:auto!important;height:auto!important;pointer-events:none!important}
 body [data-a4-launch][hidden]{display:none!important}`;
 doc.head.append(style);
 function on(target,ev,fn,opt){target.addEventListener(ev,fn,opt);disposers.push(()=>target.removeEventListener(ev,fn,opt))}
 function readLayout(){
  if(!presenting||!canStart())return null;
  const bar=doc.querySelector('[data-a4-controls]'),b=bar?.getBoundingClientRect(),r=root.getBoundingClientRect();
  if(!b||b.height<=0||b.width<=0||Math.abs(r.left)>.5||Math.abs(r.top)>.5||!body.hasAttribute('data-a4-presentation'))return null;
  const l=layout(), raw=safe.getBoundingClientRect(),eq=(x,y)=>Math.abs(x-y)<.01;
  if(!l||!eq(l.viewport.width,root.clientWidth)||!eq(l.viewport.height,root.clientHeight)||
     !eq(l.safe.left,raw.left)||!eq(l.safe.top,raw.top)||!eq(l.safe.width,raw.width)||
     !eq(l.safe.top+l.safe.height,Math.min(raw.bottom,root.clientHeight,b.top-6)))return null;
  return {...l,scope:{mode:'performance',viewMode:world.viewMode,parshaId:world.currentParsha.id,aliyahIndex:world.currentAliyahIndex,
    insightsOpen:insightsOpen(),controlsHidden:true,layoutStable:true},pointerIdle:!world.isPointerDown};
 }
 function enterPresentation(){
  if(!canStart()||presenting)return null;
  const muted=[];
  presenting=true;
  const restore=()=>{
   if(!presenting)return;
   presenting=false;body.removeAttribute('data-a4-presentation');
   for(const el of muted)el.inert=false;
   refit(true);
   // Restoring study CSS can change frameScale; finish its lens immediately, before a gesture/navigation.
   world.camera.zoom=world.zoom*(world.frameScale||1);world.updateCameraFrustum();world.camera.updateMatrixWorld(true);
   if(entryFocus?.isConnected&&!entryFocus.hidden)entryFocus.focus({preventScroll:true});entryFocus=null;
  };
  try{
   body.setAttribute('data-a4-presentation','');
   for(const el of body.children)if(el!==root&&el!==safe&&!el.hasAttribute('data-a4-controls')&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)&&!el.inert){el.inert=true;muted.push(el)}
   refit(true);return restore;
  }catch(err){restore();throw err}
 }
 const rehearsal=mountNativeRehearsal(nativeConstructors,world,{canStart,enterPresentation,readLayout,propsRoot:()=>world.lowPolyStage?.propsRoot,onStatus:message=>{
   // No extra panel or pop-up. Errors stay at the exact entry point.
   if(message.startsWith('Manual rehearsal held:')){for(const b of buttons){b.textContent=message;b.title=message}}
 }});
 world.bereshitRehearsal=rehearsal;
 world.openBereshitRehearsal=()=>{if(!canStart())return Promise.resolve(false);clearTimeout(world._clickTimer);world._clickTimer=null;return rehearsal.open()};
 for(const host of hosts){const b=doc.createElement('button');b.type='button';b.className='play-btn';b.hidden=true;b.setAttribute('data-a4-launch','');
  b.onclick=()=>{entryFocus=b;void world.openBereshitRehearsal()};host.append(b);buttons.push(b)}
 world.bereshitHost.refresh=()=>{
  const lang=(doc.documentElement.lang||'en').split('-')[0],enabled=current()&&!insightsOpen(), key=String(enabled)+':'+lang;
  if(key===lastUI)return;lastUI=key;for(const b of buttons){b.hidden=!enabled;b.textContent=words[lang]||words.en;b.title=b.textContent}
 };
 const before=e=>{if(!rehearsal.active&&!rehearsal.pending)return;if(e.target?.closest?.('[data-a4-controls]'))return;
   if(e.type==='keydown'&&(e.key==='Tab'||e.key==='Shift'))return;
   rehearsal.beforeNativeChange('Manual rehearsal closed for native '+e.type+'.')};
 for(const ev of ['pointerdown','wheel','dblclick','keydown','click'])on(doc,ev,before,true);
 on(doc,'visibilitychange',()=>{if(doc.hidden)rehearsal.beforeNativeChange('Page hidden')});
 on(window,'resize',()=>rehearsal.beforeNativeChange('Viewfinder changed'),true);
 on(window,'pagehide',()=>{rehearsal.beforeNativeChange('Page hidden')});
 world.bereshitHost.destroy=()=>{
   rehearsal.destroy();for(const f of disposers)f();for(const b of buttons)b.remove();style.remove();
   delete world.bereshitRehearsal;delete world.openBereshitRehearsal;delete world.bereshitHost;
 };
 world.bereshitHost.refresh();
}
