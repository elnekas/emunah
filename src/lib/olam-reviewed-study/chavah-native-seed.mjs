// Explicit individual Torah context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/chavah-native-seed-v1/torah.json', SHA='d307b9edb06655e73ea1c822f1f8b90ff631e989b86d12a909f3f8e1cd05af24', LIMIT=11979;
const REFERENCES=Object.freeze(["Genesis 2:21-25", "Genesis 3:1-5", "Genesis 3:6-13", "Genesis 3:16-21", "Genesis 4:1-2", "Genesis 4:25"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const editionAllowed=r=>r.id==='chavah-torah-3-1-5'?
 r.ref==='Genesis 3:1-5'&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.ref!=='Genesis 3:1-5';
export const isExplicitChavah=(figure,selectedCharacterId)=>figure?.id==='chavah'&&figure.name==='Chavah'&&figure.archetypeId==='adam-chavah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='chavah';
export async function readChavahTorahSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Chavah Torah corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==6||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==6||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='chavah'||r.kind!=='torah'||r.author!==null||r.parshaIds?.length!==1||r.parshaIds[0]!==1||
     !editionAllowed(r)||r.evidenceRole!=='narrative-context'||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^chavah-torah-/.test(r.id)))throw Error('Unexpected Chavah Torah scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchChavahTorahSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readChavahTorahSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadChavahTorahSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchChavahTorahSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
export function attachExplicitChavahSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitChavah(figure,selectedCharacterId)||!locked.has(corpus))return figure;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...figure,citationShelf:[...prior,...extra]}:figure;
}
