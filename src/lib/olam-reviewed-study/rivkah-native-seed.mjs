// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/rivkah-native-seed-v1/sources.json', SHA='bc13773901c44be6974cfee6a79419d1dce4dff9eb1eb05b8033e786b887a71c', LIMIT=49728;
const REFERENCES=Object.freeze(["Genesis 24:17-22", "Genesis 24:54-60", "Genesis 24:61-67", "Genesis 25:20-23", "Genesis 25:24-34", "Genesis 26:6-11", "Genesis 27:5-13", "Genesis 27:14-17", "Genesis 27:42-46", "Or HaChaim on Genesis 24:18:1", "Or HaChaim on Genesis 24:18:2", "Rashi on Genesis 24:58:1", "Ramban on Genesis 25:22:1", "Ramban on Genesis 25:22:2", "Rashi on Genesis 25:22:3", "Rashi on Genesis 25:22:4", "Rashi on Genesis 25:22:5", "Sforno on Genesis 25:22:1", "Or HaChaim on Genesis 27:13:1", "Sforno on Genesis 27:13:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({'rivkah-torah-26-6-11':'Genesis 26:6-11','rivkah-torah-27-14-17':'Genesis 27:14-17'});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban','Or HaChaim'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitRivkah=(figure,selectedCharacterId)=>figure?.id==='rivkah'&&figure.name==='Rivkah'&&figure.archetypeId==='yitzchak-rivkah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='rivkah';
export async function readRivkahSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Rivkah source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==20||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==20||rows.filter(r=>r.kind==='torah').length!==9||rows.filter(r=>r.kind==='commentary').length!==11||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='rivkah'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![5,6].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^rivkah-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Rivkah source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchRivkahSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readRivkahSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadRivkahSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchRivkahSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Keep the catalogue's shared Yitzchak/Rivkah symbolic arc intact for group
// exploration, but do not present the other person's deeds as a memory of
// individual Rivkah. Even failure of the static source shard retains this
// narrow historical correction; otherwise the warmth and faculties are unchanged.
const RIVKAH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:5,label:'Chayei Sarah',beat:'Rivkah gives the servant water and proactively draws for his camels (Genesis 24:17–22), personally says “elekh” when asked if she will go (24:54–60), then travels by camel, asks who the approaching man is, covers herself and marries Yitzchak (24:61–67). The family’s parting blessing is spoken to her; consolation after his mother is Yitzchak’s, not a separately documented memory or mission of Rivkah. The Akeidah at Moriah is not an episode in which the Torah records Rivkah participating.'}),
 Object.freeze({parshaId:6,label:'Toldot',beat:'Yitzchak prays concerning his wife; Rivkah experiences the difficult pregnancy, questions her situation, and seeks Hashem; Hashem addresses her regarding two nations (Genesis 25:20–23). Later commentators read her question and seeking in distinct ways, not additional recorded personal testimony or present medical or personal crisis advice. Narrator states she loves Yaakov (25:24–34), without giving a private reason or making her an actor in the sons’ birthright sale. Yitzchak, not Rivkah, says she is his sister in Gerar (26:6–11); he reopens the earlier wells and his servants dig others (26:18–22). The shared well-digger and Gevurah image is an inner metaphor, not Rivkah’s historical well-digging experience. She states a plan, accepts the stated curse concern, prepares food and clothes Yaakov (27:5–17), then warns him of Esav’s threat and urges him to flee (27:42–46). The text does not disclose all her private motives, sanction deception as a rule, or say whether she saw him again.'})
]);
export function attachExplicitRivkahSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitRivkah(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:RIVKAH_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
