// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/yehoshua-native-seed-v1/sources.json', SHA='c355cda77a00abe550c3785b9cb65ca3136bdfd33c84c778f44c2f9d51a45c41', LIMIT=52854;
const REFERENCES=Object.freeze(["Exodus 17:9-14", "Exodus 24:12-14", "Exodus 32:15-18", "Exodus 33:11", "Numbers 11:26-29", "Numbers 13:8", "Numbers 13:16", "Numbers 14:6-9", "Numbers 14:36-38", "Numbers 27:15-23", "Deuteronomy 3:21-22", "Deuteronomy 31:7-8", "Deuteronomy 31:23", "Deuteronomy 34:9", "Rashi on Numbers 13:16:1", "Sforno on Numbers 13:16:1", "Rashi on Numbers 27:18:3", "Sforno on Numbers 27:18:1", "Rashi on Deuteronomy 31:7:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"yehoshua-torah-exodus-24-12-14": "Exodus 24:12-14", "yehoshua-torah-exodus-32-15-18": "Exodus 32:15-18", "yehoshua-torah-numbers-11-26-29": "Numbers 11:26-29", "yehoshua-torah-numbers-13-8": "Numbers 13:8", "yehoshua-torah-numbers-13-16": "Numbers 13:16", "yehoshua-torah-numbers-14-36-38": "Numbers 14:36-38", "yehoshua-torah-deuteronomy-3-21-22": "Deuteronomy 3:21-22", "yehoshua-torah-deuteronomy-31-23": "Deuteronomy 31:23", "yehoshua-torah-deuteronomy-34-9": "Deuteronomy 34:9"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&((r.ref.startsWith('Rashi on Deuteronomy ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934")||(r.ref.startsWith('Rashi on Numbers ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization"))&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :r.author==='Sforno'&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitYehoshua=(figure,selectedCharacterId)=>figure?.id==='yehoshua'&&figure.name==='Yehoshua bin Nun'&&figure.archetypeId==='yehoshua'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&['yehoshua','yehoshua bin nun'].includes(selectedCharacterId.toLowerCase());
export async function readYehoshuaSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Yehoshua source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==19||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==19||rows.filter(r=>r.kind==='torah').length!==14||rows.filter(r=>r.kind==='commentary').length!==5||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='yehoshua'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![16,18,21,36,37,41,44,52,54].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^yehoshua-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Yehoshua source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchYehoshuaSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readYehoshuaSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadYehoshuaSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchYehoshuaSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve the teaching's symbolic leadership and warm character identity.
// Correct only the explicitly registered Yehoshua bin Nun narrative, using
// distinct parsha stages and distinguishing later interpretation and speech.
const YEHOSHUA_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:16,label:'Beshalach',beat:'The ancient Exodus account records Moshe’s instruction to Yehoshua and narrator’s account of Yehoshua carrying it out in the conflict involving Amalek (Exodus 17:9–14). Moshe, Aharon and Chur have distinct narrated roles; Hashem addresses Moshe about remembrance. No direct Yehoshua private speech or complete motive is recorded. Keep historical and symbolic context, not tactics, advice for violence or hatred, or claims that an ancient group maps to any modern person or ethnicity.'}),
 Object.freeze({parshaId:18,label:'Mishpatim',beat:'Hashem calls Moshe to the mountain to receive the tablets; narrator says Moshe and his attendant Yehoshua rise, and states Moshe ascends (Exodus 24:12–14). Moshe’s words to elders and the Divine speech are not Yehoshua’s words; no independent record of his precise location, private feelings or sharing Moshe’s revelation.'}),
 Object.freeze({parshaId:21,label:'Ki Tisa',beat:'As Moshe descends carrying the tablets, Yehoshua hears the people and directly describes a sound of war; Moshe answers differently (Exodus 32:15–18). Distinguish his recorded observation from Moshe’s reply and later calf discovery. Narrator later describes Hashem speaking face to face with Moshe, Moshe returning to camp, and his young attendant Yehoshua not departing from the tent (33:11). The prophetic speech is Moshe’s, not a claim that Yehoshua had Moshe’s unique level or received that dialogue, and his narrated devotion does not establish every private thought.'}),
 Object.freeze({parshaId:36,label:'Beha’alotcha',beat:'Narrator describes Eldad and Medad prophesying in the camp and a youth reporting it; Yehoshua directly asks his master Moshe to restrain them, and Moshe asks whether he is zealous for him and expresses the wish that all Hashem’s people were prophets (Numbers 11:26–29). Distinguish direct words from any later account of motives; not proof of private jealousy or a rule to suppress others, and no present guarantee of revelation.'}),
 Object.freeze({parshaId:37,label:'Shelach',beat:'The list names Hoshea bin Nun from Ephraim, and narrator reports Moshe calling him Yehoshua (Numbers 13:8,16). Rashi’s specific protective-prayer explanation and Sforno’s distinct honor and being saved/helping others explanation are attributed readings, not an actual recorded prayer or promised rescue to modern people. Narrator reports Yehoshua and Calev tearing their garments; they jointly address the people about the good land and confidence in Hashem (14:6–9), with plural speech not individually assigned to Yehoshua. Later narrator describes Yehoshua and Calev surviving among the explorers (14:36–38). No invented private fearlessness, modern ethnic targeting, political/military instruction, or claim that present illness/death means wrongdoing.'}),
 Object.freeze({parshaId:41,label:'Pinchas',beat:'Moshe directly asks Hashem to appoint a leader for the congregation; Hashem names Yehoshua, a person with spirit in him, commands the appointment and transfer of some honor with Elazar and the congregation present, and narrator reports Moshe laying hands upon Yehoshua (Numbers 27:15–23). Rashi’s different-spirits leadership teaching and Sforno’s preparedness for wisdom/light are distinct attributed readings. The educational candle metaphor is symbolic, not direct Torah speech, private mystical experience or a contemporary authorization or guarantee of political or ritual authority.'}),
 Object.freeze({parshaId:44,label:'Devarim (Moshe’s retrospective charge)',beat:'Moshe recounts charging Yehoshua to remember what he had seen and not be afraid (Deuteronomy 3:21–22). These are Moshe’s retrospective words, not Yehoshua’s actual reply or a guarantee for any present plan; keep the ancient narrative distinct from contemporary political, territorial or military advice.'}),
 Object.freeze({parshaId:52,label:'Vayeilech',beat:'Moshe directly tells Yehoshua before the people to be strong and courageous, to come with the people and cause them to inherit the land (Deuteronomy 31:7–8). The later Divine commission uses the wording that he will bring the people (31:23). Rashi attributes a contrast about counsel and singular leadership and uses historically forceful rabbinic imagery; it is not modern advice for violence, abusive discipline or overriding consent. Distinguish Moshe’s and the Divine words and their particular context from Yehoshua’s undocumented personal reaction or a modern guarantee of protection.'}),
 Object.freeze({parshaId:54,label:'Vezot Haberacha',beat:'The Torah narrator says Yehoshua bin Nun was filled with a spirit of wisdom because Moshe had laid his hands upon him, and the Israelites listened to him (Deuteronomy 34:9). This is the Torah’s closing narrated role transition, not direct Yehoshua speech, a claim of Moshe’s prophetic level or a record of subsequent events from the Book of Joshua. Keep later lineage of leadership and symbolic teaching distinct from verified biography.'})
]);
export function attachExplicitYehoshuaSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitYehoshua(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:YEHOSHUA_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
