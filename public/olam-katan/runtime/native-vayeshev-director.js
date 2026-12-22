// Olam Katan: opt-in Genesis 37:5–8 vignette within the existing parsha 9 / aliyah 1 stage.
// No routes, camera ownership, native asset substitution, or world-state edits.
const BEATS=['dream-intro','field','rise','bow','reflection'];
const LANGS=['en','es','he'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const DEFAULT_BASE=new URL('../assets/animation/vayeshev/',import.meta.url);
export const isVayeshevDreamStage=world=>!!(world&&world.viewMode==='stage'&&world.currentParsha?.id===9&&world.currentAliyahIndex===0&&world.stageGroup&&world.lowPolyStage);
function checkManifest(m){
 if(m?.schemaVersion!==1||m.parshaId!==9||m.aliyah!==1)throw Error('Unexpected Vayeshev asset manifest');
 const a=m.props?.dream_sheaf;if(!a||!Array.isArray(a.frames)||!(a.width>0&&a.height>0))throw Error('Missing dream sheaf atlas');
 const frames=Object.fromEntries(a.frames.map(f=>[f.name,f]));
 for(const name of ['upright','lean-15','lean-35','bow-60']){
  const f=frames[name];if(!f||![f.x,f.y,f.w,f.h,f.pivot?.x,f.pivot?.y].every(Number.isFinite)||f.w<=0||f.h<=0||f.x<0||f.y<0||f.x+f.w>a.width||f.y+f.h>a.height||f.pivot.x<0||f.pivot.x>f.w||f.pivot.y<0||f.pivot.y>f.h)throw Error('Bad sheaf frame: '+name);
 }
 for(const lang of LANGS){
  const a=m.audio?.[lang];if(!a||!Number.isFinite(a.duration)||a.duration<=0||a.beats?.length!==BEATS.length||typeof a.file!=='string')throw Error('Missing local narration: '+lang);
  let cursor=0;
  a.beats.forEach((b,i)=>{if(b.id!==BEATS[i]||!Number.isFinite(b.start)||!Number.isFinite(b.end)||b.start<cursor-1e-5||b.end<=b.start||b.end>a.duration+1e-4||typeof b.caption!=='string')throw Error('Invalid narration cue '+lang+' '+i);cursor=b.end});
 }
 return {m,atlas:a,frames};
}
export function getVayeshevCue(audio,elapsed) {
 if(!audio?.beats?.length)return null;
 let index=0;for(let i=1;i<audio.beats.length;i++)if(elapsed>=audio.beats[i].start)index=i;
 const beat=audio.beats[index],progress=clamp((elapsed-beat.start)/(beat.end-beat.start),0,1);
 return {index,beatId:beat.id,caption:beat.caption,progress,elapsed,duration:audio.duration,actorAction:index===0?'gesture':'idle',dream:index>=1&&index<=3};
}
export function mapLocaleTime(from,to,time){
 const c=getVayeshevCue(from,time),old=from.beats[c.index],next=to.beats[c.index];
 if(!c)return 0;
 // Preserve relative progress in the same narration beat, not absolute seconds.
 return next.start+c.progress*(next.end-next.start);
}
// Pure stage composition. Five outer sheaves are an illustrative visual subset; not stated count. The bounded positions avoid existing native terrain.
export function formationAt(cue,count=5,reduced=false){
 const d=cue?.index??0, p=reduced?1:ease(cue.progress), field=d>=1&&d<=3;
 if(!field)return [];
 const centerX=-.40,centerZ=1.70, center={x:centerX,z:centerZ,height:1.02,frame:d===1?'bow-60':d===2?['bow-60','lean-35','lean-15','upright'][Math.min(3,Math.floor(p*4))]:'upright',isCenter:true,visible:1};
 const out=[center];
 const slots=[[-2.80,.85],[-2.55,2.45],[-1.35,2.50],[1.10,2.40],[.80,.65]];
 for(let i=0;i<Math.min(count,slots.length);i++){
  const [x,z]=slots[i];
  const gather=d===3?ease(clamp((p-.03*i)/.67,0,1)):0;
  const bend=d===3?clamp((p-.2-.04*i)/.58,0,1):0;
  const dist=Math.hypot(centerX-x,centerZ-z);
  const f=['upright','lean-15','lean-35','bow-60'][Math.min(3,Math.floor(bend*4))];
  // Native pit, coat, water basin and palms constrain movement. Tiny inward cue
  // plus authored bow frames preserve clearance without rearranging native terrain.
  out.push({x:x+.045*gather*(centerX-x)/dist,z:z+.045*gather*(centerZ-z)/dist,height:.67,frame:f,isCenter:false,visible:1});
 }
 return out;
}
function buildSheaf(THREE,texture,atlas,frames,height){
 const t=texture.clone();t.needsUpdate=true;
 const geom=new THREE.PlaneGeometry(1,1);
 const mat=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.08,depthWrite:false,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geom,mat),root=new THREE.Group();
 root.add(mesh);root.name='olam-vayeshev-sheaf';
 const ppu=height/(frames.upright.visibleBounds?.h||440);
 return {root,mesh,mat,frame(name,flip){
  const f=frames[name]||frames.upright;
  // UV coded in top-left image pixels. Horizontal flip keeps the exact foot root.
  t.repeat.set((flip?-1:1)*f.w/atlas.width,f.h/atlas.height);
  t.offset.set((flip?f.x+f.w:f.x)/atlas.width,1-(f.y+f.h)/atlas.height);
  mesh.scale.set(f.w*ppu,f.h*ppu,1);
  mesh.position.set((flip?f.pivot.x-f.w/2:f.w/2-f.pivot.x)*ppu,(f.pivot.y-f.h/2)*ppu,0);
 },dispose(){t.dispose();geom.dispose();mat.dispose();}};
}
export function createVayeshevDirector(THREE,opts={}){
 const base=new URL(opts.assetBase??DEFAULT_BASE,import.meta.url);
 const fetcher=opts.fetcher??globalThis.fetch,AudioCtor=opts.AudioCtor??globalThis.Audio;
 const prefersReduced=opts.prefersReduced??(()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 let loaded=null,loading=null,worldRef=null,stageRef=null,terrainRef=null,actorsRef=null,actorsVisible=true,scene=null,sheaves=[],audio=null,active=false,closed=false,serial=0,paused=true,locale='en',error='',lastCue=null;
 const subscriptions=new Set();
 const notify=()=>{let s=state();opts.onState?.(s);for(const f of subscriptions)f(s)};
 const fail=e=>{error=e?.message||String(e);opts.onError?.(e);notify()};
 function state(){
  const a=loaded?.m.audio[locale],time=audio?audio._directorPendingTime??audio.currentTime??0:0;
  return {active,paused:audio?.paused??paused,ended:!!audio?.ended,locale,error,time,duration:a?.duration??0,cue:active&&a?getVayeshevCue(a,time):null,ready:!!loaded,preparing:!!loading};
 }
 function restoreActorGroup(){if(actorsRef)actorsRef.visible=actorsVisible}
 function clearScene(){
  restoreActorGroup();
  if(scene?.parent)scene.parent.remove(scene);
  for(const s of sheaves)s.dispose();sheaves=[];scene=null;
 }
 function attach(world){
  stageRef=world.stageGroup;terrainRef=world.lowPolyStage;actorsRef=world.charactersGroup??null;actorsVisible=actorsRef?.visible??true;
  scene=new THREE.Group();scene.name='olam-vayeshev-dream-director';scene.visible=false;stageRef.add(scene);
  for(let i=0;i<6;i++){const sh=buildSheaf(THREE,loaded.texture,loaded.atlas,loaded.frames,i===0?1.02:.67);scene.add(sh.root);sheaves.push(sh)}
 }
 async function prepare(){
  if(closed)throw Error('Director disposed');if(loaded)return loaded;if(loading)return loading;
  error='';loading=(async()=>{
   const res=await fetcher(new URL('manifest.json',base));if(!res.ok)throw Error('Vayeshev media unavailable ('+res.status+')');
   const {m,atlas,frames}=checkManifest(await res.json());
   const tx=await new THREE.TextureLoader().loadAsync(new URL(atlas.texture,base).href);
   if(closed){tx.dispose();throw Error('Director disposed')}
   if(THREE.SRGBColorSpace!==undefined)tx.colorSpace=THREE.SRGBColorSpace;
   loaded={m,atlas,frames,texture:tx};return loaded;
  })();notify();try{return await loading}catch(e){error=e?.message??String(e);opts.onError?.(e);throw e}finally{loading=null;notify()}
 }
 function removeAudio(){
  if(audio){const old=audio;audio=null;old.onended=old.onpause=old.onplay=old.onerror=null;old.pause();old.removeAttribute?.('src');old.load?.()}
 }
 function createAudio(time=0){
  const a=loaded.m.audio[locale],el=new AudioCtor();
  el.src=new URL(a.file,base).href;
  el.preload='auto';el.playsInline=true;el.setAttribute?.('playsinline','');
  el.onended=()=>{if(el===audio){paused=true;notify()}};
  el.onplay=()=>{if(el===audio){paused=false;error='';notify()}};
  el.onpause=()=>{if(el===audio){paused=true;notify()}};
  el.onerror=()=>{if(el===audio){paused=true;fail(Error('Local narration could not be loaded'))}};
  // A new locale is allowed to seek only once metadata is known on older mobile engines.
  if(el.readyState===0){el.addEventListener('loadedmetadata',()=>{const pending=el._directorPendingTime;try{if(pending!==undefined)el.currentTime=pending}catch{}delete el._directorPendingTime;if(el===audio)notify()},{once:true})}
  if(time>0){const target=clamp(time,0,a.duration);try{el.currentTime=target}catch{}if(el.readyState===0)el._directorPendingTime=target}
  return el;
 }
 async function attemptPlay(token=serial){
  const el=audio;
  if(!el||!active)return false;
  try{await el.play();if(token!==serial||el!==audio){el.pause();return false}paused=false;error='';notify();return true}
  catch(e){if(token===serial&&el===audio){paused=true;error='Playback needs another tap or local audio is unavailable.';opts.onError?.(e);notify()}return false}
 }
 function stop(){
  serial++;active=false;paused=true;lastCue=null;removeAudio();clearScene();worldRef=stageRef=terrainRef=actorsRef=null;error='';notify();
 }
 async function start(world,settings={}){
  if(!isVayeshevDreamStage(world)||closed)return false;
  if(!loaded){try{await prepare()}catch{}return false}
  stop();const token=++serial;
  locale=LANGS.includes(settings.locale)?settings.locale:'en';worldRef=world;stageRef=world.stageGroup;terrainRef=world.lowPolyStage;
  try{if(token!==serial||closed||worldRef!==world||stageRef!==world.stageGroup||terrainRef!==world.lowPolyStage||!isVayeshevDreamStage(world))return false;
   attach(world);active=true;paused=true;audio=createAudio(0);notify();return await attemptPlay(token);
  }catch(e){if(token===serial){clearScene();active=false;fail(e)}return false}
 }
 function tick(world){
  if(!active)return null;
  // Native navigation can reuse stageGroup; the terrain reference proves exact stage instance.
  if(world!==worldRef||!isVayeshevDreamStage(world)||world.stageGroup!==stageRef||world.lowPolyStage!==terrainRef){stop();return null}
  const elapsed=clamp(audio?audio._directorPendingTime??audio.currentTime??0:0,0,loaded.m.audio[locale].duration);
  const cue=getVayeshevCue(loaded.m.audio[locale],elapsed);
  scene.visible=cue.dream;
  if(actorsRef)actorsRef.visible=cue.dream?false:actorsVisible;
  if(cue.dream){
   const layout=formationAt(cue,5,prefersReduced());
   const y=Number.isFinite(world.lowPolyStage.stageFloorY)?world.lowPolyStage.stageFloorY:.22;
   const cam=world.camera?.position;
   for(let i=0;i<sheaves.length;i++){
    const sh=sheaves[i],pose=layout[i];sh.root.visible=!!pose;
    if(!pose)continue;
    sh.root.position.set(pose.x,y+.025,pose.z);
    const yaw=cam?Math.atan2(cam.x-pose.x,cam.z-pose.z):0;
    sh.root.rotation.y=yaw; // upright yaw-only billboard: no foot drift on orbit/insights resize.
    const inwardX=layout[0].x-pose.x,inwardZ=layout[0].z-pose.z;
    const projectedRight=inwardX*Math.cos(yaw)-inwardZ*Math.sin(yaw);
    sh.frame(pose.frame,!pose.isCenter&&projectedRight<0);
   }
  }
  if(lastCue!==cue.beatId){lastCue=cue.beatId;notify()}
  return {active:true,...cue};
 }
 function seek(time){
  if(!active||!audio)return;const a=loaded.m.audio[locale];
  const target=clamp(Number(time)||0,0,a.duration);try{audio.currentTime=target}catch{}if(audio.readyState===0)audio._directorPendingTime=target;lastCue=null;notify();
 }
 function previous(){const s=state();if(s.active&&s.cue)seek(loaded.m.audio[locale].beats[Math.max(0,s.cue.index-1)].start)}
 function next(){const s=state();if(s.active&&s.cue){const a=loaded.m.audio[locale];if(s.cue.index<a.beats.length-1)seek(a.beats[s.cue.index+1].start);else seek(a.duration)}}
 async function switchLocale(lang){
  if(!LANGS.includes(lang)||lang===locale)return true;
  if(!active){locale=lang;notify();return true}
  const time=mapLocaleTime(loaded.m.audio[locale],loaded.m.audio[lang],state().time),playing=!audio?.paused&&!audio?.ended;
  const token=++serial;removeAudio();locale=lang;audio=createAudio(time);lastCue=null;paused=true;notify();
  return playing?attemptPlay(token):true;
 }
 return {prepare,start,tick,stop,pause(){audio?.pause();paused=true;notify()},resume(){if(!active)return Promise.resolve(false);if(audio?.ended)seek(0);return attemptPlay()},seek,previous,next,switchLocale,state,subscribe(f){subscriptions.add(f);return()=>subscriptions.delete(f)},dispose(){if(closed)return;stop();closed=true;loaded?.texture.dispose();loaded=null;subscriptions.clear()}};
}
export function readVayeshevState(world,director){return director?.tick(world)??null}
const UI={
 en:{start:'Play Yosef’s dream',play:'Play',pause:'Pause',replay:'Replay',previous:'Previous',next:'Next',end:'Close',seek:'Dream timeline',voice:'Narration',ref:'Genesis 37:5–8 · Dream of the sheaves',loading:'Preparing dream…',failed:'Could not start narration. Tap Play to retry.',retry:'Retry loading dream',loadError:'Dream media unavailable. Retry when connected.'},
 es:{start:'Ver el sueño de Yosef',play:'Reproducir',pause:'Pausa',replay:'Repetir',previous:'Anterior',next:'Siguiente',end:'Cerrar',seek:'Cronología del sueño',voice:'Narración',ref:'Bereshit 37:5–8 · Sueño de las gavillas',loading:'Preparando el sueño…',failed:'No se pudo iniciar la narración. Pulsa Reproducir.',retry:'Volver a cargar el sueño',loadError:'El contenido del sueño no está disponible. Vuelve a intentarlo.'},
 he:{start:'לצפות בחלומו של יוסף',play:'הפעלה',pause:'השהיה',replay:'שוב',previous:'הקודם',next:'הבא',end:'סגירה',seek:'ציר זמן החלום',voice:'קריינות',ref:'בראשית לז:ה–ח · חלום האלומות',loading:'מכין את החלום…',failed:'לא ניתן להפעיל את הקריינות. לחצו להפעלה.',retry:'לטעון שוב את החלום',loadError:'תוכן החלום אינו זמין כרגע. נסו שוב.'}
};
export function mountVayeshevControls(director,{container,getLocale=()=> 'en'}={}){
 if(!container?.ownerDocument)throw Error('Native stage dock not available');
 const doc=container.ownerDocument,root=doc.createElement('section');
 root.className='ok-vayeshev-dream-controls';root.hidden=true;
 const button=(label,action)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);return b};
 let world=null,pending=false,destroyed=false,lastLocale='';
 const validLang=()=>LANGS.includes(getLocale())?getLocale():'en';
 const start=button('',async()=>{if(pending||!isVayeshevDreamStage(world))return;
  const s=director.state();if(s.preparing)return;
  pending=true;sync(world);
  // Warm asset retries never autoplay on completion; the next explicit tap invokes play
  // in the activated event turn with all atlas media ready (iOS/Safari).
  if(!s.ready){try{await director.prepare()}catch{}}
  else await director.start(world,{locale:validLang()});
  pending=false;if(!destroyed)sync(world)
 });
 const panel=doc.createElement('div');panel.className='ok-vayeshev-dream-player';panel.hidden=true;
 const ref=doc.createElement('small'),caption=doc.createElement('p');ref.className='ok-dream-ref';caption.className='ok-dream-caption';caption.setAttribute('aria-live','polite');
 const row=doc.createElement('div');row.className='ok-dream-actions';
 const play=button('',()=>{const s=director.state();if(s.paused||s.ended)director.resume();else director.pause()});
 const previous=button('',()=>director.previous()),next=button('',()=>director.next());
 const close=button('',()=>{director.stop();start.focus()});
 const seek=doc.createElement('input');seek.type='range';seek.min='0';seek.max='1';seek.step='.05';seek.value='0';seek.addEventListener('input',()=>director.seek(Number(seek.value)));
 let seeking=false;seek.addEventListener('pointerdown',()=>{seeking=true});seek.addEventListener('pointerup',()=>{seeking=false});seek.addEventListener('pointercancel',()=>{seeking=false});
 const voice=doc.createElement('select');for(const [l,n] of [['en','English'],['es','Español'],['he','עברית']]){const o=doc.createElement('option');o.value=l;o.textContent=n;voice.append(o)}voice.addEventListener('change',()=>director.switchLocale(voice.value));
 const status=doc.createElement('small');status.className='ok-dream-status';status.setAttribute('role','status');status.hidden=true;
 row.append(previous,play,next,voice,close);panel.append(ref,caption,seek,row);root.append(start,status,panel);container.append(root);
 // Constrain the control styling to this single component; do not override stage dock or canvas layout.
 const style=doc.createElement('style');style.textContent=`
 .ok-vayeshev-dream-controls[hidden],.ok-vayeshev-dream-player[hidden]{display:none!important}
 .ok-vayeshev-dream-controls{grid-column:1/-1;min-width:0;width:100%;box-sizing:border-box;padding:.28rem .4rem;margin-top:.15rem;color:inherit}
 .ok-vayeshev-dream-controls button,.ok-vayeshev-dream-controls select{font:inherit;font-size:.76rem;border:1px solid currentColor;border-radius:.65rem;background:rgba(28,41,56,.44);color:inherit;padding:.25rem .5rem;cursor:pointer;min-height:44px}
 .ok-vayeshev-dream-controls .ok-vayeshev-dream-player{display:grid;gap:.28rem}
 .ok-vayeshev-dream-controls .ok-dream-ref{opacity:.78;font-size:.72rem}
 .ok-vayeshev-dream-controls .ok-dream-caption{margin:0;font-size:.9rem;line-height:1.24}
 .ok-vayeshev-dream-controls .ok-dream-actions{display:flex;gap:.3rem;flex-wrap:wrap;align-items:center}
 .ok-vayeshev-dream-controls input[type=range]{width:100%;margin:0;min-height:44px;accent-color:#ffd166}
 .ok-vayeshev-dream-controls button:focus-visible,.ok-vayeshev-dream-controls select:focus-visible,.ok-vayeshev-dream-controls input:focus-visible{outline:2px solid #ffd166;outline-offset:2px}
 `;root.append(style);
 function sync(nextWorld){
  if(destroyed)return;world=nextWorld??null;
  const valid=isVayeshevDreamStage(world);
  if(valid){const phone=doc.querySelector('.phone-transport');const win=doc.defaultView;
   const desktopHidden=win?.getComputedStyle(container)?.display==='none';
   const target=desktopHidden&&phone?phone:container;
   if(root.parentNode!==target)target.append(root);}
  root.hidden=!valid;
  const s=director.state();
  if(!valid){if(s.active)director.stop();return}
  const lang=validLang();
  const changedLocale=lastLocale&&lastLocale!==lang;lastLocale=lang;
  if(s.active&&changedLocale&&s.locale!==lang)director.switchLocale(lang);
  const t=UI[s.active?s.locale:lang];
  root.dir=(s.active?s.locale:lang)==='he'?'rtl':'ltr';
  start.hidden=s.active;panel.hidden=!s.active;
  start.disabled=pending||s.preparing;
  const startLabel=pending||s.preparing?t.loading:s.error&&!s.ready?t.retry:t.start;
  if(start.textContent!==startLabel)start.textContent=startLabel;
  status.hidden=!(s.error&&!s.active);if(!status.hidden&&status.textContent!==t.loadError)status.textContent=t.loadError;
  if(!s.active)return;
  if(ref.textContent!==t.ref)ref.textContent=t.ref;
  const message=s.error?t.failed:(s.cue?.caption||'');
  if(caption.textContent!==message)caption.textContent=message;
  const playLabel=s.ended?t.replay:s.paused?t.play:t.pause;
  if(play.textContent!==playLabel)play.textContent=playLabel;
  if(previous.textContent!==t.previous)previous.textContent=t.previous;
  if(next.textContent!==t.next)next.textContent=t.next;
  if(close.textContent!==t.end)close.textContent=t.end;
  voice.setAttribute('aria-label',t.voice);if(voice.value!==s.locale)voice.value=s.locale;
  seek.setAttribute('aria-label',t.seek);
  seek.max=String(s.duration||1);
  if(!seeking)seek.value=String(s.time||0);
  previous.disabled=(s.cue?.index??0)===0;
  next.disabled=(s.cue?.index??0)===4;
 }
 const unsubscribe=director.subscribe(()=>sync(world));
 // Load only after native stage is eligible; never make a network request on another parsha.
 let attempted=false;
 return {sync(world){sync(world);if(!attempted&&isVayeshevDreamStage(world)){attempted=true;director.prepare().catch(()=>{})}},dispose(){if(destroyed)return;destroyed=true;unsubscribe();root.remove();director.stop()}};
}
