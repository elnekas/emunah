// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/yitzchak-native-seed-v1/sources.json', SHA='98171e8e2cb66e4b6862fa348bd07cc51792c376daa869ca0c116326a9534b3a', LIMIT=57555;
const REFERENCES=Object.freeze(["Genesis 21:1-7", "Genesis 22:6-9", "Genesis 22:10-14", "Genesis 24:61-67", "Genesis 25:20-23", "Genesis 25:24-34", "Genesis 26:1-5", "Genesis 26:6-11", "Genesis 26:17-22", "Genesis 26:26-31", "Genesis 27:18-29", "Genesis 27:30-40", "Genesis 28:1-5", "Genesis 35:27-29", "Rashi on Genesis 24:63:1", "Sforno on Genesis 24:63:1", "Ramban on Genesis 27:33:1", "Rashi on Genesis 27:33:4", "Sforno on Genesis 27:33:2"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"yitzchak-torah-22-10-14": "Genesis 22:10-14", "yitzchak-torah-26-1-5": "Genesis 26:1-5", "yitzchak-torah-26-6-11": "Genesis 26:6-11", "yitzchak-torah-27-18-29": "Genesis 27:18-29", "yitzchak-torah-28-1-5": "Genesis 28:1-5", "yitzchak-torah-35-27-29": "Genesis 35:27-29"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitYitzchak=(figure,selectedCharacterId)=>figure?.id==='yitzchak'&&figure.name==='Yitzchak'&&figure.archetypeId==='yitzchak-rivkah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='yitzchak';
export async function readYitzchakSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Yitzchak source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==19||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==19||rows.filter(r=>r.kind==='torah').length!==14||rows.filter(r=>r.kind==='commentary').length!==5||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='yitzchak'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![4,5,6,8].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^yitzchak-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Yitzchak source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchYitzchakSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readYitzchakSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadYitzchakSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchYitzchakSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// The shared Yitzchak/Rivkah inner arc remains in the common catalogue.
 // Individual Yitzchak's ordinary chat keeps his existing warmth/symbolic
 // faculties, but not Rivkah's own historical acts or invented personal memories.
const YITZCHAK_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:4,label:'Vayera',beat:'The narrator records Yitzchak’s birth and parental actions (Genesis 21:1–7), not his own infancy recollection. In the Akeidah narrative he asks Avraham where the lamb is; Avraham responds, walks with him and binds him (22:6–9). The angel stops Avraham, who offers a ram instead (22:10–14). The Torah does not record Yitzchak’s private feelings or independent words of consent. The inner awe/restraint motif is symbolic interpretation, not a firsthand claim or example of harming oneself or others.'}),
 Object.freeze({parshaId:5,label:'Chayei Sarah',beat:'Yitzchak goes out lasuach in the field toward evening, encounters the returning party, marries and loves Rivkah, and the narrator says he is consoled after his mother (Genesis 24:61–67). Later commentators Rashi and Sforno read lasuach as prayer; do not invent the prayer’s words. Rivkah’s water drawing and decision to go are her own distinct actions, not Yitzchak’s recollection of having done them.'}),
 Object.freeze({parshaId:6,label:'Toldot',beat:'Yitzchak entreats Hashem concerning his wife, who conceives; Hashem’s two-nations message is addressed to Rivkah (Genesis 25:20–23). Narrator states he loves Esav, without supplying arbitrary motives (25:24–34). In the famine Hashem tells Yitzchak not to go down to Egypt (26:1–5); he gives the sister explanation in Gerar (26:6–11). He reopens Avraham’s old wells; his servants dig others, the narration returns to his singular movement/digging at Rechovot; he says Hashem has made room for them (26:17–22). He asks former antagonists about their return, then makes a feast and oath of peace (26:26–31). In the first blessing narrative he hears Yaakov’s voice but does not recognize him (27:18–29) and later trembles and confirms the blessing, with commentators explaining differently why (27:30–40). He knowingly addresses a later blessing to Yaakov and sends him away at the end of Toldot (28:1–5). No invented prior recognition or private regret.'}),
 Object.freeze({parshaId:8,label:'Vayishlach',beat:'The narrator records Yaakov coming to his father, Yitzchak’s lifespan of 180 years, his death and burial by both sons (Genesis 35:27–29). This is family legacy context, not a first-person recollection of his death or events afterward.'})
]);
export function attachExplicitYitzchakSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitYitzchak(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:YITZCHAK_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
