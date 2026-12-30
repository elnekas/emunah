import {getCatalog, mediaURL, claimAudio} from '../stage/instinct-media.js';

const strings = {
 en:{listen:'Listen in English',stop:'Stop',who:'Choose a character',story:'Story arc',inner:'Inner narrative',unavailable:'This recording couldn’t play. Try again.'},
 es:{listen:'Escuchar en inglés',stop:'Dejar de escuchar',who:'Elige un personaje',story:'Historia del personaje',inner:'Narrativa interior',unavailable:'No se pudo reproducir esta grabación. Inténtalo de nuevo.'},
 he:{listen:'האזנה באנגלית',stop:'עצירה',who:'בחרו דמות',story:'סיפור הדמות',inner:'הסיפור הפנימי',unavailable:'לא ניתן להפעיל את ההקלטה. אפשר לנסות שוב.'},
};
const lang=()=>document.documentElement.lang.split('-')[0]||'en';
const clean=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const matches=(member,term)=>[member.id,member.name,member.hebrew].some(v=>v&&clean(v)===clean(term));
const namedActors=new Map(Object.entries({'Yaakov → Yisrael':'yaakov','Esav (Tohu Fire)':'esav','Yosef (Yesod)':'yosef','Yehudah (Malchut)':'yehudah','Amalek (Safek)':'amalek','Bilam (Ayin Ra’ah)':'bilam','Yehoshua (Moon / Hod)':'yehoshua'}).map(([name,id])=>[clean(name),id]));
let people;
function loadPeople(){
 return people??=fetch(new URL('../dialogue-catalog.json',import.meta.url),{credentials:'same-origin'})
 .then(r=>r.ok?r.json():{archetypes:[]}).then(x=>Array.isArray(x.archetypes)?x.archetypes:[]).catch(()=>[]);
}

// Untyped actor names must never expand into a different member's recording.
// An explicitly shared dossier offers a choice; an individual dossier does not.
export function eligibleMembers(params,archetypes,tracks){
 if(params.get('mode')!=='character')return [];
 const groupId=params.get('archetype'), name=params.get('char')||'', hasTracks=m=>m?.id&&Object.hasOwn(tracks,m.id);
 if(!groupId){
  const row=archetypes.flatMap(g=>g.members||[]).find(m=>m.id===name);
  return hasTracks(row)?[row]:[];
 }
 const g=archetypes.find(x=>x.id===groupId);
 if(!g)return [];
 const members=(g.members||[]).filter(hasTracks);
 if(!name || [g.name,g.id].some(v=>v&&clean(v)===clean(name)))return members;
 const m=members.find(x=>matches(x,name)||x.id===namedActors.get(clean(name)));
 return m?[m]:[];
}

const css=`
:host {display:block;box-sizing:border-box;padding:12px 14px;color:inherit;font:inherit;text-align:start}
:host([hidden]),[hidden]{display:none!important}
header,.modes {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{justify-content:space-between;margin-bottom:5px}
strong{font:600 .87rem/1.3 system-ui,sans-serif}
select,button{font:inherit;color:inherit;min-height:44px;border:1px solid currentColor;border-radius:8px;background:transparent;cursor:pointer}
select{max-width:100%;padding:0 8px}option{color:#222;background:#fff}
button{padding:6px 11px;font:500 .88rem/1.25 system-ui,sans-serif}
button[aria-pressed=true]{box-shadow:inset 0 -3px currentColor}
button:focus-visible,select:focus-visible,audio:focus-visible{outline:2px solid currentColor;outline-offset:2px}
audio{width:100%;min-width:0;height:40px;display:block;margin-top:5px}
output{font:normal .8rem/1.35 system-ui,sans-serif}
`;
const el=(d,tag,t)=>{const n=d.createElement(tag);if(t)n.textContent=t;return n};

export function attachProfileRecordings(){
 if(customElements.get('ok-profile-recordings'))return;
 class ProfileRecordings extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this.revision=0;this.key=''}
  disconnectedCallback(){this.key='';this.revision++;this.stop()}
  takeLane(){if(this.release)return;this.release=claimAudio(()=>this.stop());const a=this.ownerDocument.getElementById('ok-ambience');this.ambient=a;if(a){this.wasMuted=a.muted;a.muted=true}}
  releaseLane(){const a=this.ambient;this.ambient=null;if(a)a.muted=this.wasMuted;this.release?.();this.release=null}
  stop(){
   const a=this.audio;this.audio=null;this.releaseLane();
   if(this.stopButton)this.stopButton.hidden=true;
   if(a){a.onplay=a.onended=a.onerror=a.onpause=null;a.pause();a.removeAttribute('src');a.load();a.remove()}
   this.shadowRoot.querySelectorAll('button[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  async configure(query){
   const l=lang(), key=l+'|'+query;
   if(key===this.key)return;
   this.key=key;const rev=++this.revision;this.stop();this.hidden=true;
   if(!query)return;
   const [catalog,archetypes]=await Promise.all([getCatalog(),loadPeople()]);
   if(!this.isConnected||this.revision!==rev)return;
   const members=eligibleMembers(new URLSearchParams(query),archetypes,catalog.characters);
   if(!members.length)return;
   const d=this.ownerDocument,t=strings[l]||strings.en,shadow=this.shadowRoot;
   shadow.replaceChildren();const style=el(d,'style',css);const header=el(d,'header');
   header.append(el(d,'strong',t.listen));const modes=el(d,'div');modes.className='modes';
   const lane=el(d,'div'),status=el(d,'output');status.setAttribute('role','status');
   const stopButton=el(d,'button',t.stop);stopButton.type='button';stopButton.hidden=true;this.stopButton=stopButton;stopButton.onclick=()=>{const mode=this.audio?.dataset.mode;this.stop();modes.querySelector('[data-track="'+mode+'"]')?.focus({preventScroll:true})};
   shadow.append(style,header,modes,lane,stopButton,status);this.setAttribute('role','group');this.setAttribute('aria-label',t.listen);this.hidden=false;
   const display=m=>(l==='he'&&m.hebrew)||m.name||m.id;
   const render=m=>{
    this.stop();modes.replaceChildren();status.textContent='';
    if(!m)return;
    for(const k of ['story','inner']){
     const track=catalog.characters[m.id]?.[k],href=mediaURL(track);if(!href)continue;
     const b=el(d,'button',t[k]);b.type='button';b.dataset.track=k;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',t[k]+' · '+display(m)+' · '+t.listen);
     b.addEventListener('click',()=>{
      const prior=this.audio;
      if(prior&&prior.dataset.mode===k&&!prior.ended&&!prior.paused){prior.pause();return}
      if(prior&&prior.dataset.mode===k&&!prior.ended&&!prior.error){
       this.takeLane();
       prior.play().catch(()=>{if(this.audio===prior){this.stop();status.textContent=t.unavailable}});return;
      }
      this.stop();status.textContent='';
      const a=el(d,'audio');a.controls=true;a.preload='none';a.setAttribute('playsinline','');a.dataset.mode=k;a.lang='en';a.setAttribute('aria-label',t[k]+' · '+display(m)+' · '+t.listen);a.src=href;
      this.audio=a;lane.append(a);this.stopButton.hidden=false;this.takeLane();
      a.onplay=()=>{if(this.audio!==a||a.paused)return;this.takeLane();b.setAttribute('aria-pressed','true')};
      a.onpause=()=>{if(this.audio!==a||!a.paused)return;this.releaseLane();b.setAttribute('aria-pressed','false')};
      a.onended=()=>{if(this.audio!==a)return;this.releaseLane();b.setAttribute('aria-pressed','false')};
      const fail=()=>{if(this.audio===a){this.stop();status.textContent=t.unavailable}};
      a.onerror=fail;a.play().catch(fail);
     });modes.append(b);
    }
   };
   if(members.length===1){render(members[0])}
   else{
    const select=el(d,'select');select.setAttribute('aria-label',t.who);
    const blank=el(d,'option',t.who);blank.value='';select.append(blank);
    for(const m of members){const opt=el(d,'option',display(m));opt.value=m.id;select.append(opt)}
    select.addEventListener('change',()=>render(members.find(m=>m.id===select.value)));
    header.append(select);render(null);
   }
  }
 }
 customElements.define('ok-profile-recordings',ProfileRecordings);
 // Route from authoritative profile events, independent of chat creation or login.
 let selection=null,readerSelection=null,hero=null,queued=false;
 const query=d=>{const [kind,id]=String(d?.key||'').split(':');if(!id||!['actor','group'].includes(kind))return '';return new URLSearchParams({mode:'character',...(kind==='actor'?{char:id}:{archetype:id,char:d.reader?'':d.name||''})}).toString()};
 const configure=(header,q)=>{let w=header.parentElement.querySelector(':scope > ok-profile-recordings');if(!w){w=document.createElement('ok-profile-recordings');w.hidden=true;w.dataset.noLocalize='';header.after(w)}w.configure(q).catch(()=>{w.stop();w.hidden=true});return w};
 function sync(){let header,q='';const reader=readerSelection?.reader,panel=document.getElementById('inspector-panel'),readerRoot=reader?.closest('#atlas-reader');
  if(reader?.isConnected&&readerRoot?.isConnected&&!readerRoot.hidden&&!readerRoot.inert&&readerRoot.getAttribute('aria-hidden')!=='true'&&!reader.hidden){header=reader.querySelector(':scope > header');q=query(readerSelection)}
  else if(panel&&!panel.inert&&!panel.classList.contains('collapsed')&&!document.body.hasAttribute('data-native-story')){
   const visible=id=>{const n=document.getElementById(id);return n&&!n.classList.contains('hidden')?n:null};const adam=visible('inspector-adam-view'),character=visible('inspector-archetype-view'),olam=visible('inspector-olam-view');
   if(character){header=character.querySelector(':scope > .inspector-header');const chat=character.querySelector(':scope > .ok-inline-chat-panel');if(header&&chat?.nextElementSibling===header)character.insertBefore(header,chat);q=hero?query({key:'group:'+hero.archetypeId,name:hero.charName}):''}
   else if(adam&&adam.querySelector('#btn-adam-dive-el')){header=adam.querySelector(':scope > .inspector-header');q=query(selection)}
   else if(olam){header=olam.querySelector(':scope > .inspector-header');q=query(selection)}
  }
  let keep=null;if(header&&q)keep=configure(header,q);for(const w of document.querySelectorAll('ok-profile-recordings'))if(w!==keep)w.remove();
 }
 const schedule=()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync()})}};
 window.addEventListener('ok:selection',({detail})=>{if(detail?.reader)readerSelection=detail;else selection=detail;schedule()});
 window.addEventListener('ok:character-entered',({detail})=>{hero=detail;schedule()});
 const changes=new MutationObserver(schedule);changes.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-ok-screen']});changes.observe(document.body,{attributes:true,attributeFilter:['data-scene','data-native-story']});
 for(const id of ['inspector-panel','inspector-adam-view','inspector-archetype-view','inspector-olam-view','inspector-story-view']){const n=document.getElementById(id);if(n)changes.observe(n,{attributes:true,attributeFilter:['class','inert']})}
 const stopAll=()=>document.querySelectorAll('ok-profile-recordings').forEach(w=>w.stop());window.addEventListener('pagehide',stopAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();else schedule()});window.addEventListener('pageshow',schedule);sync();
}
