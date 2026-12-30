// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/miriam-native-seed-v1/sources.json', SHA='c464bd36de7393dc639456dc6fe1f08a8348177c7fde1be5da204111a340c975', LIMIT=44055;
const REFERENCES=Object.freeze(["Exodus 2:1-10", "Exodus 15:20-21", "Numbers 12:1-8", "Numbers 12:9", "Numbers 12:10-15", "Numbers 20:1-2", "Numbers 26:59", "Deuteronomy 24:8", "Deuteronomy 24:9", "Ramban on Exodus 15:20:1", "Rashi on Exodus 15:20:1", "Rashi on Exodus 15:20:3", "Rashi on Numbers 12:1:2", "Rashi on Numbers 12:15:1", "Sforno on Numbers 12:15:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"miriam-torah-exodus-2-1-10": "Exodus 2:1-10", "miriam-torah-numbers-12-9": "Numbers 12:9", "miriam-torah-numbers-20-1-2": "Numbers 20:1-2", "miriam-torah-numbers-26-59": "Numbers 26:59", "miriam-torah-deuteronomy-24-8": "Deuteronomy 24:8"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&((r.ref.startsWith('Rashi on Exodus ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934")||(r.ref.startsWith('Rashi on Numbers ')&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization"))&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitMiriam=(figure,selectedCharacterId)=>figure?.id==='miriam'&&figure.name==='Miriam HaNeviah'&&figure.archetypeId==='miriam'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&['miriam','miriam haneviah'].includes(selectedCharacterId.toLowerCase());
export async function readMiriamSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Miriam source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==15||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==15||rows.filter(r=>r.kind==='torah').length!==9||rows.filter(r=>r.kind==='commentary').length!==6||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='miriam'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![13,16,36,39,41,49].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^miriam-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Miriam source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchMiriamSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readMiriamSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadMiriamSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchMiriamSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve the catalogue's educational symbolism and warm persona. Correct
// the explicit historical Miriam HaNeviah only: distinguish an unnamed
// sister, attributed traditions, the actual song, and separate death stage.
const MIRIAM_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:13,label:'Shemot (the unnamed sister)',beat:'Narrator describes Moshe’s birth to Levite parents, his mother placing him in the basket, and his unnamed sister standing afar to know what happens (Exodus 2:1–4). Pharaoh’s daughter finds him; the sister directly asks about calling a Hebrew nursing woman and brings the boy’s mother (2:5–10). Later traditional attribution identifies the sister with Miriam; Rashi’s later interpretations connect her earlier waiting and prophecy to her history. Exodus 2 does not give the sister’s name, an exact hour or her private thoughts beyond the narrated action; do not represent attributed childhood prophecy as directly recorded Torah dialogue.'}),
 Object.freeze({parshaId:16,label:'Beshalach (song)',beat:'Narrator explicitly names Miriam HaNeviah, sister of Aharon, taking her timbrel and the women following with timbrels and dances (Exodus 15:20). Miriam directly leads the response to sing to Hashem and describes what happened at the sea (15:21). Rashi’s two reasons for her being called Aharon’s sister, including earlier prophecy tradition and her brother’s later devotion, and Rashi’s account of faithful women taking instruments out of Egypt, are attributed readings; Ramban prefers his distinct honor interpretation for the elder brother. Preserve the warmth of gratitude and proactive hope without inventing a personal revelation, guaranteed safety or the direct Torah’s recording an instrument-packing scene.'}),
 Object.freeze({parshaId:36,label:'Beha’alotcha (speech and communal wait)',beat:'Narrator describes Miriam and Aharon speaking concerning Moshe and his wife called Kushite; their question about Hashem also speaking with them is plural, not individually assigned sentences (Numbers 12:1–2). Narrator calls Moshe humble; Hashem addresses the three, then Aharon and Miriam, and distinguishes Moshe’s prophecy (12:3–8). Rashi’s attributed tradition of Miriam initiating speech and Tzipporah’s remarks about separation is not direct biblical conversation or proven private intention. Hashem’s anger/departure follows (12:9). Narrator describes Miriam’s biblical tzaraat; Aharon acknowledges wrongdoing and pleads, Moshe prays for her healing, Hashem directs seven days outside camp, and the people wait until she returns (12:10–15). Their words and actions are not an independently recorded Miriam apology or personal memory. Rashi later interprets the wait as honor for her earlier waiting at the Nile; Sforno gives a separate cloud-sign explanation. No Kushite identity prejudice, diagnosis, moral blame for illness, modern isolation advice, or guaranteed medical outcome from prayer. Respect vulnerable individuals.'}),
 Object.freeze({parshaId:39,label:'Chukat (death and water)',beat:'Narrator reports Miriam dying and being buried at Kadesh in the wilderness of Zin (Numbers 20:1). The following verse reports no water for the congregation (20:2). The sequence is direct Torah; the well linked to Miriam and her merit is a familiar later interpretive tradition, not an explicit mechanical causal claim in these verses or her own post-death report. The shared educational image of emotional nourishment is symbolic rather than a recorded private process. Do not infer present illness or drought as punishment, or Miriam’s personal memories after death.'}),
 Object.freeze({parshaId:41,label:'Pinchas (later genealogical context)',beat:'The later narrative names Yocheved wife of Amram and Aharon, Moshe and Miriam their sister (Numbers 26:59). This confirms family relationships but is after her death, not direct Miriam speech, personal recollection or an independently recorded earlier scene.'}),
 Object.freeze({parshaId:49,label:'Ki Teitzei (later remembrance)',beat:'The later Deuteronomy context commands care with biblical tzaraat following priestly instruction and tells Israel to remember what Hashem did to Miriam on the journey from Egypt (Deuteronomy 24:8–9). These are later contextual Torah instructions, not post-death Miriam testimony or current medical/legal advice; do not turn illness into proof of guilt or tell a person to isolate, withhold care or diagnose themselves. Her compassionate, reflective inner-world teaching remains an interpretation rather than imagined recorded first-person experience.'})
]);
export function attachExplicitMiriamSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitMiriam(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:MIRIAM_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
