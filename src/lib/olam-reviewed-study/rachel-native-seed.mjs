// Explicit individual Torah and commentary context, local immutable corpus. No Sefaria lookup on chat turns.
import {parseLedgerSources} from '../olam-katan-ledger-citations.js';
const SOURCE='/olam-katan/rachel-native-seed-v1/sources.json', SHA='afb5fe8267cee5a38a09c4fc2cadeae208ce1b9cc5c62e4a28c46865fc1bdf89', LIMIT=54891;
const REFERENCES=Object.freeze(["Genesis 29:9-12", "Genesis 29:15-20", "Genesis 29:23-30", "Genesis 30:1-8", "Genesis 30:14-17", "Genesis 30:22-24", "Genesis 31:14-18", "Genesis 31:19-21", "Genesis 31:32-35", "Genesis 35:16-20", "Ramban on Genesis 29:12:1", "Rashi on Genesis 29:12:2", "Ramban on Genesis 30:1:1", "Rashi on Genesis 30:1:1", "Rashi on Genesis 30:22:1", "Sforno on Genesis 30:22:1", "Sforno on Genesis 30:22:2", "Ramban on Genesis 35:18:1", "Rashi on Genesis 35:18:1"]);
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const locked=new WeakSet();
const MAM='https://he.wikisource.org/wiki/%D7%9E%D7%A7%D7%A8%D7%90_%D7%A2%D7%9C_%D7%A4%D7%99_%D7%94%D7%9E%D7%A1%D7%95%D7%A8%D7%94';
const MAM_REFS=Object.freeze({"rachel-torah-29-15-20": "Genesis 29:15-20", "rachel-torah-30-1-8": "Genesis 30:1-8", "rachel-torah-31-19-21": "Genesis 31:19-21"});
const editionAllowed=r=>Object.hasOwn(MAM_REFS,r.id)?
 r.ref===MAM_REFS[r.id]&&r.license==='CC-BY-SA'&&r.version==='Miqra according to the Masorah'&&
 r.versionSource===MAM&&r.attributionUrl===MAM&&r.licenseUrl==='https://creativecommons.org/licenses/by-sa/4.0/'&&
 r.sourceProvider==='Hebrew Wikisource MAM'&&typeof r.attribution==='string'&&r.attribution.includes('CC BY-SA 4.0')
 :r.kind==='torah' ? r.license==='Public Domain'&&r.version==='Tanach with Text Only'&&r.versionSource==='http://www.tanach.us/Tanach.xml'&&!Object.values(MAM_REFS).includes(r.ref)
 :r.author==='Rashi' ? r.license==='Public Domain'&&r.version==="Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934"&&r.versionSource==='https://www.nli.org.il/he/books/NNL_ALEPH001969084'
 :['Sforno','Ramban'].includes(r.author)&&r.license==='CC0'&&r.version==='Sefaria Vocalized Edition'&&r.versionSource==='https://www.sefaria.org/'&&r.licenseUrl==='https://creativecommons.org/publicdomain/zero/1.0/';
export const isExplicitRachel=(figure,selectedCharacterId)=>figure?.id==='rachel'&&figure.name==='Rachel'&&figure.archetypeId==='rachel-leah'&&figure.isIndividual===true&&
 typeof selectedCharacterId==='string'&&selectedCharacterId.toLowerCase()==='rachel';
export async function readRachelSourceSeed(raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==LIMIT||await digest(bytes)!==SHA)throw Error('Wrong Rachel source corpus');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), rows=parseLedgerSources(doc);
 if(rows.length!==19||JSON.stringify(rows.map(x=>x.ref))!==JSON.stringify(REFERENCES)||new Set(rows.map(r=>r.id)).size!==19||rows.filter(r=>r.kind==='torah').length!==10||rows.filter(r=>r.kind==='commentary').length!==9||
    rows.some(r=>r.personaIds?.length!==1||r.personaIds[0]!=='rachel'||!['torah','commentary'].includes(r.kind)||(r.kind==='torah'&&r.author!==null)||r.parshaIds?.length!==1||![7,8].includes(r.parshaIds[0])||
     !editionAllowed(r)||r.evidenceRole!==(r.kind==='torah'?'narrative-context':'attributed-interpretation')||r.sourceSpeakerLocale!=='en'||typeof r.sourceSpeaker!=='string'||!r.sourceSpeaker.trim()||
     !/^rachel-(?:torah|commentary)-/.test(r.id)))throw Error('Unexpected Rachel source scope');
 const result=Object.freeze(rows.map(r=>Object.freeze({...r,keywords:Object.freeze([...r.keywords]),personaIds:Object.freeze([...r.personaIds]),parshaIds:Object.freeze([...r.parshaIds])})));
 locked.add(result);return result;
}
export async function fetchRachelSourceSeed(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),1500);
 try{
   const res=await fetch(SOURCE,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!res.ok||res.redirected||Number(res.headers.get('content-length'))>LIMIT)return [];
   return await readRachelSourceSeed(await res.arrayBuffer());
 }catch{return [];}finally{clearTimeout(timer);}
}
// The actual explicit-entry route calls this once. Concurrent Strict Mode
// mounts share the same in-flight static request. Failed verification never
// locks the visitor out of normal chat; a future explicit visit may retry.
let ready=null,inFlight=null;
export function loadRachelSourceSeed(){
 if(ready)return Promise.resolve(ready);
 if(!inFlight)inFlight=fetchRachelSourceSeed().then(rows=>{
   if(locked.has(rows))ready=rows;
   return rows;
 }).finally(()=>{inFlight=null;});
 return inFlight;
}
// Keep the catalogue's shared Rachel/Leah inner-world symbolism and all
// ordinary persona traits. Only the explicit individual Rachel's historical
// arc is corrected so that neither her sister’s acts nor later memorial
// imagery become firsthand Rachel speech, even on missing-source fallback.
const RACHEL_TRAJECTORY=Object.freeze([
 Object.freeze({parshaId:7,label:'Vayetzei',beat:'Rachel comes with her father’s sheep; Yaakov rolls the stone, waters the flock, kisses her and weeps; she runs to report to her father (Genesis 29:9–12). Narrator records Yaakov loving Rachel and agreeing to serve for her (29:15–20); Lavan substitutes Leah, then Rachel marries Yaakov (29:23–30). Do not invent Rachel’s private feelings or turn the later Midrashic signs tradition into independently recorded Torah testimony. Leah’s own childbirth gratitude is Leah’s speech, not Rachel’s. The narrator reports Rachel’s anguish/envy amid childlessness and her own appeal, followed by Bilhah bearing children and Rachel naming them (30:1–8). Preserve compassionate modern counsel, not an example of harm or judgment of infertile people. Rachel asks Leah for mandrakes and agrees to the exchange (30:14–17); no claim of a medical cause. Hashem remembers and hears her; she gives birth, speaks of removing her reproach and names Yosef with a wish for another son (30:22–24). Later commentaries explain differently, not additional firsthand dialogue.'}),
 Object.freeze({parshaId:7,label:'Vayetzei (departure)',beat:'Rachel and Leah answer Yaakov jointly about their father, family and leaving (Genesis 31:14–18), not independently assigned sentences. The narrator says Rachel steals the terafim (31:19–21), and later hides them and gives her stated reason for not rising to her father (31:32–35); Yaakov’s declaration is his own and he does not know what she took. Do not invent her private reason, a proven causal link between that declaration and her death, or a general counsel to deceive or steal.'}),
 Object.freeze({parshaId:8,label:'Vayishlach',beat:'The narrator records difficult labor, the midwife’s reassurance, and Rachel naming her son Ben-Oni; his father names him Binyamin (Genesis 35:16–18). Later commentators distinguish sorrow and strength as name interpretations. Narrator reports Rachel’s death and roadside burial near Beit Lechem, and Yaakov erecting the pillar (35:19–20). Maternal compassion and later exile imagery are a symbolic and interpretive legacy, not Rachel’s personal recollections of burial or events after death.'})
]);
export function attachExplicitRachelSeed(figure,selectedCharacterId,corpus){
 if(!isExplicitRachel(figure,selectedCharacterId))return figure;
 const individual={...figure,trajectory:RACHEL_TRAJECTORY};
 if(!locked.has(corpus))return individual;
 // Keep earlier IDs, not global cross-role merger. New candidate is usable only on this explicitly selected character.
 const prior=Array.isArray(figure.citationShelf)?figure.citationShelf:[], ids=new Set(prior.map(r=>r.id)), refs=new Set(prior.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const extra=corpus.filter(r=>!ids.has(r.id)&&!refs.has(JSON.stringify([r.ref,r.hebrew,r.version])));
 return extra.length?{...individual,citationShelf:[...prior,...extra]}:individual;
}
