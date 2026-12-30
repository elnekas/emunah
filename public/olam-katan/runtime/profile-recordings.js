import {getCatalog, mediaURL, claimAudio} from '../stage/instinct-media.js';

const strings = {
 en:{listen:'Listen in English',who:'Choose a character',story:'Story arc',inner:'Inner reading',unavailable:'This recording couldn’t play. Try again.'},
 es:{listen:'Escuchar en inglés',who:'Elige un personaje',story:'Historia del personaje',inner:'Lectura interior',unavailable:'No se pudo reproducir esta grabación. Inténtalo de nuevo.'},
 he:{listen:'האזנה באנגלית',who:'בחרו דמות',story:'סיפור הדמות',inner:'הקריאה הפנימית',unavailable:'לא ניתן להפעיל את ההקלטה. אפשר לנסות שוב.'},
};
const lang=()=>document.documentElement.lang.split('-')[0]||'en';
const clean=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const matches=(member,term)=>[member.id,member.name,member.hebrew].some(v=>v&&clean(v)===clean(term));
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
 const m=members.find(x=>matches(x,name));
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
  stop(){
   const a=this.audio;this.audio=null;this.release?.();this.release=null;
   if(a){a.onplay=a.onended=a.onerror=a.onpause=null;a.pause();a.removeAttribute('src');a.load();a.remove()}
   this.shadowRoot.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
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
   shadow.append(style,header,modes,lane,status);this.setAttribute('role','group');this.setAttribute('aria-label',t.listen);this.hidden=false;
   const display=m=>(l==='he'&&m.hebrew)||m.name||m.id;
   const render=m=>{
    this.stop();modes.replaceChildren();status.textContent='';
    if(!m)return;
    for(const k of ['story','inner']){
     const track=catalog.characters[m.id]?.[k],href=mediaURL(track);if(!href)continue;
     const b=el(d,'button',t[k]);b.type='button';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',t[k]+' · '+display(m)+' · '+t.listen);
     b.addEventListener('click',()=>{
      const prior=this.audio;
      if(prior&&prior.dataset.mode===k&&!prior.ended&&!prior.paused){prior.pause();return}
      if(prior&&prior.dataset.mode===k&&!prior.ended&&!prior.error){
       this.release??=claimAudio(()=>this.stop());
       prior.play().catch(()=>{if(this.audio===prior){this.stop();status.textContent=t.unavailable}});return;
      }
      this.stop();status.textContent='';
      const a=el(d,'audio');a.controls=true;a.preload='none';a.dataset.mode=k;a.lang='en';a.setAttribute('aria-label',t[k]+' · '+display(m)+' · '+t.listen);a.src=href;
      this.audio=a;lane.append(a);this.release=claimAudio(()=>this.stop());
      a.onplay=()=>{if(this.audio!==a)return;this.release??=claimAudio(()=>this.stop());b.setAttribute('aria-pressed','true')};
      a.onpause=()=>{if(this.audio!==a)return;this.release?.();this.release=null;b.setAttribute('aria-pressed','false')};
      a.onended=()=>{if(this.audio!==a)return;this.release?.();this.release=null;b.setAttribute('aria-pressed','false')};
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
 const selector='.ok-inline-chat-panel > ok-dialogue';
 function sync(){
  const viewport=document.getElementById('inspector-panel');
  for(const chat of document.querySelectorAll(selector)){
   const q=chat.dataset.query,h=chat.parentElement;
   let widget=h.querySelector(':scope > ok-profile-recordings');
   if(!q || chat.closest('.inspector-mode-shell.hidden') || (viewport?.contains(chat)&&(viewport.inert||viewport.classList.contains('collapsed')))){
    if(widget)widget.configure('');continue;
   }
   if(new URLSearchParams(q).get('mode')!=='character'){if(widget)widget.configure('');continue}
   if(!widget){widget=document.createElement('ok-profile-recordings');widget.hidden=true;chat.before(widget)}
   widget.configure(q).catch(()=>{widget.hidden=true});
  }
 }
 let queued=false;const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync()})};
 const updates=new MutationObserver(schedule);
 updates.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-query']});
 updates.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-ok-screen']});
 for(const n of [document.getElementById('inspector-panel'),document.getElementById('inspector-archetype-view')].filter(Boolean))
  updates.observe(n,{attributes:true,attributeFilter:['class','inert']});
 for(const name of ['ok:selection','ok:character-entered'])window.addEventListener(name,()=>requestAnimationFrame(schedule));
 window.addEventListener('pagehide',()=>document.querySelectorAll('ok-profile-recordings').forEach(w=>{w.key='';w.stop()}));
 window.addEventListener('pageshow',schedule);
 sync();
}
