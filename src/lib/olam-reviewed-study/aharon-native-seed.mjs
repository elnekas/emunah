// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/aharon-native-seed-v1/sources.json', SHA='68029de01d221ffbc23f1cde6c80bd0381cced3c159997deee416421d7105d43', LIMIT=76305;
const REFERENCES=Object.freeze(["Exodus 4:10-16", "Exodus 4:27-31", "Exodus 7:1-7", "Exodus 7:8-12", "Exodus 17:10-12", "Exodus 28:1-4", "Exodus 32:1-5", "Exodus 32:21-24", "Leviticus 8:1-13", "Leviticus 9:22-24", "Leviticus 10:1-3", "Leviticus 10:16-20", "Numbers 6:22-27", "Numbers 8:1-4", "Numbers 12:1-8", "Numbers 12:9-15", "Numbers 17:9-15", "Numbers 17:20-24", "Numbers 20:7-13", "Numbers 20:22-29", "Ramban on Exodus 4:14:1", "Rashi on Exodus 4:14:3", "Rashi on Exodus 32:2:1", "Rashi on Leviticus 10:3:2", "Rashi on Numbers 8:2:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"aharon-torah-exodus-4-27-31": "Exodus 4:27-31", "aharon-torah-exodus-7-1-7": "Exodus 7:1-7", "aharon-torah-exodus-17-10-12": "Exodus 17:10-12", "aharon-torah-exodus-32-21-24": "Exodus 32:21-24", "aharon-torah-leviticus-8-1-13": "Leviticus 8:1-13", "aharon-torah-leviticus-9-22-24": "Leviticus 9:22-24", "aharon-torah-leviticus-10-16-20": "Leviticus 10:16-20", "aharon-torah-numbers-6-22-27": "Numbers 6:22-27", "aharon-torah-numbers-8-1-4": "Numbers 8:1-4", "aharon-torah-numbers-12-9-15": "Numbers 12:9-15", "aharon-torah-numbers-20-22-29": "Numbers 20:22-29"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&(((r.ref.startsWith('Rashi on Exodus ')||r.ref.startsWith('Rashi on Leviticus '))&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934")||(r.ref.startsWith('Rashi on Numbers ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization"))&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :r.author==='Ramban'&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitAharon=(figure,selectedCharacterId)=>figure?.id==='aharon'&&figure.name==='Aharon HaKohen'&&figure.archetypeId==='aharon'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&['aharon','aharon hakohen'].includes(selectedCharacterId.toLowerCase());
export async function readAharonSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Aharon source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==25||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==25||rows.filter(r=>r.kind==='torah').length!==20||rows.filter(r=>r.kind==='commentary').length!==5||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='aharon'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![13,14,16,20,21,25,26,35,36,38,39].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^aharon-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Aharon source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchAharonSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readAharonSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadAharonSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchAharonSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve the teaching's symbolic peacemaking and warm character identity.
// Correct only explicitly registered Aharon biography and the one inherited
// shadow phrase that made Rashi's attributed motive sound like plain fact.
const AHARON_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:13,label:'Shemot',beat:'Hashem tells Moshe that his brother Aharon speaks well, will come to meet him and rejoice in his heart, and will speak to the people for him (Exodus 4:10–16). Narrator later records Aharon meeting and kissing Moshe and speaking the words to the people (4:27–31). Rashi connects the joy to the breastpiece and Ramban elaborates loving willingness rather than envy. These are distinct later attributed readings, not Aharon’s recorded interior monologue or proof of the absence of every human struggle.'}),
 Object.freeze({parshaId:14,label:'Vaera',beat:'Hashem directs Moshe regarding Aharon’s role as his prophet or spokesperson to Pharaoh, and narrator gives their ages and reports their obedience (Exodus 7:1–7). The sign of the staff before Pharaoh is an ancient narrated event; Aharon casts his staff and the narrator distinguishes Pharaoh’s magicians and the two brothers’ roles (7:8–12). Do not claim Moshe is literally Divine or invent Aharon’s inner thoughts or modern prophetic authority.'}),
 Object.freeze({parshaId:16,label:'Beshalach',beat:'In the ancient account involving Amalek, narrator describes Aharon and Chur supporting Moshe’s heavy hands on either side; Yehoshua has a different role (Exodus 17:10–12). Distinguish the narrated joint support and its educational symbolism from an undocumented Aharon statement, practical combat or violent advice, or mapping ancient Amalek onto modern ethnicity or persons.'}),
 Object.freeze({parshaId:20,label:'Tetzaveh',beat:'Hashem instructs Moshe regarding Aharon and his sons as priests and the making of Aharon’s holy garments, including the breastpiece, ephod and other pieces (Exodus 28:1–4). The user’s image of carrying others over the heart is symbolic teaching supported by the associated garment tradition; do not imply this is a narrated action before the actual inauguration or a present authorization of priestly office.'}),
 Object.freeze({parshaId:21,label:'Ki Tisa',beat:'The Torah recounts the crowd’s demand, Aharon asking for earrings and narrator describing his shaping the calf; he builds an altar and announces a festival for Hashem (Exodus 32:1–5). Later Moshe asks him about the event and Aharon gives his own recorded account (32:21–24), distinct from the narration. Rashi’s hope of delay until Moshe returns is a separately attributed interpretation, not a literally recorded motive or blanket absolution. Educational reflection on boundaries must not justify manipulation.'}),
 Object.freeze({parshaId:25,label:'Tzav',beat:'Hashem instructs Moshe to assemble Aharon and his sons for the inauguration. Narrator describes Moshe washing, clothing and anointing Aharon and dressing his sons (Leviticus 8:1–13). Distinguish Moshe’s acts and Divine words from Aharon’s own voice, and keep ancient ritual narration separate from contemporary priestly authority or practical instructions.'}),
 Object.freeze({parshaId:26,label:'Shemini',beat:'Narrator describes Aharon raising his hands and blessing the people, then Moshe and Aharon together blessing them (Leviticus 9:22–24). In the following narrative Nadav and Avihu die, Moshe addresses Aharon, and Aharon is described as silent (10:1–3). Rashi’s explanation of reward for silence is attributed; silence does not prove absence of pain or require other mourners to conceal grief. Aharon later actually responds to Moshe about the sin offering and the events of that day, and Moshe hears him (10:16–20). Do not attribute all priestly acts to Aharon alone or merge separate narrative scenes.'}),
 Object.freeze({parshaId:35,label:'Naso',beat:'Hashem gives Moshe the priestly blessing instruction for Aharon and his sons, including the three blessing formulas and the statement that Hashem blesses Israel (Numbers 6:22–27). These are prescribed words in the Divine instruction, not a transcript of Aharon speaking them on another occasion, a current ritual authorization or a promised personal medical outcome.'}),
 Object.freeze({parshaId:36,label:'Beha’alotcha',beat:'Hashem gives Moshe the instruction to convey to Aharon concerning the seven Menorah lamps; narrator says Aharon did so (Numbers 8:1–4). Rashi’s interpretation of his disappointment at the princes’ dedication and reassurance about the lamps is later attributed, not directly recorded interior speech. The steady-flame image is the course’s inner teaching. Later narrator records Miriam and Aharon’s joint statement regarding Moshe, Divine correction, Aharon’s plea to Moshe after Miriam’s condition and Moshe’s prayer (Numbers 12:1–15). Distinguish each speaker, and do not infer hidden motives, present racial judgments, diagnoses, medical advice or guarantees.'}),
 Object.freeze({parshaId:38,label:'Korach',beat:'Moshe instructs Aharon during the outbreak, and narrator describes Aharon standing between the dead and living with incense and the plague halting (Numbers 17:9–15, Hebrew numbering). Narrator later describes Moshe seeing that Aharon’s staff of Levi has budded, flowered and produced almonds (17:20–24). These are distinct ancient narrated episodes, not Aharon’s recorded medical teaching, guaranteed healing or a contemporary priestly authorization.'}),
 Object.freeze({parshaId:39,label:'Chukat',beat:'Hashem instructs Moshe to gather the congregation with Aharon and address the rock. Narrator gives Moshe’s speech and action, and Hashem addresses both Moshe and Aharon about the outcome (Numbers 20:7–13); the text does not specify a separate striking action by Aharon or settle every explanation of the offense. Later Hashem addresses them at Mount Hor, Moshe transfers the garments to Elazar, and narrator reports Aharon’s death, Moshe and Elazar descending, and the people mourning (20:22–29). Do not invent Aharon’s private guilt, first-person post-death memories, or a medical explanation or present principle of punishment.'})
]);
const AHARON_SHADOW='Over-accommodating anxious crowds in panic is the inner teaching about boundaries. The Torah narrates Aharon’s role in the calf; Rashi’s explanation of trying to delay until Moshe returned is an attributed reading, not an independently recorded private motive or blanket absolution.';
export function attachExplicitAharonSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitAharon(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:AHARON_TRAJECTORY,shadow:AHARON_SHADOW};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
