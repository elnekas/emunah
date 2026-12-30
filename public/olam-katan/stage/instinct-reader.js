// Illustrated-reader edition: native browser media controls, user-initiated, same stage assets.
import {getCatalog,mediaURL,claimAudio,listenText} from './instinct-media.js';
let token=0, close;
window.addEventListener('ok:selection',async({detail})=>{
 const n=++token;close?.();close=null;
 const host=detail?.reader,match=/^parsha:([1-9]\d?)$/.exec(detail?.key||'');
 if(!match||!host?.isConnected)return;
 const rows=(await getCatalog()).parshiyot[match[1]];
 if(n!==token||!host.isConnected||!rows)return;
 const lang=document.documentElement.lang, section=document.createElement('details');
 section.className='aw-section';section.dataset.instinctReader='';section.dataset.noLocalize='';
 const summary=document.createElement('summary');summary.textContent=listenText(lang);
 const label=document.createElement('label'),select=document.createElement('select');
 select.setAttribute('aria-label',lang==='he'?'עלייה':lang==='es'?'Aliyá':'Aliyah');
 for(const k of Object.keys(rows).sort((a,b)=>Number(a)-Number(b))){
  const option=document.createElement('option');option.value=k;
  option.textContent=(lang==='he'?'עלייה':lang==='es'?'Aliyá':'Aliyah')+' '+k;select.append(option);
 }
 const audio=document.createElement('audio');audio.setAttribute('playsinline','');audio.preload='none';audio.controls=true;
 audio.style.cssText='display:block;max-width:100%;width:100%;margin-block:.7rem';
 label.append(select);section.append(summary,label,audio);
 let release,own=false,muted=false;
 const ambient=document.getElementById('ok-ambience');
 function yieldAudio(){if(own&&ambient)ambient.muted=muted;own=false;release?.();release=null}
 function stop(){audio.pause();yieldAudio()}
 function load(){const url=mediaURL(rows[select.value]);if(url)audio.src=url;}
 audio.onplay=()=>{if(!own){release=claimAudio(stop);muted=ambient?.muted;if(ambient)ambient.muted=true;own=true}};
 audio.onpause=yieldAudio;audio.onerror=stop;
 audio.onended=()=>{yieldAudio();const next=String(Number(select.value)+1);
  if(!host.isConnected||!section.open||document.hidden||!rows[next])return;
  select.value=next;load();audio.play().catch(stop);
 };
 select.onchange=()=>{stop();load()};section.ontoggle=()=>{if(!section.open)stop();else if(!audio.hasAttribute('src'))load()};
 const ifHidden=()=>{if(document.hidden)stop()};
 window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',ifHidden);
 close=()=>{stop();window.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',ifHidden);
  audio.onended=audio.onerror=audio.onplay=audio.onpause=null;audio.removeAttribute('src');audio.load();section.remove()};
 (host.querySelector(':scope > header')||host.firstElementChild)?.after(section);
});
