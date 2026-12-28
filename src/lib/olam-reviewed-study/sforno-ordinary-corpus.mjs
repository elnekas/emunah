// Ordinary Sforno: five exact archived default nodes. Local, immutable,
// optional citation evidence, never fetched globally or from a live Sefaria API.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
export const WORKS=Object.freeze([{"book": "Genesis", "path": "/olam-katan/sforno-native-corpus-v1/genesis.json", "sha256": "847754023682478816361b3d205fcdf5ad918be3e27735c94dcfd901ba0db436", "bytes": 733420, "parts": 1317, "refs": 1317, "exportSha256": "7925b7935fbc174bde5261fc5dac5f7ea1fac4190480e56e068aa01d73f2606e", "excludedNamedNodes": ["Introduction"]}, {"book": "Exodus", "path": "/olam-katan/sforno-native-corpus-v1/exodus.json", "sha256": "e5a7c59ef22e3a629ba8ae0d992c4033d710b0f725c3ebc99f828e53942b1d6b", "bytes": 529707, "parts": 870, "refs": 870, "exportSha256": "c7d5ae82a501ed0f3eaff27ab2fc728cd8663faa2a15834bfadbf695664f7f81", "excludedNamedNodes": []}, {"book": "Leviticus", "path": "/olam-katan/sforno-native-corpus-v1/leviticus.json", "sha256": "4f961788ab2f4ae84e35b6a712bea83c33960ee5059626ef0cf3bee21ad50509", "bytes": 273172, "parts": 336, "refs": 333, "exportSha256": "0a3ff97de8730360763d1b6838696717f3f95898e6548e457db987d3d06de418", "excludedNamedNodes": []}, {"book": "Numbers", "path": "/olam-katan/sforno-native-corpus-v1/numbers.json", "sha256": "99f9a448bf7abe801bdaafb449f007cca0e4c68418996654ac8354bf6b9b8689", "bytes": 342909, "parts": 550, "refs": 548, "exportSha256": "d4f6233c5f0f8c8f82b80d0d99c0a6db5167e796152639fed7ea707faf462fca", "excludedNamedNodes": []}, {"book": "Deuteronomy", "path": "/olam-katan/sforno-native-corpus-v1/deuteronomy.json", "sha256": "ec5887932533b285bf1208932dd39b6d17764375617ce527f05b9b8937a55dca", "bytes": 428074, "parts": 722, "refs": 722, "exportSha256": "0eef9f5d83d0dcd1b070d2599942d0adff5a3c1a77fb6251965b42fa766b8599", "excludedNamedNodes": []}].map(Object.freeze));
const TOPICS=[{"phrases": ["creation from nothing", "created from nothing", "beginning of time", "time began", "absolute nonexistence", "creation ex nihilo", "creación de la nada", "creado de la nada", "comienzo del tiempo", "inicio del tiempo", "inexistencia absoluta", "יש מאין", "ראשית הזמן", "תחילת הזמן", "אפיסות מוחלט"], "refs": ["Genesis 1:1:1", "Genesis 1:1:2", "Deuteronomy 6:4:4"], "hebrew": ["אפיסות", "התחלת הזמן", "בראשית"]}, {"phrases": ["divine image", "image of hashem", "image of god", "human free choice", "free will", "human choice", "angels choose", "free choice", "imagen divina", "imagen de hashem", "libre albedrío", "libre elección", "libertad de elegir", "elección humana", "ángeles", "צלם אלהים", "צלם אלוהים", "בחירה חופשית", "בחירת האדם", "בחירה אנושית", "מלאכים", "הבחירה החופשית", "ההידמות", "הידמות לה׳", "בחירת האדם"], "refs": ["Genesis 1:26:3", "Genesis 1:26:4", "Exodus 7:3:1", "Genesis 4:7:5"], "hebrew": ["בחירה", "צלם", "דמות"]}, {"phrases": ["yetzer hara", "evil inclination", "master the inclination", "mastery over temptation", "hashem's aid", "divine help", "inclinación al mal", "instinto del mal", "dominar el impulso", "ayuda de hashem", "יצר הרע", "למשול ביצר", "עזר השם", "עזרת השם", "ותמשל בו"], "refs": ["Genesis 4:7:5", "Genesis 4:7:3", "Genesis 4:7:4"], "hebrew": ["יצר הרע", "תמשל", "עוזרו"]}, {"phrases": ["pharaoh", "hardened heart", "hardening of the heart", "harden his heart", "hardening pharaoh", "repentance out of fear", "true repentance", "repent freely", "fear of plagues", "faraón", "endurecer corazón", "endurecimiento del corazón", "arrepentimiento verdadero", "arrepentirse libremente", "miedo a plagas", "פרעה", "הכבדת הלב", "הקשה את לבו", "תשובה אמיתית", "תשובה אמיתית מתוך בחירה", "יראת המכות", "pharaoh's heart", "hardening pharaoh's heart", "genuine teshuvah", "repentance versus fear"], "refs": ["Exodus 7:3:1", "Exodus 8:11:2"], "hebrew": ["פרעה", "תשובה", "הכבדת"]}, {"phrases": ["preciousness of the righteous", "treasured possession", "righteous among all peoples", "righteous among peoples", "treasure among peoples", "human worth", "kingdom of priests", "precious righteous", "preciados los justos", "tesoro entre pueblos", "justos de todos los pueblos", "reino de sacerdotes", "valor humano", "סגולה מכל העמים", "חסידי אומות העולם", "צדיקים שבאומות", "ממלכת כהנים", "ערך האדם", "treasured people", "righteous members of other nations", "other nations precious", "pueblo especial", "personas justas de otras naciones", "justos de otras naciones"], "refs": ["Exodus 19:5:3", "Exodus 19:5:4", "Exodus 19:6:1"], "hebrew": ["סגולה", "חסידי", "כהנים"]}, {"phrases": ["mishkan", "tabernacle", "sanctuary", "dwelling among", "dwelling within", "prayer and service", "sacred space", "tabernáculo", "santuario", "mishkán", "habitar entre", "oración y servicio", "משכן", "מקדש", "ושכנתי בתוכם", "תפלה ועבודה", "תפילה ועבודה"], "refs": ["Exodus 25:8:1"], "hebrew": ["משכן", "ושכנתי", "תפלה", "מקדש"]}, {"phrases": ["holiness", "be holy", "resemble hashem", "imitate hashem", "imitation of hashem", "thought and deed", "thought and action", "become like hashem", "santidad", "ser santos", "imitar a hashem", "parecerse a hashem", "pensamiento y acción", "pensamiento y obra", "קדושה", "קדושים תהיו", "תדמו לאל", "להידמות להשם", "להדמות להשם", "בעיון ובמעשה"], "refs": ["Leviticus 19:2:2", "Leviticus 19:2:1", "Leviticus 26:3:2"], "hebrew": ["תדמו", "ההדמות", "קדושים"]}, {"phrases": ["mitzvot out of love", "mitzvot from love", "commandments out of love", "commandments from love", "rather than fear", "instead of fear", "purpose of mitzvot", "intention and purpose", "mitzvot por amor", "mandamientos por amor", "en vez de miedo", "en lugar de temor", "propósito de las mitzvot", "intención y propósito", "מצוות מאהבה", "מצוות מתוך אהבה", "לא מיראה", "מתוך אהבה ולא מיראה", "תכלית המצוות", "כוונת המצוות"], "refs": ["Leviticus 26:3:2", "Leviticus 26:3:3", "Deuteronomy 30:19:2"], "hebrew": ["תכליתן", "מאהבה", "רצון נפשכם"]}, {"phrases": ["tzitzit", "fringes", "king's seal", "royal seal", "remember the mitzvot", "remember the commandments", "tzitzít", "flecos", "sello del rey", "recordar las mitzvot", "recordar los mandamientos", "ציצית", "חותם המלך", "וזכרתם", "זכירת המצוות", "הציצית", "ראיית הציצית", "מצוות המלך", "כמו חותם"], "refs": ["Numbers 15:39:1", "Numbers 15:39:2", "Numbers 15:39:3"], "hebrew": ["ציצית", "חותם", "וזכרתם"]}, {"phrases": ["righteous judges", "choose judges", "select judges", "just judges", "judges over wealth", "justice over appearance", "judges by justice", "jueces justos", "elegir jueces", "seleccionar jueces", "justicia sobre riqueza", "justicia sobre apariencia", "שופטי צדק", "מינוי שופטים", "ממנה שופטים", "בחירת שופטים", "צדק צדק תרדוף", "שלמות הקנין", "appointing judges", "prefer righteousness", "righteousness to wealth", "nombrar jueces", "rectitud a la riqueza", "apariencia impresionante"], "refs": ["Deuteronomy 16:20:1", "Deuteronomy 16:20:2"], "hebrew": ["שופטים", "צדק", "דיין"]}, {"phrases": ["hashem's oneness", "divine unity", "hashem is one", "one hashem", "shema", "giver of existence", "bestower of existence", "unidad de hashem", "hashem es uno", "unidad divina", "dador de existencia", "shema", "יחוד השם", "אחדות השם", "השם אחד", "שמע ישראל", "נותן המציאות", "אפיסות מוחלט"], "refs": ["Deuteronomy 6:4:4", "Deuteronomy 6:4:2", "Deuteronomy 6:4:3"], "hebrew": ["אחד", "מציאות", "שמע"]}, {"phrases": ["choose life", "choosing life", "not for reward", "not to receive reward", "eternal life", "cleave to hashem", "love without reward", "elegir la vida", "escoger la vida", "no por recompensa", "vida eterna", "apegarse a hashem", "obrar sin recompensa", "ובחרת בחיים", "לבחור בחיים", "לא על מנת לקבל פרס", "חיי עד", "חיי עולם", "ולדבקה בו"], "refs": ["Deuteronomy 30:19:2", "Deuteronomy 30:19:1", "Deuteronomy 30:20:1", "Deuteronomy 30:20:2"], "hebrew": ["בחיים", "פרס", "חיי עד"]}, {"phrases": ["love of hashem", "love hashem", "reflect on his goodness", "reflecting on goodness", "reflect on hashem's goodness", "contemplate goodness", "amor a hashem", "amar a hashem", "reflexionar sobre su bondad", "contemplar su bondad", "אהבת השם", "לאהבה אותו", "לאהוב את השם", "התבוננות בטובו", "דרכי טובו", "contemplating the ways of hashem's goodness", "ways of hashem's goodness", "develop love for him", "caminos de bondad de hashem", "despertar amor", "בדרכי טובו", "לידי אהבתו", "אהבתו"], "refs": ["Deuteronomy 10:12:2", "Deuteronomy 6:5:1", "Deuteronomy 10:12:1"], "hebrew": ["טובו", "לאהבה", "תשמח"]}];
const BOOKS=WORKS.map(x=>x.book);
const license='https://creativecommons.org/publicdomain/zero/1.0/';
const ARCHIVE_SCOPE='All five archived default Torah commentary nodes of Sforno; Genesis Introduction and other works not included.';
const locked=new WeakSet();
const indexes=new WeakMap();
const expanded=new WeakMap();
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const metadataKeys=['schemaVersion','personaId','authorLabel','work','kind','book','language','version','versionSource','license','licenseUrl','sourceExport','exportSha256','scope','excludedNamedNodes'];
const notes={
 'Genesis 1:26:3':'An exact authored Sforno comment on the verse, not recorded Torah speech or a comprehensive proof of the limits of human agency.',
 'Genesis 1:26:4':'Sforno’s interpretation of human and Divine choice and likeness; do not equate their modes of freedom or invent a metaphysical certainty beyond this commentary.',
 'Genesis 4:7:5':'Attributed Sforno interpretation of mastery over inclination with Hashem’s aid; not a mental-health diagnosis or guarantee of outcomes.',
 'Exodus 7:3:1':'Exact Sforno interpretation distinguishes freely desired repentance from release under intolerable pressure; keep distinct from Ramban, the narrator or an actual Pharaoh monologue. Not a universal account of agency, punishment or present suffering.',
 'Exodus 19:5:3':'The author’s interpretation in its Torah covenant context; do not turn historical spiritual categories into a judgment of contemporary ethnicity or individual human worth.',
 'Exodus 19:5:4':'The author’s interpretation in its Torah covenant context; distinguish the authored commentary from modern collective judgments.',
 'Leviticus 19:2:2':'Authored ideal of resemblance through thought and deed; not a claim of literal equivalence to Hashem, a promise of perfection or current personal ruling.',
 'Leviticus 26:3:3':'Sforno’s shaping of purposeful service from love, not coerced fear; do not give a categorical personal diagnosis or guarantee.',
 'Deuteronomy 16:20:1':'Attributed interpretation of choosing judges in the Torah setting; not contemporary legal advice or a present appointment authorization.',
};
export const isSfornoOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id==='sforno'&&figure.name==='Sforno';
async function readBook(spec,raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('Wrong Sforno book bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata;
 if(d.schemaVersion!==1||!m||metadataKeys.some(k=>!Object.hasOwn(m,k))||m.schemaVersion!==1||m.personaId!=='sforno'||m.authorLabel!=='Sforno'||m.work!=='Sforno on '+spec.book||m.book!==spec.book||m.kind!=='work'||m.language!=='he'||m.version!=='Sefaria Vocalized Edition'||m.versionSource!=='https://www.sefaria.org/'||m.license!=='CC0'||m.licenseUrl!==license||m.exportSha256!==spec.exportSha256||JSON.stringify(m.excludedNamedNodes)!==JSON.stringify(spec.excludedNamedNodes)||!Array.isArray(d.segments)||d.segments.length!==spec.parts)throw Error('Wrong authored book scope');
 const refs=new Map();const rows=[];
 for(const r of d.segments){
  const canonical=new RegExp('^Sforno on '+spec.book+' (\\d+):(\\d+):(\\d+)$').exec(r.ref);
  if(!canonical||r.chapter!==+canonical[1]||r.verse!==+canonical[2]||r.segment!==+canonical[3]||r.url!=='https://www.sefaria.org/Sforno_on_'+spec.book+'.'+r.chapter+'.'+r.verse+'.'+r.segment||!/^work-[a-f0-9]{20}$/.test(r.id)||!Number.isInteger(r.part)||r.part<1||!Number.isInteger(r.parts)||r.parts<r.part||r.parts>2||!Number.isInteger(r.parshaId)||r.parshaId<1||r.parshaId>54)throw Error('Wrong Sforno locator');
  const partList=refs.get(r.ref)||[];partList.push([r.part,r.parts]);refs.set(r.ref,partList);
  const suffix=r.ref.replace('Sforno on ','');const context=notes[suffix]||'Exact excerpt of Sforno’s authored Torah commentary, not a verbatim record of this imagined conversation.';
  const partNote=r.parts>1?'Excerpt '+r.part+' of '+r.parts+' from this exact canonical commentary locator. Read both consecutive excerpts for the complete archived segment. ': '';
  rows.push({id:'sforno-'+r.id,personaIds:['sforno'],kind:'commentary',author:'Sforno',ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,parshaIds:[r.parshaId],url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:m.licenseUrl,attribution:'Sefaria Vocalized Edition (CC0); exact archived default commentary node.',sourceSpeaker:partNote+context,sourceSpeakerLocale:'en',sourceLanguage:'he',evidenceRole:'authored-commentary',keywords:[],sfornoCorpus:true,sfornoBook:spec.book,chapter:r.chapter,verse:r.verse,segment:r.segment,excerptPart:r.part,excerptParts:r.parts});
 }
 if(refs.size!==spec.refs||[...refs.values()].some(p=>p.length!==p[0][1]||p.some((x,i)=>x[0]!==i+1||x[1]!==p.length)))throw Error('Incomplete Sforno multipart source');
 const parsed=parseLedgerSources({version:1,entries:rows});
 if(parsed.length!==rows.length)throw Error('Invalid Sforno source row');
 return parsed;
}
export async function readSfornoCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete authored corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>readBook(w,raws[i])))).flat();
 if(all.length!==3795||new Set(all.map(s=>s.id)).size!==3795||new Set(all.map(s=>s.ref)).size!==3790)throw Error('Wrong Sforno corpus count');
 const result=Object.freeze(all.map(r=>Object.freeze({...r,personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds),keywords:Object.freeze(r.keywords)})));locked.add(result);return result;
}
let cache=null,inFlight=null;
export async function fetchSfornoCorpus(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),4500);
 try{
  const raw=await Promise.all(WORKS.map(async w=>{
   const r=await fetch(w.path,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing Sforno source book');
   return await r.arrayBuffer();
  }));
  return await readSfornoCorpus(raw);
 }catch{return []}finally{a.abort();clearTimeout(timer)}
}
export function loadSfornoCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!inFlight)inFlight=fetchSfornoCorpus().then(rows=>{if(locked.has(rows))cache=rows;return rows}).finally(()=>{inFlight=null});
 return inFlight;
}
export function expandSfornoShelf(seed,corpus){
 if(!locked.has(corpus))return seed;
 // Existing source marker IDs win; preserve only this author's prior rows.
 const own=Array.isArray(seed)?seed.filter(r=>r.author==='Sforno'&&r.personaIds?.includes('sforno')):[];
 if(!own.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}
 const previous=bySeed.get(seed);if(previous)return previous;
 const ids=new Set(own.map(r=>r.id)),exact=new Set(own.map(r=>JSON.stringify([r.ref,r.hebrew,r.version])));
 const result=Object.freeze([...own,...corpus.filter(r=>!ids.has(r.id)&&!exact.has(JSON.stringify([r.ref,r.hebrew,r.version])))]);
 locked.add(result);bySeed.set(seed,result);return result;
}
const strip=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'');
const norm=t=>strip(t).toLowerCase().replace(/[’'"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const aliases={
 Genesis:['genesis','gen','bereishit','bereshit','bereshis','bereshith','בראשית','בבראשית'],
 Exodus:['exodus','exodo','ex','shemot','shemos','שמות','בשמות'],
 Leviticus:['leviticus','levitico','lev','vayikra','vaikra','ויקרא','בויקרא'],
 Numbers:['numbers','numeros','num','bamidbar','bemidbar','במדבר'],
 Deuteronomy:['deuteronomy','deuteronomio','deut','devarim','debarim','deborim','דברים','בדברים']
};
const aliasBook=new Map(Object.entries(aliases).flatMap(([book,names])=>names.flatMap(n=>/^[א-ת]+$/u.test(n)?[n,'ב'+n,'ל'+n,'מ'+n,'ו'+n,'וב'+n,'ול'+n,'ומ'+n].map(k=>[k,book]):[[n,book]])));
const aliasPattern=[...aliasBook.keys()].sort((a,b)=>b.length-a.length).join('|');
const hebNum='[א-ת]{1,3}(?:[׳״\'"])?';
const numeral='(?:[0-9]{1,3}|'+hebNum+')';
function asNumber(x){
 if(!x)return null;if(/^\d+$/.test(x))return +x;
 const a=x.replace(/[׳״'"]/g,'');if(!/^[א-ת]{1,3}$/.test(a))return null;
 const values=Object.fromEntries([...('אבגדהוזחטיכלמנסעפצקרשת')].map((x,i)=>[x,i<9?i+1:i<18?(i-8)*10:(i-17)*100]));
 const val=[...a].reduce((n,x)=>n+(values[x]||0),0);return val>0?val:null;
}
const limitByBook={Genesis:50,Exodus:40,Leviticus:27,Numbers:36,Deuteronomy:34};
const activeBook=p=>p>=1&&p<=12?'Genesis':p>=13&&p<=23?'Exodus':p>=24&&p<=33?'Leviticus':p>=34&&p<=43?'Numbers':p>=44&&p<=54?'Deuteronomy':null;
const target=(book,chapter=null,verse=null,segment=null)=>({book,chapter,verse,segment});
const chapterMarker='(?:chapter|chapters|ch(?:apter)?\\.?|capitulo|cap\\.?|פרק|פרקי)';
const verseMarker='(?:verse|verses|v\\.?|versiculo|versiculos|vers\\.?|פסוק|פסוקים|פס\\.?|פס׳)';
const segmentMarker='(?:comment(?:ary)?|segment|comentario|קטע|פירוש)';
const noRef=/\b(?:derekh hashem|derech hashem|mesillat yesharim|mesilat yesharim|mishneh torah|guide for the perplexed|nefesh hachayim|resisei layla|or amim|or ammim|light of the nations)\b|דרך השם|דרך ה׳|מסילת ישרים|משנה תורה|מורה נבוכים|נפש החיים|רסיסי לילה|אור עמים/iu;
function explicitTargetTail(t){
 let m=new RegExp('^\\s*(?:[:,.]\\s*)?(?:(?:'+chapterMarker+')\\s+('+numeral+')|([0-9]{1,3}))','iu').exec(t);
 if(!m)return {chapter:null,verse:null,segment:null,explicit:false};
 const chapter=asNumber(m[1]||m[2]);let rest=t.slice(m[0].length);
 m=new RegExp('^\\s*(?:(?:[:.])\\s*('+numeral+')|(?:[,;]\\s*)?'+verseMarker+'\\s+('+numeral+'))','iu').exec(rest);
 const verse=m?asNumber(m[1]||m[2]):null;rest=m?rest.slice(m[0].length):rest;
 m=new RegExp('^\\s*(?:(?:[:.])\\s*([0-9]{1,3})|(?:[,;]\\s*)?'+segmentMarker+'\\s+([0-9]{1,3}))','iu').exec(rest);
 const segment=m?asNumber(m[1]||m[2]):null;
 return {chapter,verse,segment,explicit:true};
}
const resetPattern=/\b(?:across (?:your |the )?(?:whole|entire) (?:torah )?commentary|across all (?:five )?books|all (?:five )?books|whole (?:torah )?commentary|entire commentary|toda (?:tu |la )?(?:obra|comentario)|todos los (?:cinco )?libros|en todo tu comentario|de forma general)\b|בכל חמשת החומשים|בכל פירושך|בכל התורה|כל החומשים|בכללות/iu;
const parshaPattern=/\b(?:this parsha|this week.s parsha|this portion|current parsha|esta parasha|esta parashat|esta porcion)\b|בפרשה הזאת|בפרשת השבוע|בפרשה זו/iu;
export function resolveSfornoScope(question,prior=null,parsha=null){
 const raw=strip(question).toLowerCase().replace(/[’‘]/g,"'"),n=norm(question),targets=[];
 // Named book references are independent, never borrow chapter from another book.
 const re=new RegExp('(?<![\\p{L}\\p{N}])('+aliasPattern+')(?![\\p{L}\\p{N}])','giu');
 for(const m of raw.matchAll(re)){
  const book=aliasBook.get(m[1]),tail=raw.slice(m.index+m[0].length),head=raw.slice(0,m.index);
  const parsed=explicitTargetTail(tail);
  if(!parsed.explicit&&/(?:\bnot|\bno|לא)\s*$/iu.test(head))continue;
  const contextual=parsed.explicit||new RegExp('(?:\\b(?:in|on|from|book of|commentary on|sobre|en|libro de|comentario de|comentario sobre|del)\\s+|(?:ספר|חומש|פירוש על|פירוש ל|על ספר|על חומש)\\s*)$','iu').test(head)||n===m[1]||new RegExp('^\\s*(?:book|commentary|libro|comentario|פירוש|חומש)(?:\\b|$)','iu').test(tail);
  if(contextual)targets.push(target(book,parsed.chapter,parsed.verse,parsed.segment));
 }
 const external=noRef.test(raw);
 const namedIntro=/\b(?:introduction|preface|foreword|introduccion|prefacio|prologo)\b|הקדמה|מבוא/iu.test(raw);
 if(targets.length){
  const dedup=[...new Map(targets.map(t=>[JSON.stringify(t),t])).values()].slice(0,3);
  return {mode:namedIntro?'unavailable':'pinned',targets:dedup,reason:namedIntro?'A separately named introduction/preface is outside the archived default commentary nodes.':null,external:external||false};
 }
 if(external||namedIntro)return {mode:'unavailable',targets:[],reason:'Named work or introduction is outside the locally verified Sforno Torah commentary corpus.',external:external||false};
 if(resetPattern.test(raw))return {mode:'broad',targets:[],reason:null,external:false};
 if(parshaPattern.test(raw))return {mode:'parsha',targets:[],parshaId:Number(parsha?.id)||null,reason:null,external:false};
 const standalone=new RegExp('(?<!\\p{L})'+chapterMarker+'\\s+('+numeral+')','iu').exec(raw);
 if(standalone){
  const book=prior?.mode==='pinned'&&prior.targets.length===1?prior.targets[0].book:activeBook(Number(parsha?.id));
  const parsed=explicitTargetTail(raw.slice(standalone.index));
  return book?{mode:'pinned',targets:[target(book,parsed.chapter,parsed.verse,parsed.segment)],reason:null,external:false}:{mode:'unavailable',targets:[],reason:'Chapter specified without an unambiguous verified Torah book.',external:false};
 }
 const standaloneVerse=new RegExp('(?<!\\p{L})'+verseMarker+'\\s+('+numeral+')','iu').exec(raw);
 if(standaloneVerse){
  const t=prior?.mode==='pinned'&&prior.targets.length===1?prior.targets[0]:null;
  const tail=raw.slice(standaloneVerse.index+standaloneVerse[0].length);
  const part=new RegExp('^\\s*(?:(?:[:.])\\s*([0-9]{1,3})|(?:[,;]\\s*)?'+segmentMarker+'\\s+([0-9]{1,3}))','iu').exec(tail);
  const segment=part?asNumber(part[1]||part[2]):null;
  return t?.chapter?{mode:'pinned',targets:[target(t.book,t.chapter,asNumber(standaloneVerse[1]),segment)],reason:null,external:false}:{mode:'unavailable',targets:[],reason:'Verse specified without an unambiguous book and chapter.',external:false};
 }
 return prior?.mode==='pinned'||prior?.mode==='parsha'||prior?.mode==='unavailable'?prior:{mode:'broad',targets:[],reason:null,external:false};
}
const matches=(r,t)=>r.sfornoBook===t.book&&(!t.chapter||r.chapter===t.chapter)&&(!t.verse||r.verse===t.verse)&&(!t.segment||r.segment===t.segment);
const validTarget=t=>BOOKS.includes(t.book)&&(t.chapter===null||Number.isInteger(t.chapter)&&t.chapter>=1&&t.chapter<=limitByBook[t.book])&&(t.verse===null||Number.isInteger(t.verse)&&t.verse>=1&&t.chapter!==null)&&(t.segment===null||Number.isInteger(t.segment)&&t.segment>=1&&t.verse!==null);
function getIndex(corpus){
 let result=indexes.get(corpus);if(result)return result;
 const rows=corpus.filter(r=>r.sfornoCorpus&&r.author==='Sforno');
 const groups=new Map();for(const row of rows){let a=groups.get(row.ref);if(!a){a={ref:row.ref,rows:[],text:'',first:row};groups.set(row.ref,a)}a.rows.push(row);a.text+=' '+norm(row.hebrew)}
 result=[...groups.values()];indexes.set(corpus,result);return result;
}
const stop=new Set('what which about does would could should how why your this that tell explain with from where when more please answer say the and hashem god que cual como por para sobre esto este estas unas una usted usted explica dice hablar quiero dios hashem מה איך למה האם אשר איך הסבר בבקשה אומר אמר זאת אלה שמות פירוש ספורנו פרק פסוק השם תורה'.split(' '));
const words=q=>new Set(q.split(' ').filter(x=>x.length>=3&&!stop.has(x)&&/[א-ת]/u.test(x)));
const topicNorm=TOPICS.map(t=>({phrases:t.phrases.map(norm),refs:t.refs.map(x=>'Sforno on '+x),hebrew:t.hebrew.map(norm)}));
const contains=(s,k)=>(' '+s+' ').includes(' '+k+' ');
function rank(groups,question,parsha){
 const q=norm(question),tokens=words(q),hooks=topicNorm.map(t=>({t,hit:t.phrases.filter(k=>contains(q,k)).reduce((n,k)=>n+(k.split(' ').length>1?2:1),0)})).filter(x=>x.hit>0);
 const active=Number(parsha?.id)||0;
 return groups.map((g,i)=>{
  let rank=0,matched=false;
  for(const {t,hit} of hooks){
   const at=t.refs.indexOf(g.ref);if(at>=0){rank+=60*hit+Math.max(1,14-at*2);matched=true}
   for(const k of t.hebrew)if(contains(g.text,k)){rank+=2*hit;matched=true;}
  }
  for(const k of tokens)if(contains(g.text,k)){rank+=5;matched=true}
  if(g.first.parshaIds.includes(active))rank+=2;
  return {g,rank,matched,i}
 }).sort((a,b)=>b.rank-a.rank||a.i-b.i);
}
export function selectSfornoTurn(corpus,question,prior=null,parsha=null){
 const scope=resolveSfornoScope(question,prior,parsha);
 if(!locked.has(corpus)||scope.mode==='unavailable')return {scope,sources:[],available:false,reason:scope.reason||'Local verified corpus unavailable.'};
 const groups=getIndex(corpus);
 const scopes=scope.mode==='pinned'?scope.targets:scope.mode==='parsha'?[{parshaId:scope.parshaId}]:[];
 if(scope.mode==='pinned'&&scopes.some(t=>!validTarget(t)||!groups.some(g=>matches(g.first,t))))return {scope,sources:[],available:false,reason:'No exact authored commentary for the requested locator in the verified default nodes.'};
 const follow=/^(?:can you explain that|could you elaborate|what does that mean|tell me (?:a bit )?more|explain further|go on|puedes explicar eso|puede explicarlo|explica mas|puedes ampliar|que significa eso|אפשר להסביר את זה|אפשר להעמיק|תסביר עוד|מה זה אומר)/iu.test(norm(question));
 const priorRefs=scope.mode==='broad'&&follow&&prior?.mode==='broad'&&Array.isArray(prior.lastRefs)?prior.lastRefs:[];
 const ranked=scopes.length?scopes.map(t=>rank(groups.filter(g=>t.parshaId?g.first.parshaIds.includes(t.parshaId):matches(g.first,t)),question,parsha)): [priorRefs.length?rank(groups.filter(g=>priorRefs.includes(g.ref)),question,parsha):rank(groups,question,parsha).filter(x=>x.matched)];
 let running=0;const chosen=[],seen=new Set();
 function add(g){
  if(seen.has(g.ref))return false;
  const len=g.rows.reduce((n,r)=>n+r.hebrew.length,0);
  if(chosen.length+g.rows.length>6||running+len>6500)return false;
  seen.add(g.ref);running+=len;chosen.push(...g.rows);return true;
 }
 // Give each requested book/locator a chance before using remaining budget.
 for(const list of ranked)for(const item of list)if(add(item.g))break;
 for(const item of ranked.flat().sort((a,b)=>b.rank-a.rank||a.i-b.i))add(item.g);
 return {scope:scope.mode==='broad'?{...scope,lastRefs:[...seen]}:scope,sources:chosen,available:chosen.length>0,reason:chosen.length?null:'No relevant exact local excerpt located. General reflection is still allowed, without inventing a quote.'};
}
export function wrapSfornoTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};
 if(json)try{base=JSON.parse(json)}catch{return null}
 const context={...base,authored_source_scope:{author:'Sforno',corpus:ARCHIVE_SCOPE,scope:turn.scope,available:turn.available,reason:turn.reason||null,source_rule:'Use exact offered Hebrew authored excerpts for quotations and source-specific claims. Course ledger summaries, other sages, and an imagined voice are not direct Sforno quotations. A turn only includes bounded excerpts, not the entirety of any chapter. Keep the ordinary warm explanatory voice and answer general or personal reflections without pretending an unavailable passage is present; no invented citations or blanket refusal. If the explicit locator has no source, say so briefly and avoid shifting to another book or chapter without being asked.'}};
 const g='<grounding_context>\n'+JSON.stringify(context,null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
