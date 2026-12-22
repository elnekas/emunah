// Only read the exact approved pack. No arbitrary paths, executable files or uploads.
import {hosted,cast} from './hosted.js';
import manifest from './media-index.js';
const extended={"size": 42255368, "sha256": "6c1f872ef488a3c39ea4081340d33eaa8c9e2b44757bc906d2411664eb9dfcc0", "entries": {"kit/Instinct.glb": [37728799, 4519892]}};
const urls=new Map();
export async function loadHosted(){
 const r=await fetch(cast.url,{signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('Cast download failed');
 const file=await r.blob();
 if(file.size!==cast.size)throw Error('Incomplete cast download');
 await mount(file,cast,cast.entries);
 for(const [k,url] of Object.entries(hosted))urls.set(k,url)
}
export function media(path){
 const key=path.replace(/^\.\//,'');
 return urls.get(key) || new URL(key,import.meta.url).href
}
export async function acceptPack(file){
 const pack=[extended,manifest].find(p=>p.size===file.size);
 if(!pack)throw Error('Choose Vayeshev-Instinct.zip or the original media ZIP.');
 await mount(file,pack,{...manifest.entries,...pack.entries})
}
async function mount(file,pack,entries){
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(hex!==pack.sha256)throw Error('This version of the stage needs the original media pack.');
 for(const [key,[start,n]] of Object.entries(entries)){
  const type={json:'application/json',mp3:'audio/mpeg',glb:'model/gltf-binary',webp:'image/webp',png:'image/png',jpg:'image/jpeg'}[key.split('.').at(-1)];
  if(type)urls.set(key,URL.createObjectURL(file.slice(start,start+n,type)))
 }
}
