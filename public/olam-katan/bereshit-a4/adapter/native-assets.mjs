// Load only the six exact production-style reference assets authorized by the pinned manifest.
import {props as boundarySpecs} from './boundary/data.mjs';
import {verifyPerformanceManifestBytes} from './reference/performance-qa/native-performance-controller.mjs';
const BASE=new URL('./reference/',import.meta.url);
const HEX=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
const ENTRIES=['assets/adam_leather.png','assets/chavah_leather.png','assets/kayin-held-plus.webp','assets/hevel-held.webp','assets/ber-field-produce.webp','assets/ber-flock-sheep.webp'];
const SETTLEMENT=['../settlement/assets/kayin-with-chanoch.webp','../settlement/assets/settlement.webp'];
const BOUNDARY=Object.freeze([...new Set(Object.values(boundarySpecs).map(s=>s.url))]);
const MANIFEST='performance-qa/performance-manifest.json';
const check=(ok,s)=>{if(!ok)throw new Error(s)};
function ensureLive(signal){if(signal.aborted)throw new DOMException('Rehearsal canceled','AbortError')}
export async function digestHex(bytes,subtle=globalThis.crypto.subtle){
 return HEX(new Uint8Array(await subtle.digest('SHA-256',bytes)));
}
// Non-exported path resolver: never fetch a user-provided URL, even a same-origin one.
async function readBytes(path,limit,signal){
 ensureLive(signal);
 check(path===MANIFEST||ENTRIES.includes(path)||BOUNDARY.includes(path)||SETTLEMENT.includes(path),'Unknown rehearsal asset');
 const url=new URL(path,BASE);
 check(/^https?:$/.test(url.protocol)&&url.origin===globalThis.location.origin&&(url.href.startsWith(BASE.href)||BOUNDARY.includes(path)||SETTLEMENT.includes(path)),'Native assets must share the document origin');
 const r=await fetch(url,{mode:'same-origin',credentials:'same-origin',redirect:'error',cache:'default',signal});
 check(r.ok&&!r.redirected&&r.url===url.href,'Rehearsal file unavailable');
 const size=Number(r.headers.get('Content-Length')||0);check(!size||size<=limit,'Oversized rehearsal file');
 check(r.body&&typeof r.body.getReader==='function','Safe streaming reader unavailable');
 const reader=r.body.getReader(),chunks=[];let n=0;
 try {
  for(;;){const {value,done}=await reader.read();if(done)break;n+=value.byteLength;
   if(n>limit){await reader.cancel();throw new Error('Oversized rehearsal body')}
   chunks.push(value);}
 } finally {reader.releaseLock()}
 ensureLive(signal);check(n>0,'Empty rehearsal body');
 const result=new Uint8Array(n);let pos=0;for(const b of chunks){result.set(b,pos);pos+=b.byteLength}return result;
}
function typeOf(bytes,url){
 if(url.endsWith('.png')&&bytes.length>=8&&[137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))return 'image/png';
 if(url.endsWith('.webp')&&bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')return 'image/webp';
 throw new Error('Image signature did not match recorded type');
}
async function decode(T,bytes,a,signal){
 ensureLive(signal);
 const blobUrl=URL.createObjectURL(new Blob([bytes],{type:typeOf(bytes,a.url)}));
 const img=new Image();img.decoding='async';let texture;const abort=()=>{img.removeAttribute('src')};
 try{
  signal.addEventListener('abort',abort,{once:true});img.src=blobUrl;
  await img.decode();ensureLive(signal);
  check(img.naturalWidth===a.width&&img.naturalHeight===a.height,'Decoded rehearsal atlas dimension mismatch');
  texture=new T.Texture(img);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
  return texture;
 }catch(e){texture?.dispose();img.removeAttribute('src');throw e}
 finally{signal.removeEventListener('abort',abort);URL.revokeObjectURL(blobUrl)}
}
export function disposeTextures(textures){
 for(const entry of textures.values()){
  const tex=entry.texture;try{tex.dispose()}finally{tex.image?.removeAttribute?.('src');tex.image=null}
 }
 textures.clear();
}
export async function loadNativeAssets(T,signal,includeBoundary=false,includeSettlement=false){
 const manifest=await verifyPerformanceManifestBytes(await readBytes(MANIFEST,64*1024,signal));ensureLive(signal);
 const textures=new Map();
 try{
  const specs=Object.values({...manifest.actors,...manifest.props});
  check(specs.length===6&&new Set(specs.map(a=>a.url)).size===6&&specs.every(a=>ENTRIES.includes(a.url)),'Unexpected rehearsal asset set');
  if(includeBoundary){for(const a of Object.values(boundarySpecs))if(!specs.some(s=>s.url===a.url))specs.push(a)}
  if(includeSettlement){const extra=await import('./settlement/data.mjs');specs.push(...Object.values(extra.specs))}
  for(const a of specs){
   const buf=await readBytes(a.url,2*1024*1024,signal);
   const digest=await digestHex(buf);check(digest===a.sha256,'Rehearsal texture byte digest mismatch');ensureLive(signal);
   const texture=await decode(T,buf,a,signal);textures.set(a.url,{texture,verifiedSha256:digest});ensureLive(signal);
  }
  return {manifest,textures,dispose(){disposeTextures(textures)}};
 }catch(e){disposeTextures(textures);throw e}
}
