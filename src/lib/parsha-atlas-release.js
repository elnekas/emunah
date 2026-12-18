// The destination is fixed and same-origin, not a URL supplied by a manifest.
export const atlasRoot='/parsha-atlas/';
export const atlasLocales=['es','en','he'];
export const atlasModes=['reader','world'];
const known=(list,v)=>list.includes(v);
export const preferredLocale=(requested,available)=>available.includes(requested)?requested:available.includes('es')?'es':available[0];
export function atlasHref(lang,mode){
  if(!known(atlasLocales,lang)||!known(atlasModes,mode))throw new Error('Unknown Atlas destination');
  const q=new URLSearchParams({from:'parsha',lang});
  if(mode==='reader'){q.set('atlas','reader');q.set('entry','parsha:1');}
  return atlasRoot+'index.html?'+q;
}
export function verifiedLocales(release){
  if(release?.kind!=='emunah.parsha.atlas'||release.schema!==1||!Array.isArray(release.locales)||!/^sha256:[a-f0-9]{64}$/.test(release.revision||''))return [];
  return atlasLocales.filter(l=>release.locales.includes(l)&&atlasModes.every(m=>release.modes?.[m]?.includes(l)));
}
export async function readAtlasRelease(signal){
  try {
    const result=await fetch(atlasRoot+'release.json',{signal,cache:'no-cache',credentials:'same-origin'});
    if(!result.ok||!/^application\/json(?:;|$)/i.test(result.headers.get('content-type')||''))return [];
    return verifiedLocales(await result.json());
  }catch{return [];}
}
