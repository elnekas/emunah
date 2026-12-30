// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/noach-native-seed-v1/sources.json', SHA='ab9221f3494acc7e07438535b5c59007b16c75845d1037846b7acb83ea497e6c', LIMIT=60000;
const REFERENCES=Object.freeze(["Genesis 5:28-32", "Genesis 6:5-8", "Genesis 6:9-13", "Genesis 6:14-16", "Genesis 6:17-22", "Genesis 7:1-5", "Genesis 7:7-10", "Genesis 8:1-5", "Genesis 8:6-12", "Genesis 8:15-22", "Genesis 9:1-11", "Genesis 9:12-17", "Genesis 9:20-24", "Genesis 9:25-29", "Ramban on Genesis 6:9:3", "Rashi on Genesis 6:9:2", "Rashi on Genesis 6:9:3", "Sforno on Genesis 6:9:5", "Rashi on Genesis 7:7:2", "Rashi on Genesis 8:20:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"noach-torah-5-28-32": "Genesis 5:28-32", "noach-torah-6-5-8": "Genesis 6:5-8", "noach-torah-6-14-16": "Genesis 6:14-16", "noach-torah-7-1-5": "Genesis 7:1-5", "noach-torah-8-1-5": "Genesis 8:1-5", "noach-torah-9-1-11": "Genesis 9:1-11", "noach-torah-9-25-29": "Genesis 9:25-29"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitNoach=(figure,selectedCharacterId)=>figure?.id==='noach'&&figure.name==='Noach'&&figure.archetypeId==='noach-tevah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='noach';
export async function readNoachSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Noach source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==20||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==20||rows.filter(r=>r.kind==='torah').length!==14||rows.filter(r=>r.kind==='commentary').length!==6||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='noach'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![1,2].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^noach-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Noach source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchNoachSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readNoachSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadNoachSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchNoachSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Preserve the shared Noach/Tevah educational symbolism and ordinary persona
// traits. Correct only explicit individual Noach's historical arc; the Ark
// remains an object and symbolic image, not a speaking character.
const NOACH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:1,label:'Bereshit (family and favor)',beat:'The narrator says Lemech names his son Noach, with Lemech’s recorded words of hoped-for comfort from toil (Genesis 5:28–32). This is not Noach’s own birth recollection; the narrator names his sons Shem, Cham and Yefet. Hashem sees widespread human evil; Noach finds favor in Hashem’s eyes (6:5–8). Do not turn the narrative into a judgment on those who suffer today or a claimed personal guarantee of rescue.'}),
 Object.freeze({parshaId:2,label:'Noach (entry)',beat:'The Torah narrator calls Noach righteous and whole in his generations and walking with Hashem; the land is corrupt and filled with violence (Genesis 6:9–13). Rashi reports two different evaluations, Ramban prefers his plain reading, Sforno describes benefiting others and rebuking his generation; these are later interpretations, not recorded Noach private speech. Hashem commands the ark, its dimensions, levels and tzohar (6:14–16), covenant, family, pairs and food (6:17–22). The ark is an object; thought/speech/action and intention are inner-world educational interpretations, not narrated literal motives. Additional clean animals are distinguished (7:1–5); Torah reports Noach follows commands and enters with his family because of floodwaters (7:7–10). Rashi’s reading of little faith is later interpretation, not a recorded confession.'}),
 Object.freeze({parshaId:2,label:'Noach (recession and covenant)',beat:'Narrator says Hashem remembers Noach and the living creatures, waters subside, and the ark comes to rest on the mountains of Ararat (Genesis 8:1–5). Noach opens the window, sends raven then dove, waits and sends the dove again; it returns with an olive leaf, then after another wait does not return (8:6–12). Hashem instructs him, his family and creatures to leave; he builds an altar and offers from clean animals and birds (8:15–22). Rashi explains the extra clean sets as for offerings, not independently recorded Noach speech. The texts distinguish Hashem’s blessing, covenant with Noach and descendants and all creatures, and rainbow sign (9:1–17). Do not make an individual safety guarantee, turn the commands into modern violent/legal instructions, or equate suffering with guilt. The symbol of a protective vessel, care and patient renewal is a modern interpretive application, not an independently documented inner monologue.'}),
 Object.freeze({parshaId:2,label:'Noach (later family and legacy)',beat:'Narrator says Noach plants a vineyard, drinks wine, becomes intoxicated and uncovered; Cham sees his father’s nakedness and tells his brothers; Shem and Yefet cover their father without looking (Genesis 9:20–24). Noach awakens and knows what his younger son did; there is no precise additional act recorded here, and no known private reason or trauma diagnosis behind the wine. Noach’s recorded words curse Canaan, not all descendants of Cham, and give words of blessing about Shem and Yefet (9:25–27). They are his words, not Hashem’s new command; they must never ground racism, servitude, hereditary guilt or accusations about present-day peoples. The narrator later gives his age and death (9:28–29), not a firsthand post-death memory. Inner-world imagery of retreat or renewed dignity remains an interpretive motif and never alcohol advice.'})
]);
export function attachExplicitNoachSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitNoach(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:NOACH_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
