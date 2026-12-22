// Replacement optional Vayeshev native host. Retains the current world hook / Three bundle.
// No autoplay, route/navigation change, replacement canvas, or mutation until media is ready and user plays.
import {_ as Group,wa as PlaneGeometry,T as MeshBasicMaterial,W as Mesh,Ka as TextureLoader,o as DoubleSide,F as SRGBColorSpace,z as LinearMipmapLinearFilter,x as LinearFilter} from './part-6WPW2R7B.js';
import {createNativeFilm} from './cinematic-native-renderer.js';
import {createCinematicMode} from './cinematic-mode.js';
const THREE={Group,PlaneGeometry,MeshBasicMaterial,Mesh,TextureLoader,DoubleSide,SRGBColorSpace,LinearFilter,MagFilter:LinearFilter,LinearMipmapLinearFilter};
const BASE=new URL('../assets/animation/vayeshev-cinematic/',import.meta.url);
const LOCALES=['en','es','he'];
const BEATS=['settle','report','coat','rift','sheaves','response','stars','remember'];
const TEXT={
 en:{play:'Play aliyah',loading:'Preparing aliyah…',retry:'Retry loading aliyah',failure:'Media could not start. Your original stage is unchanged.',scope:'Vayeshev · Genesis 37:1–11'},
 es:{play:'Ver la aliyá',loading:'Preparando la aliyá…',retry:'Volver a cargar la aliyá',failure:'No se pudo iniciar el contenido. La escena original permanece intacta.',scope:'Vayeshev · Bereshit 37:1–11'},
 he:{play:'ניגון העלייה',loading:'מכין את העלייה…',retry:'טעינה מחדש של העלייה',failure:'לא ניתן להפעיל את התוכן. הסצנה המקורית נשארה ללא שינוי.',scope:'וישב · בראשית לז:א–יא'}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const validLocale=x=>LOCALES.includes(x)?x:'en';
const isStage=w=>w?.viewMode==='stage'&&w.currentParsha?.id===9&&w.currentAliyahIndex===0&&!!w.stageGroup&&!!w.lowPolyStage;
const same=(w,s)=>isStage(w)&&w.stageGroup===s.group&&w.lowPolyStage===s.terrain;
function validateManifest(m){
 if(m?.schemaVersion!==2||m?.sceneId!=='vayeshev-a1-full'||m?.native?.parshaId!==9||m.native.aliyah!==1||m.native.aliyahIndex!==0||!m.actors||!m.props)throw Error('Unexpected cinematic manifest scope');
 for(const lang of LOCALES){
  const a=m?.audio?.[lang];
  if(!a||!Number.isFinite(a.duration)||a.duration<=0||typeof a.file!=='string'||!Array.isArray(a.beats)||a.beats.length!==BEATS.length)throw Error('Invalid narration manifest '+lang);
  if(!/^tracks\/[a-z0-9_-]+\.mp3$/i.test(a.file))throw Error('Invalid narration file path');
  let previous=-1,visualEnd=0;
  for(let i=0;i<a.beats.length;i++){const b=a.beats[i];if(b.id!==BEATS[i]||typeof b.caption!=='string'||![b.start,b.end,b.visualStart,b.visualEnd].every(Number.isFinite)||b.start<0||b.end<=b.start||b.end>a.duration+.002||Math.abs(b.visualStart-visualEnd)>.002||b.visualStart>b.start+.002||b.visualEnd<b.end-.002||b.visualEnd>a.duration+.002||b.start<previous-.001)throw Error('Invalid film beat '+lang+' '+b.id);previous=b.end;visualEnd=b.visualEnd;}
  if(Math.abs(visualEnd-a.duration)>.002)throw Error('Incomplete visual clock '+lang)
 }
 return m;
}
export function createNativeSpriteHost({doc=globalThis.document,win=globalThis.window,fetcher=globalThis.fetch,AudioCtor=globalThis.Audio,createFilm=createNativeFilm,createMode=createCinematicMode,three=THREE,assetBase=BASE,disabled=null}={}){
 // Allow old full-page rollback query, including links that pin native entry/tier/reader.
 if(disabled===null){try{disabled=new URL(win?.location?.href||globalThis.location?.href).searchParams.get('sprites')==='0'}catch{disabled=false}}
 const base=new URL(assetBase,BASE),controllers=new WeakMap();
 const locale=()=>validLocale(doc?.documentElement?.lang);
 const reduce=()=>!!win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const log=(...args)=>console.warn('[Olam Katan] optional cinematic aliyah',...args);
 function launcher(c){
  if(c.launcher)return;
  const root=doc.createElement('section');root.className='ok-vayeshev-aliyah-launcher';
  const button=doc.createElement('button');button.type='button';button.className='ok-vayeshev-aliyah-play';
  const scope=doc.createElement('small');scope.className='ok-vayeshev-aliyah-scope';
  const message=doc.createElement('span');message.className='ok-vayeshev-aliyah-status';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
  const style=doc.createElement('style');style.textContent=`
   .ok-vayeshev-aliyah-launcher{display:flex;align-items:center;flex-wrap:wrap;gap:5px 8px;padding:4px 0;min-width:0}
   .ok-vayeshev-aliyah-launcher[hidden],.ok-vayeshev-aliyah-status[hidden]{display:none!important}
   .ok-vayeshev-aliyah-play{appearance:none;min-height:44px;min-width:92px;cursor:pointer;padding:7px 14px;border-radius:20px;border:1px solid #c4a875;background:linear-gradient(135deg,#574b3c,#342d24);color:#fff4d6;font:inherit;font-size:.84rem}
   .ok-vayeshev-aliyah-play:disabled{opacity:.72;cursor:progress}
   .ok-vayeshev-aliyah-play:focus-visible{outline:2px solid #ffcf82;outline-offset:2px}
   .ok-vayeshev-aliyah-scope,.ok-vayeshev-aliyah-status{font-size:.73rem;line-height:1.25;max-width:24em;color:inherit}
   .phone-transport .ok-vayeshev-aliyah-launcher{grid-column:1/-1;justify-content:center;width:100%;box-sizing:border-box}
   @media(max-width:380px){.ok-vayeshev-aliyah-scope{font-size:.68rem}}
  `;
  root.append(button,scope,message,style);button.addEventListener('click',()=>onLauncher(c));
  c.launcher={root,button,scope,message};
 }
 function syncLauncher(c){
  launcher(c);const {root,button,scope,message}=c.launcher;
  const desktop=doc.getElementById('stage-dock'),phone=doc.querySelector('.phone-transport');
  const desktopHidden=!desktop||win.getComputedStyle?.(desktop)?.display==='none';
  const parent=(desktopHidden&&phone)?phone:desktop||phone;
  if(parent&&root.parentNode!==parent)parent.append(root);
  const lang=locale(),l=TEXT[lang],dir=lang==='he'?'rtl':'ltr';if(root.dir!==dir)root.dir=dir;
  const busy=['preparing','starting'].includes(c.phase),hide=c.phase==='active',dis=!!(busy||c.world.flightActive||(!['ready','error'].includes(c.phase)));
  if(root.hidden!==hide)root.hidden=hide;if(button.disabled!==dis)button.disabled=dis;
  const label=busy?l.loading:c.phase==='error'?l.retry:l.play,msg=c.phase==='error'?l.failure:'';
  if(button.textContent!==label)button.textContent=label;if(scope.textContent!==l.scope)scope.textContent=l.scope;
  if(message.hidden!==(c.phase!=='error'))message.hidden=c.phase!=='error';if(message.textContent!==msg)message.textContent=msg;
  if(button.getAttribute?.('aria-busy')!==String(busy))button.setAttribute('aria-busy',String(busy));
 }
 function cleanupAudio(c){
  const a=c.audio;c.audio=null;
  if(!a)return;for(const [name,fn] of c.audioListeners.splice(0))try{a.removeEventListener(name,fn)}catch{}
  try{a.pause()}catch{}try{a.removeAttribute?.('src');a.src='';a.load?.()}catch{}
 }
 function closeFilm(c,{dispose=true}={}){
  // Scene and camera each retain separate native visibility; restore adapter first then film.
  const mode=c.mode;c.mode=null;try{mode?.exit('host-stop',{notify:false})}catch{}try{mode?.dispose()}catch{}
  const film=c.film;if(dispose)c.film=null;
  try{film?.stop()}catch{}if(dispose)try{film?.dispose()}catch{}
 }
 function clearDeadline(c){if(c.deadline!=null){try{(win.clearTimeout||globalThis.clearTimeout)(c.deadline)}catch{}c.deadline=null}}
 function deadline(c,token,ms,message){clearDeadline(c);c.deadline=(win.setTimeout||globalThis.setTimeout)(()=>{if(!c.closed&&c.serial===token)failed(c,new Error(message))},ms);try{c.deadline?.unref?.()}catch{}}
 function abort(c){clearDeadline(c);try{c.abort?.abort()}catch{}c.abort=null}
 function stop(c,{error=null,dispose=true,phase=null}={}){
  c.serial++;abort(c);cleanupAudio(c);closeFilm(c,{dispose});
  c.manifest=dispose?null:c.manifest;c.frame=null;c.error=error;
  c.phase=phase??(error?'error':dispose?'idle':'ready');
  if(!c.closed)syncLauncher(c);
 }
 function destroy(c){
  if(c.closed)return;c.closed=true;stop(c,{dispose:true,phase:'closed'});
  for(const [target,name,fn] of c.hostListeners.splice(0))try{target.removeEventListener(name,fn)}catch{}
  try{c.launcher?.root.remove()}catch{}c.launcher=null;
 }
 function failed(c,err){
  if(c.closed)return;
  stop(c,{error:err||new Error('Cinematic media unavailable'),dispose:true});
  log('returned to native stage',err);
 }
 function state(c){
  const audio=c.audio,track=c.manifest?.audio?.[c.locale];
  return {locale:c.locale,paused:!audio||!!audio.paused||!!audio.ended,time:clamp(Number(audio?.currentTime)||0,0,track?.duration||0),duration:track?.duration||0,caption:c.frame?.caption||'',status:''};
 }
 function makeAudio(c){
  cleanupAudio(c);const a=new AudioCtor();
  a.preload='auto';a.playsInline=true;a.setAttribute?.('playsinline','');
  a.src=new URL(c.manifest.audio[c.locale].file,base).href;
  // Listeners are tied to this exact object; stale network results cannot stop a future scene.
  const onerror=()=>{if(!c.closed&&c.audio===a)failed(c,new Error('Narration audio failed to load/decode'))};
  a.addEventListener?.('error',onerror);c.audioListeners.push(['error',onerror]);c.audio=a;
  try{a.load?.()}catch(e){failed(c,e)}
  return a;
 }
 async function prepare(c){
  if(c.closed||c.phase==='preparing'||c.phase==='starting'||c.phase==='active')return false;
  c.serial++;const token=c.serial;abort(c);cleanupAudio(c);closeFilm(c,{dispose:true});c.manifest=null;
  c.phase='preparing';c.error=null;c.locale=locale();syncLauncher(c);deadline(c,token,45000,'Cinematic media preparation timed out');
  const controller=typeof AbortController!=='undefined'?new AbortController():null;c.abort=controller;
  let localFilm=null;
  try{
   const response=await fetcher(new URL('manifest.json',base),controller?{signal:controller.signal}:{});
   if(!response.ok)throw Error('Cinematic manifest unavailable '+response.status);
   const m=validateManifest(await response.json());
   if(c.closed||c.serial!==token||!same(c.world,c.scope))return false;
   localFilm=createFilm(three,c.world,m,base);
   await localFilm.prepare(); // no world mutation; no audio/play, no scene shown
   if(c.closed||c.serial!==token||!same(c.world,c.scope)){try{localFilm.dispose()}catch{}localFilm=null;return false}
   clearDeadline(c);c.manifest=m;c.film=localFilm;localFilm=null;c.abort=null;
   c.locale=locale();makeAudio(c);
   if(c.serial!==token||c.closed||c.phase==='error')return false;
   c.phase='ready';syncLauncher(c);return true;
  }catch(e){
   if(localFilm)try{localFilm.dispose()}catch{}
   if(!c.closed&&c.serial===token)failed(c,e);
   return false;
  }
 }
 function resume(c){
  if(c.closed||c.phase!=='active'||!c.audio)return;
  const a=c.audio,track=c.manifest.audio[c.locale];
  if(a.ended||a.currentTime>=track.duration-.01){try{a.currentTime=0}catch{}}
  if(!a.paused&&!a.ended){a.pause();c.mode?.setState(state(c));return}
  // This callback executes inside the raw cinematic Play button's synchronous click stack.
  try{const p=a.play();if(p?.catch)p.catch(e=>{if(!c.closed&&c.audio===a)failed(c,e)})}
  catch(e){failed(c,e)}
 }
 function seek(c,seconds){
  if(c.closed||c.phase!=='active'||!c.audio)return;
  const n=clamp(Number(seconds)||0,0,c.manifest.audio[c.locale].duration);
  try{c.audio.currentTime=n}catch(e){failed(c,e);return}
  // Draw current seek frame immediately on next native tick, still driven by the actual media clock.
 }
 function begin(c){
  if(c.closed||c.phase!=='ready'||!c.audio||!c.film||!same(c.world,c.scope)||c.world.flightActive)return;
  // Audio was already constructed during prep. The playback call must be synchronous in this trusted click.
  const a=c.audio,token=++c.serial;c.phase='starting';syncLauncher(c);deadline(c,token,20000,'Narration playback timed out');
  try{a.currentTime=0}catch{}
  let playing;
  try{playing=a.play()}catch(e){failed(c,e);return}
  Promise.resolve(playing).then(()=>{
   if(c.closed||token!==c.serial||!same(c.world,c.scope)||c.audio!==a){if(c.closed||c.audio!==a||!same(c.world,c.scope))try{a.pause()}catch{}return}
   clearDeadline(c);if(doc.hidden){try{a.pause()}catch{}c.phase='ready';syncLauncher(c);return;}
   try{
    c.film.start();
    c.frame=c.film.render(c.locale,clamp(Number(a.currentTime)||0,0,c.manifest.audio[c.locale].duration),reduce());
    if(!c.frame?.shot)throw Error('Missing cinematic camera shot');
    c.phase='active';c.lastBeat=c.frame.beatId;
    c.mode=createMode(c.world,{doc,win,onTogglePause:()=>resume(c),onSeek:t=>seek(c,t),getState:()=>state(c),onExit:reason=>{
     if(c.closed||c.phase!=='active')return;
     // A callback reports a completed adapter cleanup; return terrain and native stage visibly.
     if(reason==='camera-error'||reason==='entry-error'||reason==='callback-error')failed(c,new Error('Cinematic '+reason));
     else if(reason==='navigation'){destroy(c);controllers.delete(c.world)}
     else stop(c,{dispose:true});
    }});
    const entered=c.mode.enter({shot:c.frame.shot,keep3D:[c.film.root],...state(c)});
    if(!entered){if(c.phase==='active')failed(c,new Error('Cinematic viewport unavailable'));return}
    syncLauncher(c);
   }catch(e){failed(c,e)}
  }).catch(e=>{if(!c.closed&&token===c.serial&&c.audio===a)failed(c,e)})
 }
 function onLauncher(c){
  if(c.closed||!same(c.world,c.scope))return;
  if(c.phase==='error'){prepare(c);return} // requires second explicit Play after retry; never deferred autoplay
  if(c.phase==='ready')begin(c);
 }
 function create(world){
  const c={world,scope:{group:world.stageGroup,terrain:world.lowPolyStage},phase:'idle',locale:locale(),serial:0,closed:false,film:null,mode:null,frame:null,manifest:null,audio:null,audioListeners:[],hostListeners:[],launcher:null,abort:null,deadline:null,lastBeat:null,error:null};
  controllers.set(world,c);
  const listen=(target,name,fn)=>{target?.addEventListener?.(name,fn);c.hostListeners.push([target,name,fn])};
  listen(win,'pagehide',()=>{destroy(c);controllers.delete(world)});
  listen(doc,'visibilitychange',()=>{if(!doc.hidden)return;if(c.phase==='active'){try{c.audio?.pause()}catch{}c.mode?.setState(state(c))}else if(c.phase==='starting'){c.serial++;clearDeadline(c);try{c.audio?.pause()}catch{}c.phase='ready';syncLauncher(c)}});
  syncLauncher(c);prepare(c);return c;
 }
 function step(world){
  let c=controllers.get(world);
  if(disabled||!isStage(world)){
   if(c){destroy(c);controllers.delete(world)}return;
  }
  if(c&&!same(world,c.scope)){destroy(c);controllers.delete(world);c=null}
  try{
   if(!c)c=create(world);
   if(c.closed)return;
   // Native launcher remains reachable after responsive desktop↔phone switching. Never duplicate it.
   syncLauncher(c);
   const lang=locale();
   if(lang!==c.locale){
    if(c.phase==='active'||c.phase==='starting'){stop(c,{dispose:true});prepare(c);return}
    if(c.phase==='ready'){c.locale=lang;makeAudio(c);syncLauncher(c)}
    // A preparation already in flight selects freshest locale on completion.
    else if(c.phase==='error')c.locale=lang;
   }
   if(c.phase==='idle'){prepare(c);return}
   if(c.phase!=='active')return;
   const s=state(c);c.frame=c.film.render(c.locale,s.time,reduce());
   if(!c.frame?.shot)throw Error('Film frame has no cinematic shot');
   // Adapter ignores repeated equivalent shots; permit within-beat changes when director returns a different shot.
   c.mode.setShot(c.frame.shot);c.lastBeat=c.frame.beatId;c.mode.setState(state(c));c.mode.tick();
  }catch(e){if(c&&!c.closed)failed(c,e);else log('unavailable',e)}
 }
 return {step,dispose(world){const c=controllers.get(world);if(c){destroy(c);controllers.delete(world)}},inspect(world){const c=controllers.get(world);return c?{phase:c.phase,locale:c.locale,active:c.phase==='active',error:!!c.error}:null}};
}
let defaultHost=null;
export function stepNativeSprites(world,_elapsedSeconds){
 // Existing guarded native hook retains function signature. Narration currentTime is authoritative.
 if(!defaultHost)defaultHost=createNativeSpriteHost();
 defaultHost.step(world);
}
