// Additive English release. A failed/absent index never prevents the atlas starting.
// Paths are confined to the release directory, and must identify the actual slot.
const base = new URL('../media/instinct-en/', import.meta.url);
const empty = Object.freeze({version:1,parshiyot:{},characters:{}});
const shape = /^(?:p(?:0[1-9]|[1-4]\d|5[0-4])\/a[1-7]|profiles\/[a-z][a-z0-9-]*\/(?:story|inner))\.mp3$/;
let pending, current;
export function mediaURL(track){
 if (!track || typeof track.src!=='string' || !shape.test(track.src) ||
    !Number.isFinite(track.duration) || track.duration<=0 || !/^[a-f\d]{64}$/i.test(track.sha256)) return null;
 return new URL(track.src,base).href;
}
export function validateCatalog(input){
 const catalog={version:1,parshiyot:Object.create(null),characters:Object.create(null)};
 if(input?.version!==1)return catalog;
 for(const [id,tracks] of Object.entries(input.parshiyot||{})){
  if(!/^(?:[1-9]|[1-4]\d|5[0-4])$/.test(id))continue;
  const clean={};for(let n=1;n<=7;n++){const t=tracks?.[n];
   if(t?.src==='p'+id.padStart(2,'0')+'/a'+n+'.mp3' && mediaURL(t))clean[n]=t;
  }if(Object.keys(clean).length)catalog.parshiyot[id]=clean;
 }
 for(const [id,tracks] of Object.entries(input.characters||{})){
  if(!/^[a-z][a-z0-9-]*$/.test(id))continue;
  const clean={};for(const mode of ['story','inner']){const t=tracks?.[mode];
   if(t?.src==='profiles/'+id+'/'+mode+'.mp3' && mediaURL(t))clean[mode]=t;
  }if(Object.keys(clean).length)catalog.characters[id]=clean;
 }
 return catalog;
}
export function getCatalog(){
 return pending??=fetch(new URL('catalog.json',base),{cache:'no-cache',credentials:'same-origin'})
 .then(r=>r.ok?r.json():empty).then(validateCatalog).catch(()=>empty);
}
// All the new surfaces and the existing native story yield one foreground audio lane.
export function claimAudio(stop){
 const old=current;current=null;try{old?.()}catch{}
 current=stop;return ()=>{if(current===stop)current=null};
}
export function listenText(lang,n){
 const prefix=lang==='he'?'האזנה באנגלית':lang==='es'?'Escuchar en inglés':'Listen in English';
 const chapter=lang==='he'?'עלייה':lang==='es'?'Aliyá':'Aliyah';
 return n?prefix+' · '+chapter+' '+n:prefix;
}
