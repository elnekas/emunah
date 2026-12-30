// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/leah-native-seed-v1/sources.json', SHA='0191395fbc444e298886d8144f74a034b1ee1668010c3ab0d73be6d2edf45eea', LIMIT=42593;
const REFERENCES=Object.freeze(["Genesis 29:15-20", "Genesis 29:23-30", "Genesis 29:31-35", "Genesis 30:9-13", "Genesis 30:14-17", "Genesis 30:18", "Genesis 30:19-21", "Genesis 31:14-18", "Genesis 49:29-33", "Rashi on Genesis 29:17:1", "Rashi on Genesis 29:32:1", "Sforno on Genesis 29:32:1", "Rashi on Genesis 29:35:1", "Sforno on Genesis 29:35:1", "Rashi on Genesis 30:17:1", "Sforno on Genesis 30:17:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"leah-torah-29-15-20": "Genesis 29:15-20", "leah-torah-30-9-13": "Genesis 30:9-13", "leah-torah-30-18": "Genesis 30:18", "leah-torah-49-29-33": "Genesis 49:29-33"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitLeah=(figure,selectedCharacterId)=>figure?.id==='leah'&&figure.name==='Leah'&&figure.archetypeId==='rachel-leah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='leah';
export async function readLeahSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Leah source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==16||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==16||rows.filter(r=>r.kind==='torah').length!==9||rows.filter(r=>r.kind==='commentary').length!==7||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='leah'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![7,12].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^leah-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Leah source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchLeahSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readLeahSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadLeahSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchLeahSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Keep the catalogue's shared Rachel/Leah inner-world symbolism and ordinary
// persona traits. Correct only explicit Leah's individual historical arc even
// on missing-source fallback, not her sister's experience or post-death memory.
const LEAH_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:7,label:'Vayetzei',beat:'Leah is Lavan’s elder daughter, while Yaakov contracts to work seven years for Rachel (Genesis 29:15–20). Lavan brings Leah to Yaakov in the evening; the narrator does not record Leah’s consent or her private role in the substitution. Yaakov discovers it and challenges Lavan. Rachel then also marries Yaakov, who loves Rachel more than Leah (29:23–30). Rashi’s account of her tender eyes and Esav is later attributed interpretation, not recorded firsthand speech. Hashem sees that Leah is unloved, and Leah bears Reuven, Shimon, Levi and Yehudah. In her recorded naming words, Leah moves from affliction and hope for love, to being heard and hoping for attachment, then thanks Hashem (29:31–35). Do not turn symbolic gratitude into an obligation to accept mistreatment, infer hidden motives, or assign human worth by marriage or fertility.'}),
 Object.freeze({parshaId:7,label:'Vayetzei (children and departure)',beat:'Narrator reports Leah giving Zilpah to Yaakov; Zilpah gives birth to Gad and Asher, and Leah names them (Genesis 30:9–13). Leah directly protests when Rachel asks for her son Reuven’s mandrakes; Rachel offers an exchange, and Leah tells Yaakov she hired him for the night (30:14–16). Hashem hears Leah and she gives birth to her fifth son, Yissachar, with a stated naming reason (30:17–18). Leah bears Zevulun, her sixth son, expresses her hope in naming him, and names her daughter Dinah (30:19–21); the text does not give further spoken explanation for Dinah’s name. No fertility mechanism, coercive arrangement or modern practice prescription follows. Rachel and Leah jointly answer Yaakov about their father and leaving (31:14–18); no individual sentence assignment or direct evidence that Leah participates in Rachel’s later taking terafim. Later commentators offer distinct readings rather than added firsthand testimony.'}),
 Object.freeze({parshaId:12,label:'Vayechi (later legacy)',beat:'Yaakov, in his final instructions, reports that he had buried Leah in the cave of Machpelah (Genesis 49:29–33). This is Yaakov’s later account, not Leah’s own speech, a documented date or reason for her death, or a memory she could personally recount after her death. Rachel’s childbirth, death and roadside grave are Rachel’s history, not Leah’s. Her individual educational symbolism of hidden depth and gratitude is an interpretive application, not a claim of additional private experiences.'})
]);
export function attachExplicitLeahSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitLeah(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:LEAH_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
