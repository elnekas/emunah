// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/yehudah-native-seed-v1/sources.json', SHA='a5036095266caead739b7547b96d76b3eaaf92314d43c97e9191325426a161d5', LIMIT=69737;
const REFERENCES=Object.freeze(["Genesis 29:35", "Genesis 37:18-25", "Genesis 37:26-28", "Genesis 38:1-11", "Genesis 38:12-23", "Genesis 38:24-26", "Genesis 38:27-30", "Genesis 43:8-10", "Genesis 44:14-17", "Genesis 44:18-29", "Genesis 44:30-34", "Genesis 45:1-5", "Genesis 46:28", "Genesis 49:8-12", "Rashi on Genesis 38:26:1", "Rashi on Genesis 38:26:2", "Rashi on Genesis 38:26:3", "Sforno on Genesis 38:26:1", "Or HaChaim on Genesis 43:9:1", "Rashi on Genesis 43:9:1", "Ramban on Genesis 44:18:3", "Rashi on Genesis 44:18:2", "Sforno on Genesis 44:18:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"yehudah-torah-29-35": "Genesis 29:35", "yehudah-torah-37-18-25": "Genesis 37:18-25", "yehudah-torah-38-1-11": "Genesis 38:1-11", "yehudah-torah-38-12-23": "Genesis 38:12-23", "yehudah-torah-38-27-30": "Genesis 38:27-30", "yehudah-torah-44-14-17": "Genesis 44:14-17", "yehudah-torah-44-18-29": "Genesis 44:18-29", "yehudah-torah-45-1-5": "Genesis 45:1-5", "yehudah-torah-46-28": "Genesis 46:28", "yehudah-torah-49-8-12": "Genesis 49:8-12"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban','Or HaChaim'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitYehudah=(figure,selectedCharacterId)=>figure?.id==='yehudah'&&figure.name==='Yehudah'&&figure.archetypeId==='yosef-yehudah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='yehudah';
export async function readYehudahSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Yehudah source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==23||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==23||rows.filter(r=>r.kind==='torah').length!==14||rows.filter(r=>r.kind==='commentary').length!==9||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='yehudah'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![7,9,10,11,12].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^yehudah-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Yehudah source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchYehudahSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readYehudahSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadYehudahSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchYehudahSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve shared Yosef/Yehudah symbolic teaching and original warm persona.
// Explicit individual Yehudah's factual arc must not borrow Yosef's life,
// the collective tribe's speech, or later commentators' private-motive claims.
const YEHUDAH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:7,label:'Vayetzei (birth and name)',beat:'Narrator reports Leah bearing Yehudah, with Leah’s actual words of gratitude to Hashem giving him his name (Genesis 29:35). This is his mother’s speech and narratorial birth context, not Yehudah’s remembered words or unrecorded motive.'}),
 Object.freeze({parshaId:9,label:'Vayeshev (sale)',beat:'The brothers conspire against Yosef. Reuven objects and the narrator gives Reuven’s rescue intention; the brothers put Yosef in the pit and see a caravan (Genesis 37:18–25). Yehudah himself asks what profit there is in killing their brother and concealing his blood, proposes selling him, and says let our hand not be upon him because he is our brother (37:26–27). The brothers listen and the narrator recounts drawing Yosef out and sale to Ishmaelites with Midianite traders in the sequence (37:28); the precise subjects of all verbs are interpreted differently. Do not assign Reuven’s intention to Yehudah or describe his proposal as morally exonerating; it enables injustice. Yosef’s life in Egypt, coat/dreams and later conduct are Yosef’s, not Yehudah’s. Distinguish historical narrative from any contemporary counsel; no endorsement of abuse or sale.'}),
 Object.freeze({parshaId:9,label:'Vayeshev (Tamar and responsibility)',beat:'Narrator records Yehudah’s descent, his family, sons Er, Onan and Shelah, marriage of Tamar to Er and the sons’ deaths; Yehudah tells Tamar to wait for Shelah, and narrator states fear the son would also die (Genesis 38:1–11). Tamar sees Shelah grown and not given to her; the text records her changing clothing and encounter with Yehudah, who does not recognize her, and the pledge of seal, cords and staff; he sends the kid through his friend but she is not found (38:12–23). The accusation against Tamar and Yehudah’s ancient punitive order are narrated, then Tamar sends his tokens and asks him to recognize them; Yehudah directly acknowledges tzedakah mimeni and his own failure to give her to Shelah (38:24–26). Do not excuse harmful acts or infer either person’s unstated motive beyond the account. Later Rashi and Sforno have distinct attributed readings, including the heavenly voice tradition, not independently recorded Torah speech or current relationship/legal advice. Narrator reports Tamar’s twins Peretz and Zerach and the scarlet thread episode (38:27–30), not additional firsthand speech by Yehudah.'}),
 Object.freeze({parshaId:10,label:'Miketz',beat:'Yehudah directly undertakes personal surety to his father for Binyamin’s return, with his recorded words about returning him and bearing accountability if he fails (Genesis 43:8–10). Reuven’s earlier proposal is not his; Rashi’s return-alive emphasis and Or HaChaim’s attributed world-to-come reading are interpretations, not a modern guarantee. In Yosef’s house, Yehudah speaks on behalf of his brothers after the cup episode, saying what can they say or justify and offering all as servants; the ruler responds that only the one with the cup will stay and the others may go in peace (44:14–17). Do not claim Yehudah stole the cup or conclusively know the unstated scope of the iniquity he mentioned.'}),
 Object.freeze({parshaId:11,label:'Vayigash',beat:'Yehudah approaches the Egyptian ruler, not yet recognizing him as Yosef, and asks that the ruler not be angry. His direct address recounts earlier exchanges with their father and the ruler, with embedded words and beliefs belonging to the respective speakers (Genesis 44:18–29). He describes the father’s bond with Binyamin, repeats his personal pledge and directly offers himself in the boy’s place (44:30–34). This demonstrates the narrative change in recorded choices and accountable action, not a verified unspoken confession or a command to surrender one’s safety today. Rashi, Sforno and Ramban read the approach distinctly, including firmness, appeal and reverence. Yosef then reveals himself and speaks about sending to preserve life (45:1–5); those are Yosef’s words, not Yehudah’s or a justification of the prior harm. Yaakov sends Yehudah ahead to Yosef toward Goshen (46:28); later study-place interpretation is attributed, not an explicit Torah conversation.'}),
 Object.freeze({parshaId:12,label:'Vayechi (Yaakov’s blessing)',beat:'Yaakov directly addresses Yehudah with brothers acknowledging him, the lion, scepter and other blessing imagery (Genesis 49:8–12). This is his father’s speech, not Yehudah’s own prophecy or independently documented response. The tribe, later royal lineage and inner-world Malchut symbolism are interpretive legacy rather than firsthand biography, and do not rank present ethnic groups or guarantee a modern outcome.'})
]);
export function attachExplicitYehudahSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitYehudah(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:YEHUDAH_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
