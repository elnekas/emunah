// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/esav-native-seed-v1/sources.json', SHA='e019b80448d2d41fbcebe9c43c4712f446f3fd4990fbbd9e7925ce614d02be10', LIMIT=57513;
const REFERENCES=Object.freeze(["Genesis 25:19-23", "Genesis 25:24-34", "Genesis 26:34-35", "Genesis 27:1-5", "Genesis 27:30-40", "Genesis 27:41-45", "Genesis 28:6-9", "Genesis 32:4-9", "Genesis 33:1-11", "Genesis 33:12-16", "Genesis 35:27-29", "Genesis 36:1-8", "Rashi on Genesis 25:32:1", "Sforno on Genesis 25:32:1", "Rashi on Genesis 33:4:1", "Rashi on Genesis 33:4:2", "Sforno on Genesis 33:4:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"esav-torah-25-19-23": "Genesis 25:19-23", "esav-torah-26-34-35": "Genesis 26:34-35", "esav-torah-27-1-5": "Genesis 27:1-5", "esav-torah-27-41-45": "Genesis 27:41-45", "esav-torah-28-6-9": "Genesis 28:6-9", "esav-torah-32-4-9": "Genesis 32:4-9", "esav-torah-33-12-16": "Genesis 33:12-16", "esav-torah-35-27-29": "Genesis 35:27-29", "esav-torah-36-1-8": "Genesis 36:1-8"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :r.author==='Sforno'&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitEsav=(figure,selectedCharacterId)=>figure?.id==='esav'&&figure.name==='Esav'&&figure.archetypeId==='yaakov-esav'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='esav';
export async function readEsavSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Esav source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==17||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==17||rows.filter(r=>r.kind==='torah').length!==12||rows.filter(r=>r.kind==='commentary').length!==5||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='esav'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![6,8].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^esav-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Esav source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchEsavSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readEsavSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadEsavSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchEsavSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve the shared Yaakov/Esav inner-world teaching and original warm
// persona traits. Correct only explicit individual Esav's history, not
// Yaakov's ladder, Lavan household, wrestling, renaming or descendants.
const ESAV_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:6,label:'Toldot (birth and birthright)',beat:'Narrator describes Yitzchak and Rivkah, her conception, the children struggling in her womb and Hashem’s answer to Rivkah about two peoples and elder/younger (Genesis 25:19–23); this is her experience and Divine words, not Esav’s infant memory or modern ethnic classification. Narrator gives Esav’s birth, reddish hairy appearance, Yaakov holding his heel; Esav becomes a skilled hunter and man of the field, Yaakov dwells in tents, with differing parental love (25:24–28). Esav returns tired, asks Yaakov for the red food and says he is going to die; Yaakov proposes the birthright sale, requests an oath, Esav agrees and the narrator describes the sale, food and Esav’s despising the birthright (25:29–34). Rashi’s firstborn-service dialogue and Sforno’s exhaustion reading are later distinct interpretations, not additional recorded speech, diagnosis or proof of actual imminent death. Appearance/appetite and the inner-world symbolic reading do not measure human dignity.'}),
 Object.freeze({parshaId:6,label:'Toldot (blessing and family)',beat:'Narrator records Esav’s marriages to Yehudit and Basmat (Genesis 26:34–35) and parents’ bitterness; do not invent their private motives or judge modern communities by ancestry. Yitzchak calls Esav and asks him for favorite food before blessing him; Esav goes to hunt while Rivkah hears (27:1–5). Esav returns after Yaakov received the blessing, brings food, identifies himself, cries and asks his father for a blessing. Esav’s complaint about losing birthright and blessing is his reported perspective; the prior oath and sale are separately recorded (27:30–38). Yitzchak’s subsequent blessing includes sword, service and the yoke (27:39–40); his words are not Esav’s own forecast or present advice to endorse violence or bondage. Narrator reports Esav’s enmity toward Yaakov and reported words about killing; Rivkah hears and directs Yaakov to flee (27:41–45). Do not justify that threat or invent additional actions. Esav sees that Canaanite wives displease his father, observes the blessing and Yaakov’s instructions, and takes Machalat daughter of Yishmael (28:6–9). This is recorded perception/action, not further known private strategy; later wife names are distinct textual accounts.'}),
 Object.freeze({parshaId:8,label:'Vayishlach (meeting)',beat:'Yaakov sends messengers to Esav in Seir, and they report Esav coming with four hundred men; Yaakov, not Esav, is described as frightened and distressed (Genesis 32:4–9). The group’s purpose or Esav’s private intention is not established. Yaakov arranges his household and bows seven times; Esav runs to Yaakov, embraces and kisses him and both weep (33:1–4). Rashi explains compassion and reports differing readings of the marked kiss, including one not wholeheartedly and Rabbi Shimon’s wholehearted-in-that-moment reading; Sforno interprets the change of heart. These are distinct attributed readings, not a modern blanket claim of hatred about any people, an instruction to submit or an independently recorded inner confession. Esav asks about the family and company, initially declines the gift, then accepts after Yaakov insists (33:5–11). Esav offers to travel together and later leave companions; Yaakov replies about his children and flocks and declines; narrator says Esav heads to Seir (33:12–16). Do not assert a specific later visit, permanent reconciliation or a hidden motive. Neither scene requires present-day reconciliation with an unsafe person.'}),
 Object.freeze({parshaId:8,label:'Vayishlach (family and legacy)',beat:'Narrator reports Yitzchak’s death and Esav and Yaakov burying their father (Genesis 35:27–29), not either brother’s recorded confession or own death. Genesis36:1–8 identifies individual Esav as Edom in the ancient family account, gives wife and son names and reports his move away with household/property to Seir because holdings were too great to dwell together. Keep the different wife names in the earlier and later records exact; any harmonization is an attributed interpretation, not invented. Yaakov’s ladder, Lavan experience, wrestling and Yisrael name are Yaakov’s biography. Later descendants, Edom imagery and symbolic shadow teaching are not Esav’s firsthand memory and never modern racial, national, ethnic or religious mapping, collective hatred or judgment of human worth.'})
]);
export function attachExplicitEsavSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitEsav(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:ESAV_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
