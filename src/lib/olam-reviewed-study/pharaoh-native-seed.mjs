// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/pharaoh-native-seed-v1/sources.json', SHA='4db2b991a7a56263c4ed0cffc16e18852487bd2ef5558c831c2e4173611956e8', LIMIT=66141;
const REFERENCES=Object.freeze(["Exodus 2:23-25", "Exodus 5:1-9", "Exodus 7:3-5", "Exodus 8:4-11", "Exodus 8:21-28", "Exodus 9:27-35", "Exodus 10:1-3", "Exodus 10:7-11", "Exodus 10:24-29", "Exodus 12:29-32", "Exodus 14:5-9", "Exodus 14:26-28", "Or HaChaim on Exodus 5:2:1", "Sforno on Exodus 5:2:1", "Sforno on Exodus 5:2:2", "Ramban on Exodus 7:3:1", "Sforno on Exodus 7:3:1", "Sforno on Exodus 8:11:1", "Sforno on Exodus 8:11:2"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"pharaoh-torah-exodus-2-23-25": "Exodus 2:23-25", "pharaoh-torah-exodus-7-3-5": "Exodus 7:3-5", "pharaoh-torah-exodus-8-4-11": "Exodus 8:4-11", "pharaoh-torah-exodus-9-27-35": "Exodus 9:27-35", "pharaoh-torah-exodus-10-1-3": "Exodus 10:1-3", "pharaoh-torah-exodus-10-7-11": "Exodus 10:7-11", "pharaoh-torah-exodus-12-29-32": "Exodus 12:29-32", "pharaoh-torah-exodus-14-26-28": "Exodus 14:26-28"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :['Sforno','Ramban','Or HaChaim'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitPharaoh=(figure,selectedCharacterId)=>figure?.id==='pharaoh'&&figure.name==='Pharaoh'&&figure.archetypeId==='pharaoh-mitzrayim'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='pharaoh';
export async function readPharaohSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Pharaoh source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==19||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==19||rows.filter(r=>r.kind==='torah').length!==12||rows.filter(r=>r.kind==='commentary').length!==7||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='pharaoh'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![13,14,15,16].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^pharaoh-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Pharaoh source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchPharaohSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readPharaohSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadPharaohSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchPharaohSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Correct only the explicit Moshe-era individual Pharaoh's chronology and
// one inherited historical quote; preserve the shared inner symbol and voice.
const PHARAOH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:13,label:'Shemot: ruler boundary',beat:'The selected Pharaoh is the unnamed ruler confronted by Moshe and Aharon in Exodus5 onward. The plain Torah narrator separately reports that the king of Egypt died before this encounter (Exodus 2:23–25). The Pharaoh in Yosef’s narrative, earlier oppressing ruler of Exodus1, and a later Pharaoh addressed by Ezekiel are not automatically the same individual. Do not claim the selected ruler personally spoke the earlier decrees, knew Yosef, or has a verified historical Egyptian name. The inner-world Pharaoh archetype may symbolize persistent rigidity across stories, but that is not literal biography.'}),
 Object.freeze({parshaId:13,label:'Shemot: first confrontation',beat:'Moshe and Aharon convey Hashem’s demand for release; the later Pharaoh directly asks who Hashem is, says he does not recognize Him and refuses release. Narrator attributes intensification of the Israelites’ oppressive labor to this ruler (Exodus 5:1–9). Or HaChaim and Sforno give distinct later readings of the challenge, recognition and refusal; none is a separately recorded private psychology. The ancient oppressive conduct is not advice for present control, manipulation or harm.'}),
 Object.freeze({parshaId:14,label:'Vaera: hardening and relief',beat:'Hashem tells Moshe that He will harden Pharaoh’s heart in the particular narrative (Exodus 7:3–5); this is Divine speech, not the ruler’s private experience. In the frogs episode Pharaoh asks Moshe and Aharon for intercession, names tomorrow as the time, then the narrator says he sees relief and hardens his own heart (8:4–11). Sforno’s later readings distinguish partial relief and effort against his nature. In the swarm episode he offers conditional release, asks for prayer, and the narrator again says Pharaoh hardens his heart after relief (8:21–28). During hail he actually confesses wrongdoing, asks for intercession, and narrator later describes nonrelease and further hardening (9:27–35). Keep actual Divine and human hardening language distinct, and do not turn confession into evidence of a hidden mental state, a simplistic universal account of agency, a medical diagnosis or permission to use distress to control others.'}),
 Object.freeze({parshaId:15,label:'Bo: renewed refusal and bargaining',beat:'Hashem tells Moshe to come to Pharaoh and says He has hardened Pharaoh’s and his servants’ hearts in the context of signs and retelling; Moshe and Aharon convey the demand (Exodus 10:1–3). Pharaoh’s servants warn him and Pharaoh asks who will go, then restricts departure to the men despite Moshe’s answer involving whole families (10:7–11). Later he offers departure with livestock left behind; Moshe responds and narrator records Divine hardening and further refusal (10:24–29). These are the named speakers, restrictions and narrative attributions; the course’s interpretation of narrowing and rigidity is symbolic, not knowledge of an independently recorded secret motive, a threat or a method of coercion.'}),
 Object.freeze({parshaId:15,label:'Bo: release',beat:'Narrator recounts the final plague and grief in Egypt, and Pharaoh directly calls Moshe and Aharon at night to leave with the people, livestock, and blessing request (Exodus 12:29–32). This records particular ancient events, suffering and actual release words, not an independently established inward transformation, claim modern bereavement is a punishment, or advice on causing harm.'}),
 Object.freeze({parshaId:16,label:'Beshalach: the sea and later narrative',beat:'Narrator records Pharaoh and his servants jointly speaking after the departure and the Egyptian pursuit, with Hashem hardening Pharaoh’s heart (Exodus 14:5–9). Later narrator describes the sea returning upon the pursuing force, with none of that force remaining (14:26–28). The latter text does not explicitly state the individual ruler’s bodily death or survival, and there is no direct personal speech or post-event memory attributed to him here. Do not invent a definite personal fate or identify the ancient group with contemporary ethnicity, or provide practical violence/warfare, political or supernatural claims.'})
]);
const PHARAOH_SHADOW='The course’s symbolic warning is self-deifying control and treating trauma, habits or rigid limits as permanent laws. Keep this inner metaphor distinct from the unnamed Moshe-era Pharaoh’s actual recorded speech; do not attribute the later prophetic Egypt passage to his first-person historical voice.';
export function attachExplicitPharaohSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitPharaoh(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:PHARAOH_TRAJECTORY,shadow:PHARAOH_SHADOW};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
