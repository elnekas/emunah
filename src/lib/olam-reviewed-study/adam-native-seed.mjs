// Explicit individual Torah context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/adam-native-seed-v1/torah.json', SHA='23da528ff9a8ad7a46ee4962122bfb547f48527d7914f23f50b2c02e985a2684', LIMIT=12321;
const REFERENCES=Object.freeze(['Genesis 2:7-9','Genesis 2:15-17','Genesis 2:19-20','Genesis 2:21-25','Genesis 3:6-13','Genesis 3:16-21','Genesis 4:1-2','Genesis 4:25']);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
export const isExplicitAdam=(figure,selectedCharacterId)=>figure?.id==='adam'&&figure.name==='Adam'&&figure.archetypeId==='adam-chavah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='adam';
export async function readAdamTorahSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Adam Torah corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==8||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==8||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='adam'||r.kind!=='torah'||r.author!==null||r.parshaIds?.length!==1||r.parshaIds[0]!==1||
     r.license!=='Public Domain'||r.version!=='Tanach with Text Only'||r.evidenceRole!=='narrative-context'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^adam-torah-/.test(r.id)))throw Error('Unexpected Adam Torah scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchAdamTorahSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readAdamTorahSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadAdamTorahSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchAdamTorahSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
export function attachExplicitAdamSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitAdam(figure,selectedCharacterId)||!locked.has(corpus))return figure;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...figure,citationShelf:[...prior,...extra]}:figure;
}
