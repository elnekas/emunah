// Only read the exact approved pack. No arbitrary paths, executable files or uploads.
import manifest from './media-index.js';
const urls=new Map();
export function media(path){
 const key=path.replace(/^\.\//,'');
 return urls.get(key) || new URL(key,import.meta.url).href
}
export async function acceptPack(file){
 if(file.size!==manifest.size)throw Error('Choose the original Vayeshev-stage-media.zip');
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(hex!==manifest.sha256)throw Error('This version of the stage needs the original media pack.');
 for(const [key,[start,n]] of Object.entries(manifest.entries)){
  const type={json:'application/json',mp3:'audio/mpeg',glb:'model/gltf-binary',webp:'image/webp',png:'image/png',jpg:'image/jpeg'}[key.split('.').at(-1)];
  if(type)urls.set(key,URL.createObjectURL(file.slice(start,start+n,type)))
 }
}
