// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/sarah-native-seed-v1/sources.json', SHA='dddf1c3b7366fe75ea9a6d8ab96955568133f875f12665f663e0ec78d57c484f', LIMIT=44644;
const REFERENCES=Object.freeze(["Genesis 12:4-6", "Genesis 16:1-6", "Genesis 17:15-21", "Genesis 18:6-8", "Genesis 18:9-15", "Genesis 21:1-7", "Genesis 21:8-13", "Genesis 23:1", "Genesis 23:2-4", "Ramban on Genesis 16:2:1", "Rashi on Genesis 16:2:2", "Rashi on Genesis 16:2:3", "Sforno on Genesis 16:2:1", "Ramban on Genesis 16:6:1", "Rashi on Genesis 18:12:1", "Sforno on Genesis 18:12:1", "Rashi on Genesis 21:6:1", "Sforno on Genesis 21:6:1", "Rashi on Genesis 21:10:1", "Sforno on Genesis 21:10:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({'sarah-torah-18-6-8':'Genesis 18:6-8','sarah-torah-23-1':'Genesis 23:1'});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitSarah=(figure,selectedCharacterId)=>figure?.id==='sarah'&&figure.name==='Sarah'&&figure.archetypeId==='avraham-sarah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='sarah';
export async function readSarahSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Sarah source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==20||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==20||rows.filter(r=>r.kind==='torah').length!==9||rows.filter(r=>r.kind==='commentary').length!==11||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='sarah'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![3,4,5].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^sarah-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Sarah source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchSarahSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readSarahSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadSarahSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchSarahSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// The catalogue groups Avraham and Sarah's symbolic arc. Keep it intact for
// group exploration, but give the explicit individual Sarah a faithful arc
// even if her static reading shard cannot load. This changes no other field,
// role or narrative reader, and never takes someone else's scene as her memory.
const SARAH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:3,label:'Lech-Lecha',beat:'Sarai travels with Avram to Canaan (Genesis 12:4–6), proposes Hagar amid barrenness and later treats her harshly (16:1–6; distinguish Ramban’s later critique). Hashem announces her renamed identity and future son to Avraham (17:15–21); Avraham, not Sarah, laughs there. She is not the recorded recipient of Avram’s separate revelations.'}),
 Object.freeze({parshaId:4,label:'Vayera',beat:'Avraham asks Sarah to prepare cakes for visitors (Genesis 18:6–8); it is Avraham who runs and serves. Sarah listens at the tent, laughs inwardly and denies it from fear (18:9–15). Hashem fulfills the promise; she gives birth and directly expresses laughter and wonder (21:1–7). She speaks of the inheritance conflict (21:8–13). The Sodom intercession belongs to Avraham; the Akeidah scene does not record Sarah participating. Do not claim these as her personal recollections.'}),
 Object.freeze({parshaId:5,label:'Chayei Sarah',beat:'The narrator gives Sarah’s lifespan and death in Hebron (Genesis 23:1–2); Avraham mourns and seeks a burial holding (23:2–4). Her legacy is commemorated by the family. Do not invent post-death speech, claim she secured the burial site, or present subsequent events as her memories.'})
]);
export function attachExplicitSarahSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitSarah(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:SARAH_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
