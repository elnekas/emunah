// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/bilam-native-seed-v1/sources.json', SHA='0b4d3f90f5a5eb1b67c680d29d95e885825c29c48152b3bb1e53df1066014bb1', LIMIT=67955;
const REFERENCES=Object.freeze(["Numbers 22:2-7", "Numbers 22:8-14", "Numbers 22:15-21", "Numbers 22:22-35", "Numbers 22:36-41", "Numbers 23:7-12", "Numbers 23:13-26", "Numbers 24:1-9", "Numbers 24:10-14", "Numbers 24:15-19", "Numbers 24:25", "Numbers 25:1-3", "Numbers 31:8", "Numbers 31:15-16", "Deuteronomy 23:4-6", "Rashi on Numbers 22:12:1", "Sforno on Numbers 22:12:1", "Rashi on Numbers 22:18:1", "Rashi on Numbers 22:18:2", "Rashi on Numbers 24:2:1", "Rashi on Numbers 24:2:2", "Rashi on Numbers 24:2:3"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"bilam-torah-numbers-22-2-7": "Numbers 22:2-7", "bilam-torah-numbers-22-15-21": "Numbers 22:15-21", "bilam-torah-numbers-22-36-41": "Numbers 22:36-41", "bilam-torah-numbers-23-13-26": "Numbers 23:13-26", "bilam-torah-numbers-24-10-14": "Numbers 24:10-14", "bilam-torah-numbers-24-15-19": "Numbers 24:15-19", "bilam-torah-numbers-24-25": "Numbers 24:25", "bilam-torah-numbers-25-1-3": "Numbers 25:1-3", "bilam-torah-numbers-31-8": "Numbers 31:8", "bilam-torah-numbers-31-15-16": "Numbers 31:15-16", "bilam-torah-deuteronomy-23-4-6": "Deuteronomy 23:4-6"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&(r.ref.startsWith('Rashi on Numbers ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization")&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :r.author==='Sforno'&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitBilam=(figure,selectedCharacterId)=>figure?.id==='bilam'&&figure.name==='Bilam'&&figure.archetypeId==='bilam-balak'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='bilam';
export async function readBilamSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Bilam source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==22||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==22||rows.filter(r=>r.kind==='torah').length!==15||rows.filter(r=>r.kind==='commentary').length!==7||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='bilam'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![40,42,49].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^bilam-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Bilam source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchBilamSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readBilamSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadBilamSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchBilamSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Correct individually selected Bilam's chronology and actual speaker only.
// Preserve the shared character's educational symbol, challenges and warm voice.
const BILAM_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:40,label:'Balak: summons and first dialogue',beat:'The narrator describes Balak’s fear and his request sent through the envoys to Bilam (Numbers 22:2–7). Bilam asks the envoys to remain and has a recorded exchange with Hashem, who tells him not to go or curse the people because they are blessed (22:8–12). Bilam reports that he was not permitted to go, and the envoys report his refusal to Balak (22:13–14). Distinguish each speaker and omitted words from later readings of motives. Rashi’s reconstructed dialogue and wasp analogy and Sforno’s harmful-gaze interpretation are distinct attributed readings, not first-person private memories or a method of cursing.'}),
 Object.freeze({parshaId:40,label:'Balak: second envoys and the journey',beat:'Balak sends more honored envoys. Bilam directly speaks of not being able to disobey Hashem even for a house full of silver and gold. Hashem’s later permission is conditional, and Bilam goes (Numbers 22:15–21). Rashi’s separate readings of wealth-related appetite and inability to undo blessings are attributed, not direct self-disclosure. The narrator describes the donkey seeing the angel first and Bilam mistreating her; the donkey and Bilam speak, the angel is revealed, and Bilam acknowledges wrongdoing and ignorance (22:22–35). The course’s donkey-as-warning is a symbolic application, not proof of specific private pride or a modern medical diagnosis. No justification of animal cruelty, practical supernatural harm, or current guarantee.'}),
 Object.freeze({parshaId:40,label:'Balak: meeting and first oracle',beat:'Balak meets Bilam and directly questions his delay and honor; Bilam directly declares he can say only what Hashem puts in his mouth (Numbers 22:36–41). The first oracle recalls Balak’s request and says he cannot curse those Hashem has not cursed, and includes the actual recorded wish to die the death of the upright. Balak protests the blessing; Bilam reiterates his limitation (23:7–12). The course contrasts lofty desire and conduct symbolically; do not invent further secret motives or promises of protection.'}),
 Object.freeze({parshaId:40,label:'Balak: second and third oracles',beat:'The second oracle gives the actual words contrasting Hashem with a man who lies or changes his mind, and Bilam says he cannot reverse the blessing; Balak responds and Bilam repeats that he must do what Hashem says (Numbers 23:13–26). Narrator later describes Bilam not seeking omens, seeing Israel dwelling by tribes and the spirit coming upon him, and his recorded Mah tovu oracle (24:1–9). Rashi’s distinct three-traits interpretation, tent-entrance privacy reading and attributed intention not to curse are later commentary; plain Torah does not specify all private motives or tent orientation. Preserve the course’s ethical inner-world lesson, not a modern actual curse or supernatural guarantee.'}),
 Object.freeze({parshaId:40,label:'Balak: final exchange, oracle and parting',beat:'Balak angrily responds to the three blessings and tells Bilam to go; Bilam directly reminds him of his stated limitation and announces the later oracle (Numbers 24:10–14). The star and scepter imagery in the fourth oracle belongs to the text’s ancient narrative and its literary/religious themes (24:15–19). Do not identify an unrecorded modern person or group, predict a current political event, assign a timetable, or advise violence; later attributed interpretations require distinct sources. Narrator says Bilam and Balak each went their way (24:25), not every event that happened thereafter.'}),
 Object.freeze({parshaId:40,label:'Balak: Peor narrative',beat:'Narrator describes Israel at Shittim, the daughters of Moab and attachment to Baal Peor (Numbers 25:1–3). Neither Bilam’s name nor an action or statement by him appears here. Moshe’s later attributed account in Matot is distinct. The course’s insight about inner appetite and boundaries is symbolic; do not put a secret strategy into Bilam’s voice, give methods of sexual manipulation or harm, or infer contemporary ethnic blame or health consequences.'}),
 Object.freeze({parshaId:42,label:'Matot: later narration and Moshe’s attribution',beat:'In the later historical Midian narrative, narrator includes Bilam son of Beor among those killed (Numbers 31:8). Moshe directly speaks in the later episode and attributes the Peor trespass to Bilam’s advice (31:15–16). This is Moshe’s reported later attribution, not an actual individually recorded Bilam plan, a first-person post-death memory, or a method to manipulate, coerce or harm others. Distinguish it from the earlier Peor narrative in which Bilam is not named and preserve ethical educational reflection; no contemporary ethnic or political targeting or inference from illness.'}),
 Object.freeze({parshaId:49,label:'Ki Teitzei: Moshe’s later Torah address',beat:'Moshe’s later address records an ancient legal and historical passage about Ammon and Moab, recalls the lack of bread and water and hiring of Bilam, and says Hashem turned the curse into blessing out of love (Deuteronomy 23:4–6, Hebrew numbering). This is Moshe’s later recorded speech, not Bilam’s first-person post-death explanation or modern ethnic identity, political prediction, marriage or religious-status ruling, or individual guarantee of safety. Practical current questions require qualified contextual guidance.'})
]);
export function attachExplicitBilamSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitBilam(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:BILAM_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
