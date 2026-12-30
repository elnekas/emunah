// Ordinary Ramban: five exact archived default nodes. Local, immutable,
// optional citation evidence, never fetched globally or from a live Sefaria API.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
export const WORKS=Object.freeze([{"book": "Genesis", "path": "/olam-katan/ramban-native-corpus-v1/genesis.json", "sha256": "d10a8f8cd68d8290cff61cfbaad888eb800d7b56d2c44760af9eed90fc60b471", "bytes": 1600220, "parts": 740, "refs": 683, "exportSha256": "fd17ecc30b789bb491f8bcdba769010aca2386b97901672e2b01444199b10aec", "excludedNamedNodes": ["Introduction", "Foreword"]}, {"book": "Exodus", "path": "/olam-katan/ramban-native-corpus-v1/exodus.json", "sha256": "c526ea40b37aca76dc1f42686ca8e2e402fcb5ae12a06301fc608bb5c31e9880", "bytes": 1450335, "parts": 592, "refs": 513, "exportSha256": "8fa8bdd854c13e1309c853e6aba7e42a431ce0cc7f5748ec07fbb160a7a0a147", "excludedNamedNodes": ["Introduction"]}, {"book": "Leviticus", "path": "/olam-katan/ramban-native-corpus-v1/leviticus.json", "sha256": "31c9c418ceea771f25707d5e5395d05a80824465228452dba913c63848ae83bb", "bytes": 1084717, "parts": 348, "refs": 274, "exportSha256": "b5628669319fc744885d71ddd8bb6b74c09faa2ec802fc75699fa62294e64ced", "excludedNamedNodes": ["Introduction"]}, {"book": "Numbers", "path": "/olam-katan/ramban-native-corpus-v1/numbers.json", "sha256": "50637f62f0d5ea3a9c3133b9ffc87c095c494a222174be06846926e6ceccd675", "bytes": 866735, "parts": 315, "refs": 274, "exportSha256": "bd35699eca8d8850d4d6e4ef05a82f7a305ab2a26c0f5612318389dcdcf5f560", "excludedNamedNodes": ["Introduction"]}, {"book": "Deuteronomy", "path": "/olam-katan/ramban-native-corpus-v1/deuteronomy.json", "sha256": "70ed9d747cf5ecfcd34c0d8fe0e9bd8048cef4d637ac7e7e5c46e3f47ff26da0", "bytes": 1020891, "parts": 430, "refs": 384, "exportSha256": "d846c4c6385f98f7d10d0c35fd8559033d1effd18c6ad2ac151b19091aafde9e", "excludedNamedNodes": ["Introduction"]}].map(Object.freeze));
const TOPICS=[{"topic": "creation", "phrases": ["creation from nothing", "creation from absolute nothing", "created from nothing", "primordial matter", "creation ex nihilo", "create the world", "original creation", "creacion de la nada", "creacion a partir de la nada", "materia primordial", "creacion del mundo", "בריאה יש מאין", "יש מאין", "בריאת העולם", "חומר ראשוני"], "refs": ["Genesis 1:1:3", "Genesis 1:26:1"], "hebrew": ["יש מאין", "האפס", "היסודות"], "preferredParts": {}}, {"topic": "inner soul", "phrases": ["origin of the soul", "origin of the human soul", "human soul", "breath of life", "neshama", "neshamah", "soul comes from", "origen del alma", "alma humana", "aliento de vida", "neshama", "נשמת חיים", "מקור הנשמה", "נשמת האדם", "ויפח"], "refs": ["Genesis 2:7:1", "Genesis 1:26:1", "Deuteronomy 6:5:1"], "hebrew": ["נשמת חיים", "מעלת הנפש", "הנפש המשכלת"], "preferredParts": {}}, {"topic": "ancestral signs", "phrases": ["acts of the ancestors", "ancestral deeds", "sign for the children", "signs for the descendants", "avraham and the descendants", "maaseh avot", "deeds of the patriarchs", "actos de los patriarcas", "senal para los hijos", "senal para sus descendientes", "מעשה אבות", "סימן לבנים", "מה שארע לאבות"], "refs": ["Genesis 12:6:1", "Genesis 12:10:1"], "hebrew": ["סימן לבנים", "אברהם יצחק ויעקב"], "preferredParts": {}}, {"topic": "ladder and providence", "phrases": ["jacob s ladder", "jacobs ladder", "yaakov s ladder", "yaakovs ladder", "ladder in the dream", "angels ascending", "angels descend", "divine providence", "divine supervision", "hashgacha", "escala de jacob", "escalera de yaakov", "escalera de jacob", "providencia divina", "סולם יעקב", "חלום יעקב", "מלאכי אלהים", "השגחה", "השגחה פרטית"], "refs": ["Genesis 28:12:1", "Exodus 13:16:1", "Exodus 20:2:1"], "hebrew": ["מלאכי אלהים", "גזרת עליון", "הנסים הנסתרים", "בהשגחה"], "preferredParts": {"Exodus 13:16:1": 3}}, {"topic": "hardening and free choice", "phrases": ["pharaoh", "hardening of the heart", "hardened pharaohs heart", "harden his heart", "hardened heart", "free will", "free choice", "faraon", "endurecimiento del corazon", "endurecio su corazon", "endurecer el corazon", "libre albedrio", "libertad de eleccion", "פרעה", "הכבדת הלב", "הקשיית הלב", "אקשה", "בחירה חופשית", "בחירה", "pharaohs", "pharaohs heart", "hardening pharaohs heart", "hardening of pharaohs heart", "why harden", "hardening the heart", "endurecimiento del corazon del faraon", "הכבדת לב פרעה", "הקשיית לב פרעה", "לב פרעה"], "refs": ["Exodus 7:3:1", "Deuteronomy 30:6:1"], "hebrew": ["לב פרעה", "תשובה", "בחירתם בטוב"], "preferredParts": {}}, {"topic": "miracles", "phrases": ["miracles", "hidden miracle", "hidden miracles", "open miracles", "miraculous events", "natural events", "all our events", "nature and miracles", "remember the exodus", "milagros", "milagros ocultos", "milagro oculto", "milagros manifiestos", "naturaleza y milagros", "recordar el exodo", "נסים", "ניסים", "נסים נסתרים", "הנסים הנסתרים", "טבע ונסים", "זכר ליציאת מצרים"], "refs": ["Exodus 13:16:1", "Exodus 20:2:1"], "hebrew": ["הנסים הנסתרים", "כל דברינו ומקרינו", "זכר ליציאת מצרים"], "preferredParts": {"Exodus 13:16:1": 3}}, {"topic": "covenant sanctuary", "phrases": ["mishkan", "tabernacle", "indwelling presence", "presence in the sanctuary", "purpose of the mishkan", "purpose of the tabernacle", "tabernaculo", "santuario", "presencia divina en el santuario", "משכן", "המשכן", "סוד המשכן", "שכינה במשכן"], "refs": ["Exodus 25:1:1"], "hebrew": ["המשכן", "כבוד ה"], "preferredParts": {}}, {"topic": "sacrifices", "phrases": ["sacrifices", "sacrifice", "sacrificial service", "meaning of a korban", "sacrificial symbolism", "korban", "korbanot", "animal offerings", "sacrificios", "sacrificio", "sentido de los sacrificios", "ofrendas", "קרבן", "קרבנות", "קורבן", "קורבנות", "טעם הקרבנות"], "refs": ["Leviticus 1:9:1"], "hebrew": ["הקרבנות", "גופו", "נפשו", "דם הקרבן"], "preferredParts": {"Leviticus 1:9:1": 2}}, {"topic": "holiness and restraint", "phrases": ["holiness", "be holy", "self restraint", "permitted excess", "permissible excess", "permitted pleasures", "naval birshut hatorah", "naval birshut ha torah", "sanctity", "santidad", "ser santo", "moderacion", "dominio propio", "exceso permitido", "מפני המותר", "קדושים תהיו", "קדושה", "נבל ברשות התורה", "פרישות", "מותרות"], "refs": ["Leviticus 19:2:2"], "hebrew": ["קדושים תהיו", "נבל ברשות התורה", "המותרות"], "preferredParts": {}}, {"topic": "love of neighbor", "phrases": ["love your neighbor", "love your fellow", "love one another", "love of neighbor", "love of others", "jealousy", "envy", "amar al projimo", "amaras a tu projimo", "amor al projimo", "envidia", "ואהבת לרעך כמוך", "אהבת הזולת", "קנאה", "לאהוב את חברו"], "refs": ["Leviticus 19:18:1"], "hebrew": ["ואהבת לרעך", "חייך קודמין", "קנאה"], "preferredParts": {}}, {"topic": "menorah", "phrases": ["menorah", "aharon s consolation", "aharon consolation", "aaron s consolation", "dedication of the princes", "dedication of the altar", "chanukah", "hanukkah", "hanuca", "menora", "consuelo de aaron", "consuelo de aharon", "dedicacion de los principes", "מנורה", "חנכת הנשיאים", "חנוכת הנשיאים", "חלשה דעתו", "חנוכה"], "refs": ["Numbers 8:2:1"], "hebrew": ["חנכת הנשיאים", "מנורה", "אהרן"], "preferredParts": {}}, {"topic": "spies", "phrases": ["spies", "sending the spies", "why moses sent", "scouts", "meraglim", "espias", "enviar espias", "exploradores", "שלח לך", "מרגלים", "המרגלים", "שליחות המרגלים"], "refs": ["Numbers 13:2:1"], "hebrew": ["מרגלים", "שלח לך אנשים"], "preferredParts": {"Numbers 13:2:1": 1}}, {"topic": "merivah", "phrases": ["merivah", "meribah", "moses struck the rock", "moshe struck the rock", "moses hit the rock", "sin of moses", "sin of moshe", "waters of strife", "moses hit a rock", "moises golpeo la roca", "pecado de moises", "aguas de meriva", "golpeo la roca", "מי מריבה", "חטא משה", "הכה בסלע", "הכאת הסלע", "mei merivah", "mei meriva", "me meriva", "meriva", "meriba", "aguas de meriba", "pecado de moshe", "pecado de moshe y aharon"], "refs": ["Numbers 20:8:1"], "hebrew": ["מי מריבה", "החטא", "הסלע"], "preferredParts": {"Numbers 20:8:1": 3}}, {"topic": "unity and love of Hashem", "phrases": ["shema", "unity of hashem", "oneness of hashem", "one god", "love hashem", "love of hashem", "with all your heart", "with all your soul", "adhere to hashem", "cleave to hashem", "devekut", "unidad de hashem", "unico dios", "amar a hashem", "amaras a hashem", "todo tu corazon", "toda tu alma", "apegarse a hashem", "שמע ישראל", "יחוד השם", "אחדות השם", "אהבת השם", "בכל לבבך", "בכל נפשך", "דבקות", "ולדבקה בו"], "refs": ["Deuteronomy 6:4:1", "Deuteronomy 6:5:1", "Deuteronomy 11:22:1", "Exodus 20:2:1"], "hebrew": ["היחוד", "הנפש המשכלת", "ולדבקה בו"], "preferredParts": {}}, {"topic": "animal compassion", "phrases": ["sending away the mother bird", "mother bird", "birds nest", "birds nest commandment", "shiluach haken", "shiluach ha ken", "animal compassion", "compassion for animals", "treatment of animals", "nido de pajaros", "madre del nido", "ahuyentar a la madre", "compasion por los animales", "שלוח הקן", "שילוח הקן", "קן צפור", "קן ציפור", "רחמים על בעלי חיים", "אכזריות", "shiluaj haken", "shiluaj ha ken", "shiluach haken", "not to become cruel", "become cruel", "develop compassion", "no volvernos crueles", "desarrollar compasion", "שלא נהיה אכזרים", "לא להיות אכזריים", "נרחם"], "refs": ["Deuteronomy 22:6:1"], "hebrew": ["לב אכזרי", "מדות הטובות", "וללמד אותנו המדות", "לא נהיה אכזרים", "ולא נרחם"], "preferredParts": {"Deuteronomy 22:6:1": 1}}, {"topic": "teshuvah", "phrases": ["repentance", "return to hashem", "returning to hashem", "circumcision of the heart", "circumcise the heart", "messianic choice", "teshuvah", "teshuva", "repentimiento", "retornar a hashem", "regresar a hashem", "circuncision del corazon", "תשובה", "ושבת עד", "מילת הלב", "ומל ה", "ימות המשיח"], "refs": ["Deuteronomy 30:6:1", "Deuteronomy 30:11:1"], "hebrew": ["ומל", "בחירתם בטוב", "על התשובה הנזכרת"], "preferredParts": {}}, {"topic": "Merivah source certainty", "phrases": ["what was the sin at merivah", "unclear sin", "sin is unclear", "sin is not clear", "uncertainty of the sin", "what exactly was the sin", "what exactly was moses sin", "pecado no esta claro", "pecado no es claro", "pecado de moises no esta claro", "cual fue exactamente el pecado", "החטא אינו מתפרסם", "מה בדיוק היה החטא", "החטא לא ברור", "is not clear in the verse itself", "not clear in the verse", "sin is not clear in the verse", "sin of moshe and aharon", "not clear in scripture", "unclear in the text", "no esta claro en el versiculo mismo", "no esta claro en el versiculo", "pecado de moshe y aharon en mei meriva", "חטא משה ואהרן", "לא ברור בפסוק", "לא מתפרסם בכתוב"], "refs": ["Numbers 20:8:1"], "hebrew": ["החטא במשה ואהרן", "אינו מתפרסם בכתוב"], "preferredParts": {"Numbers 20:8:1": 1}}, {"topic": "Compassion moral formation", "phrases": ["why refine human character", "why the commandments refine character", "virtues learned from animal commandments", "moral education in animal commandments", "refina el caracter", "refinar el caracter", "educacion moral", "ללמד המדות הטובות", "לזקק את נפשותינו", "תיקון המדות"], "refs": ["Deuteronomy 22:6:1"], "hebrew": ["וללמד אותנו המדות הטובות", "לזקק את נפשותינו"], "preferredParts": {"Deuteronomy 22:6:1": 3}}, {"topic": "Near command and repentance", "phrases": ["the command is near", "commandment is near", "not beyond reach", "not far from you", "command of repentance", "commandment of repentance", "mandamiento cercano", "precepto de arrepentimiento", "no esta lejos", "מצוות התשובה", "מצות התשובה", "לא נפלאת", "לא רחוקה", "המצווה הזאת", "המצוה הזאת"], "refs": ["Deuteronomy 30:11:1", "Deuteronomy 30:6:1"], "hebrew": ["על התשובה הנזכרת", "ושבת עד", "בפיהם"], "preferredParts": {}}];
const BOOKS=WORKS.map(x=>x.book);
const license='https://creativecommons.org/publicdomain/zero/1.0/';
const ARCHIVE_SCOPE='All five archived default Torah commentary nodes of Ramban; Genesis Introduction and Foreword and the four other Introductions excluded; other works not included.';
const locked=new WeakSet();
const indexes=new WeakMap();
const expanded=new WeakMap();
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const metadataKeys=['schemaVersion','personaId','authorLabel','work','kind','book','language','version','versionSource','license','licenseUrl','sourceExport','exportSha256','scope','excludedNamedNodes'];
const notes={
 'Genesis 1:1:1':'Ramban discusses a tradition as quoted by Rashi and develops his own explanation. Distinguish quoted authorities from his view; do not derive contemporary territorial or ethnic judgments from ancient commentary.',
 'Genesis 1:1:3':'Ramban’s authored explanation of creation from nothing and primordial matter, not a modern scientific claim.',
 'Genesis 12:6:1':'Ramban’s interpretation of ancestral acts and their significance for descendants; not a promise or inference about an individual’s future.',
 'Genesis 12:10:1':'An attributed interpretive criticism of Avraham and his descent to Egypt; do not turn that reading into actual unrecorded thoughts or universal blame for suffering.',
 'Exodus 7:3:1':'Ramban offers two accounts of Pharaoh’s hardening and cites earlier Midrash. Distinguish quoted tradition, Ramban’s own explanations, Sforno or Rambam, and what Pharaoh personally said. No categorical modern moral diagnosis.',
 'Exodus 13:16:1':'This multi-excerpt commentary moves from tefillin language to remembrance, miracles and providence. The discussion of miracles and the hidden miracle teaching lies in later excerpts; do not infer absent parts or claim all parts were offered.',
 'Leviticus 1:9:1':'Ramban cites other interpreters and offers his own explanations of sacrificial service; these are source-specific interpretations, not present practical ritual instructions.',
 'Leviticus 19:2:2':'Ramban’s distinction between technical permissibility and holiness/self-restraint; do not attribute Rashi’s quoted opening words to Ramban’s own view.',
 'Numbers 8:2:1':'Ramban quotes Rashi/Midrash, asks a question, and explains a further tradition linked to the later dedication; distinguish quoted traditions and Ramban’s commentary from words actually spoken by Aharon.',
 'Numbers 13:2:1':'Ramban discusses and tests other readings of sending the spies; distinguish attributed authorities and his own contextual account.',
 'Numbers 20:8:1':'Ramban explicitly observes that the sin at Merivah is not clearly disclosed and discusses other commentators’ explanations before his interpretation. No unsupported certainty or claim another interpreter’s view is his own.',
 'Deuteronomy 22:6:1':'Ramban examines animal-related commandments and compassion as moral education, citing other authors. Do not replace practical halachic guidance with an imagined universal ruling.',
 'Deuteronomy 30:6:1':'Ramban’s theological contrast between choice in this world and a future change of inclination; no guarantee of present-day personal outcomes.',
}; 
export const isRambanOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id==='ramban'&&figure.name==='Ramban';
async function readBook(spec,raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('Wrong Ramban book bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata;
 if(d.schemaVersion!==1||!m||metadataKeys.some(k=>!Object.hasOwn(m,k))||m.schemaVersion!==1||m.personaId!=='ramban'||m.authorLabel!=='Ramban'||m.work!=='Ramban on '+spec.book||m.book!==spec.book||m.kind!=='work'||m.language!=='he'||m.version!=='Sefaria Vocalized Edition'||m.versionSource!=='https://www.sefaria.org/'||m.license!=='CC0'||m.licenseUrl!==license||m.exportSha256!==spec.exportSha256||JSON.stringify(m.excludedNamedNodes)!==JSON.stringify(spec.excludedNamedNodes)||!Array.isArray(d.segments)||d.segments.length!==spec.parts)throw Error('Wrong authored book scope');
 const refs=new Map();const rows=[];
 for(const r of d.segments){
  const canonical=new RegExp('^Ramban on '+spec.book+' (\\d+):(\\d+):(\\d+)$').exec(r.ref);
  if(!canonical||r.chapter!==+canonical[1]||r.verse!==+canonical[2]||r.segment!==+canonical[3]||r.url!=='https://www.sefaria.org/Ramban_on_'+spec.book+'.'+r.chapter+'.'+r.verse+'.'+r.segment||!/^work-[a-f0-9]{20}$/.test(r.id)||!Number.isInteger(r.part)||r.part<1||!Number.isInteger(r.parts)||r.parts<r.part||r.parts>6||!Number.isInteger(r.parshaId)||r.parshaId<1||r.parshaId>54)throw Error('Wrong Ramban locator');
  const partList=refs.get(r.ref)||[];partList.push([r.part,r.parts]);refs.set(r.ref,partList);
  const suffix=r.ref.replace('Ramban on ','');const context=notes[suffix]||'Exact excerpt of Ramban’s authored Torah commentary, not a verbatim record of this imagined conversation.';
  const partNote=r.parts>1?'Excerpt '+r.part+' of '+r.parts+' from this exact canonical commentary locator. Read all consecutively numbered excerpts for the complete archived segment. ': '';
  rows.push({id:'ramban-'+r.id,personaIds:['ramban'],kind:'commentary',author:'Ramban',ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,parshaIds:[r.parshaId],url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:m.licenseUrl,attribution:'Sefaria Vocalized Edition (CC0); exact archived default commentary node.',sourceSpeaker:partNote+context,sourceSpeakerLocale:'en',sourceLanguage:'he',evidenceRole:'authored-commentary',keywords:[],rambanCorpus:true,rambanBook:spec.book,chapter:r.chapter,verse:r.verse,segment:r.segment,excerptPart:r.part,excerptParts:r.parts});
 }
 if(refs.size!==spec.refs||[...refs.values()].some(p=>p.length!==p[0][1]||p.some((x,i)=>x[0]!==i+1||x[1]!==p.length)))throw Error('Incomplete Ramban multipart source');
 const parsed=parseLedgerSources({version:1,entries:rows});
 if(parsed.length!==rows.length)throw Error('Invalid Ramban source row');
 return parsed;
}
export async function readRambanCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete authored corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>readBook(w,raws[i])))).flat();
 if(all.length!==2425||new Set(all.map(s=>s.id)).size!==2425||new Set(all.map(s=>s.ref)).size!==2128)throw Error('Wrong Ramban corpus count');
 const result=Object.freeze(all.map(r=>Object.freeze({...r,personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds),keywords:Object.freeze(r.keywords)})));locked.add(result);return result;
}
let cache=null,inFlight=null;
export async function fetchRambanCorpus(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),12000);
 try{
  const raw=await Promise.all(WORKS.map(async w=>{
   const r=await fetch(w.path,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing Ramban source book');
   return await r.arrayBuffer();
  }));
  return await readRambanCorpus(raw);
 }catch{return []}finally{a.abort();clearTimeout(timer)}
}
export function loadRambanCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!inFlight)inFlight=fetchRambanCorpus().then(rows=>{if(locked.has(rows))cache=rows;return rows}).finally(()=>{inFlight=null});
 return inFlight;
}
export function expandRambanShelf(seed,corpus){
 if(!locked.has(corpus))return seed;
 // Existing source marker IDs win; preserve only this author's prior rows.
 const own=Array.isArray(seed)?seed.filter(r=>r.author==='Ramban'&&r.personaIds?.includes('ramban')):[];
 if(!own.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}
 const previous=bySeed.get(seed);if(previous)return previous;
 const ids=new Set(corpus.map(r=>r.id));
 // Preserve old marker identities, but never drop a canonical archived part merely because a legacy item has the same words.
 const result=Object.freeze([...own.filter(r=>!ids.has(r.id)),...corpus]);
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
const hebNum='(?:[א-ת]{1,2}[״"]?[א-ת]|[א-ת]{1,3})(?:[׳״\'"])?';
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
const noRef=/\b(?:torat haadam|torat ha.adam|shaar ha.gemul|sha.ar ha.gemul|milchamot hashem|milhamot hashem|iggeret ha.ramban|ig(g)?eret ramban|letter of ramban|letter from ramban|sefer ha.mitzvot|disputation of barcelona|barcelona disputation|commentary on job|comentario sobre job|carta del ramban)\b|תורת האדם|שער הגמול|מלחמות השם|מלחמות ה׳|אגרת הרמב|איגרת הרמב|ספר המצוות|ויכוח ברצלונה|פירוש איוב|\b(?:derekh hashem|derech hashem|mesillat yesharim|mesilat yesharim|mishneh torah|guide for the perplexed|nefesh hachayim|resisei layla|or amim|or ammim|light of the nations)\b|דרך השם|דרך ה׳|מסילת ישרים|משנה תורה|מורה נבוכים|נפש החיים|רסיסי לילה|אור עמים/iu;
function explicitTargetTail(t){
 let m=new RegExp('^\\s*(?:[:,.]\\s*)?(?:(?:'+chapterMarker+')\\s+('+numeral+')|([0-9]{1,3})|('+hebNum+')(?=\\s*(?:[:.]|'+verseMarker+'\\s|$)))','iu').exec(t);
 if(!m)return {chapter:null,verse:null,segment:null,explicit:false};
 const chapter=asNumber(m[1]||m[2]||m[3]);let rest=t.slice(m[0].length);
 m=new RegExp('^\\s*(?:(?:[:.])\\s*('+numeral+')|(?:[,;]\\s*)?'+verseMarker+'\\s+('+numeral+'))','iu').exec(rest);
 const verse=m?asNumber(m[1]||m[2]):null;rest=m?rest.slice(m[0].length):rest;
 m=new RegExp('^\\s*(?:(?:[:.])\\s*([0-9]{1,3})|(?:[,;]\\s*)?'+segmentMarker+'\\s+([0-9]{1,3}))','iu').exec(rest);
 const segment=m?asNumber(m[1]||m[2]):null;
 return {chapter,verse,segment,explicit:true};
}
const resetPattern=/\b(?:across (?:your |the )?(?:whole|entire) (?:torah )?commentary|across all (?:five )?books|all (?:five )?books|whole (?:torah )?commentary|entire commentary|toda (?:tu |la )?(?:obra|comentario)|todos los (?:cinco )?libros|en todo tu comentario|de forma general)\b|בכל חמשת החומשים|בכל פירושך|בכל התורה|כל החומשים|בכללות/iu;
const parshaPattern=/\b(?:this parsha|this week.s parsha|this portion|current parsha|esta parasha|esta parashat|esta porcion)\b|בפרשה הזאת|בפרשת השבוע|בפרשה זו/iu;
export function resolveRambanScope(question,prior=null,parsha=null){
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
 if(external||namedIntro)return {mode:'unavailable',targets:[],reason:'Named work or introduction is outside the locally verified Ramban Torah commentary corpus.',external:external||false};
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
const matches=(r,t)=>r.rambanBook===t.book&&(!t.chapter||r.chapter===t.chapter)&&(!t.verse||r.verse===t.verse)&&(!t.segment||r.segment===t.segment);
const validTarget=t=>BOOKS.includes(t.book)&&(t.chapter===null||Number.isInteger(t.chapter)&&t.chapter>=1&&t.chapter<=limitByBook[t.book])&&(t.verse===null||Number.isInteger(t.verse)&&t.verse>=1&&t.chapter!==null)&&(t.segment===null||Number.isInteger(t.segment)&&t.segment>=1&&t.verse!==null);
function getIndex(corpus){
 let result=indexes.get(corpus);if(result)return result;
 const rows=corpus.filter(r=>r.rambanCorpus&&r.author==='Ramban');
 const groups=new Map();for(const row of rows){let a=groups.get(row.ref);if(!a){a={ref:row.ref,rows:[],text:'',first:row};groups.set(row.ref,a)}a.rows.push(row);a.text+=' '+norm(row.hebrew)}
 result=[...groups.values()];indexes.set(corpus,result);return result;
}
const stop=new Set('what which about does would could should how why your this that tell explain with from where when more please answer say the and hashem god que cual como por para sobre esto este estas unas una usted usted explica dice hablar quiero dios hashem מה איך למה האם אשר איך הסבר בבקשה אומר אמר זאת אלה שמות פירוש ספורנו פרק פסוק השם תורה'.split(' '));
const words=q=>new Set(q.split(' ').filter(x=>x.length>=3&&!stop.has(x)&&/[א-ת]/u.test(x)));
const topicNorm=TOPICS.map(t=>({phrases:t.phrases.map(norm),refs:t.refs.map(x=>'Ramban on '+x),hebrew:t.hebrew.map(norm)}));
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
// Each source row is one exact, immutable archive part. Pagination limits
// *offers* (not the verified corpus) to 6 rows / 6500 Hebrew code units.
const MAX_ROWS=6,MAX_CHARS=6500;
const PART_WORD='(?:parts?|excerpts?|fragments?|partes?|fragmentos?|extractos?|קטע(?:ים)?|חלק(?:ים)?)';
const numberPart='(?:[0-9]{1,2}|[א-ת]{1,2}[׳״\'"]?)';
const partNumber=q=>{const m=new RegExp('(?<![\\p{L}\\p{N}])'+PART_WORD+'\\s+('+numberPart+')(?![\\p{L}\\p{N}])','iu').exec(strip(q));return m?asNumber(m[1]):null};
const nextPart=q=>/(?:\b(?:next|following) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:siguiente(?:s)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) siguiente(?:s)?)\b|הקטע הבא|הקטעים הבאים|חלק הבא|החלק הבא|החלקים הבאים|המשך לקריאה)/iu.test(strip(q));
const previousPart=q=>/(?:\b(?:previous|preceding|prior) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:anterior(?:es)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) anterior(?:es)?)\b|הקטע הקודם|הקטעים הקודמים|החלק הקודם|החלקים הקודמים)/iu.test(strip(q));
const locatorFor=g=>target(g.first.rambanBook,g.first.chapter,g.first.verse,g.first.segment);
const cleanScope=s=>{const {pages,lastRefs,pageError,...rest}=s;return rest};
const summary=(g,rows)=>{const offered=rows.map(r=>r.excerptPart).sort((x,y)=>x-y);return {ref:g.ref,offeredParts:offered,totalParts:g.rows.length,complete:offered.length===g.rows.length,nextPart:offered.length&&offered.at(-1)<g.rows.length?offered.at(-1)+1:null,previousPart:offered.length&&offered[0]>1?offered[0]-1:null}};
function pageFrom(g,start,maxRows=MAX_ROWS,maxChars=MAX_CHARS,one=false){
 const out=[];let length=0;
 for(const r of g.rows.filter(x=>x.excerptPart>=start)){
  if(out.length>=maxRows||length+r.hebrew.length>maxChars||one&&out.length)break;
  out.push(r);length+=r.hebrew.length;
 }
 return out;
}
// For broad reading the best matching source part may lie late in a long
// segment. Only start from a reviewed topic/lexical match, with its actual
// part number. Exact locator requests always start at part one unless
// explicitly paginated; no cross-ref fallback for a missing/invalid locator.
function broadStart(g,question){
 const q=norm(question),tokens=words(q);let best=1,score=0;
 for(const r of g.rows){
  const txt=norm(r.hebrew);let hit=0;
  for(const t of TOPICS){
   if(!t.refs.includes(g.ref.replace('Ramban on ',''))||!t.phrases.map(norm).some(k=>contains(q,k)))continue;
   const preferred=t.preferredParts?.[g.ref.replace('Ramban on ','')];
   if(preferred===r.excerptPart)hit+=100*t.phrases.map(norm).filter(k=>contains(q,k)).reduce((n,k)=>n+Math.max(1,k.split(' ').length),0);
   for(const k of t.hebrew.map(norm))if(contains(txt,k))hit+=4;
  }
  for(const k of tokens)if(contains(txt,k))hit+=3;
  if(hit>score){best=r.excerptPart;score=hit}
 }
 return best;
}
function failed(scope,reason){return {scope,sources:[],available:false,reason,pages:[]}}
export function selectRambanTurn(corpus,question,prior=null,parsha=null){
 let scope=resolveRambanScope(question,prior,parsha);
 if(!locked.has(corpus)||scope.mode==='unavailable')return failed(scope,scope.reason||'Local verified corpus unavailable.');
 const groups=getIndex(corpus);
 let scopes=scope.mode==='pinned'?scope.targets:scope.mode==='parsha'?[{parshaId:scope.parshaId}]:[];
 if(scope.mode==='pinned'&&scopes.some(t=>!validTarget(t)||!groups.some(g=>matches(g.first,t))))return failed(scope,'No exact authored commentary for the requested locator in the verified default nodes.');
 const follow=/^(?:can you explain that|could you explain that|can you expand(?: on that)?|could you expand(?: on that)?|could you elaborate|what does that mean|what do you mean|can you tell me (?:a bit )?more|tell me (?:a bit )?more|explain further|go on|puedes explicar eso|puedes explicarlo|puede explicarlo|me lo explicas mejor|puedes profundizar|podrias profundizar|explica mas|puedes ampliar|podrias ampliar|que significa eso|que quieres decir|puedes decirme mas|אפשר להסביר את זה|אפשר להרחיב|תוכל להרחיב|אפשר להעמיק|תפרט|תסביר עוד|מה זה אומר|מה הכוונה)/iu.test(norm(question));
 const prevPages=Array.isArray(prior?.pages)?prior.pages:[];
 const requested=scope!==prior&&scope.mode==='pinned'&&!/(?:חלק|parts?|excerpts?|fragments?|partes?|fragmentos?|extractos?)/iu.test(question)?null:partNumber(question),next=nextPart(question),previous=previousPart(question);
 const explicitPage=requested!==null||next||previous;
 if(!explicitPage&&scope===prior&&scope.pageError)return failed(scope,scope.pageError);
 // A page command is meaningful only for one unambiguous current locator.
 // It cannot invent a ref, broaden an invalid scope, or reuse another sage.
 let exact=scope.mode==='pinned'&&scopes.length===1?groups.filter(g=>matches(g.first,scopes[0])):[];
 if(explicitPage&&exact.length!==1){
  const sameScope=scope===prior||JSON.stringify(cleanScope(scope))===JSON.stringify(cleanScope(prior||{}));
  if(sameScope&&prevPages.length===1){
   const g=groups.find(x=>x.ref===prevPages[0].ref);
   if(g&&(!scopes.length||scopes.some(t=>t.parshaId?g.first.parshaIds.includes(t.parshaId):matches(g.first,t))))exact=[g];
  }
  if(exact.length!==1)return failed(scope,'Specify one exact Ramban commentary reference before requesting a numbered, next, or previous excerpt.');
 }
 if(exact.length===1){
  const g=exact[0],old=prevPages.find(x=>x.ref===g.ref),same=scope===prior;
  scope={...cleanScope(scope),mode:'pinned',targets:[locatorFor(g)],reason:null,external:scope.external||false};
  // Ordinary follow-up retains the previous exact subset; an explicit switch
  // to this reference starts at one even if seen on an older page.
  let rows=[];
  if(requested!==null){if(requested<1||requested>g.rows.length){const reason='Requested excerpt number does not exist in this exact commentary.';return failed({...scope,pages:old?[old]:[],pageError:reason},reason)}rows=pageFrom(g,requested,MAX_ROWS,MAX_CHARS,true)}
  else if(next){
   if(!old||!old.offeredParts?.length)return failed(scope,'No earlier excerpt page for this exact commentary; name the locator or first excerpt.');
   if(old.nextPart===null)return failed({...scope,pages:[old]},'The final archived excerpt for this exact commentary has already been reached. No later excerpt.');
   rows=pageFrom(g,old.nextPart);
  }else if(previous){
   if(!old||!old.offeredParts?.length)return failed(scope,'No earlier excerpt page for this exact commentary.');
   if(old.previousPart===null)return failed({...scope,pages:[old]},'Already at the first archived excerpt; no earlier excerpt.');
   // Recompute the prior bounded page by walking backward without splitting.
   let chars=0;for(let i=old.previousPart-1;i>=0;i--){const r=g.rows[i];if(rows.length>=MAX_ROWS||chars+r.hebrew.length>MAX_CHARS)break;rows.unshift(r);chars+=r.hebrew.length}
  }else if(same&&old&&old.offeredParts?.length){rows=g.rows.filter(r=>old.offeredParts.includes(r.excerptPart))}
  else rows=pageFrom(g,1);
  const pages=[summary(g,rows)];return {scope:{...scope,pages},sources:rows,available:rows.length>0,reason:null,pages};
 }
 // Keep the actual offered slices on an ordinary clarification, including
 // a broad, chapter, or comparison read whose best source is a late part.
 if(!explicitPage&&follow&&(scope===prior||scope.mode==='broad'&&prior?.mode==='broad'&&!resetPattern.test(strip(question)))&&prevPages.length){
  const out=[],pages=[];let chars=0;
  for(const p of prevPages){const g=groups.find(x=>x.ref===p.ref);if(!g)continue;const rows=g.rows.filter(r=>p.offeredParts?.includes(r.excerptPart));if(!rows.length||out.length+rows.length>MAX_ROWS||chars+rows.reduce((n,r)=>n+r.hebrew.length,0)>MAX_CHARS)continue;
   chars+=rows.reduce((n,r)=>n+r.hebrew.length,0);out.push(...rows);pages.push(summary(g,rows))}
  if(out.length){const omittedTargets=scopes.length>1?scopes.filter(t=>!pages.some(p=>groups.some(g=>g.ref===p.ref&&matches(g.first,t)))):[];return {scope:{...scope,pages},sources:out,available:true,reason:null,pages,omittedTargets}}
 }
 const priorRefs=scope.mode==='broad'&&follow&&prior?.mode==='broad'&&Array.isArray(prior.lastRefs)?prior.lastRefs:[];
 const ranked=scopes.length?scopes.map(t=>rank(groups.filter(g=>t.parshaId?g.first.parshaIds.includes(t.parshaId):matches(g.first,t)),question,parsha)): [priorRefs.length?rank(groups.filter(g=>priorRefs.includes(g.ref)),question,parsha):rank(groups,question,parsha).filter(x=>x.matched)];
 let running=0;const chosen=[],seen=new Map(),order=[];
 function addPart(g,row){
  if(!row||chosen.length>=MAX_ROWS||running+row.hebrew.length>MAX_CHARS)return false;
  let a=seen.get(g.ref);if(!a){a=[];seen.set(g.ref,a);order.push(g)}
  if(a.some(r=>r.id===row.id))return false;
  a.push(row);running+=row.hebrew.length;chosen.push(row);return true;
 }
 function offer(g,onlyFirst=false){
  if(seen.has(g.ref))return false;
  const start=scope.mode==='pinned'&&scopes.some(t=>t.chapter&&t.verse&&matches(g.first,t))?1:broadStart(g,question);
  const allLen=g.rows.reduce((n,r)=>n+r.hebrew.length,0);
  const room=MAX_CHARS-running;
  const rows=!onlyFirst&&g.rows.length<=MAX_ROWS-chosen.length&&allLen<=room?g.rows:pageFrom(g,start,MAX_ROWS-chosen.length,room,onlyFirst);
  let ok=false;for(const row of rows)if(addPart(g,row))ok=true;return ok;
 }
 // In a comparison, reserve a full first part from each explicitly named
 // locator before extending. If the strict budget cannot fit all requested
 // locators, report which ones are omitted, never silently substitute.
 const isComparison=scopes.length>1;
 for(const list of ranked)for(const item of list)if(offer(item.g,isComparison))break;
 if(isComparison){
  for(const g of order){const rows=seen.get(g.ref);for(const row of g.rows.filter(r=>r.excerptPart>rows.at(-1).excerptPart)){if(!addPart(g,row))break}}
 }else for(const item of ranked.flat().sort((a,b)=>b.rank-a.rank||a.i-b.i))offer(item.g);
 const pages=order.map(g=>summary(g,seen.get(g.ref)));
 const omittedTargets=isComparison?scopes.filter(t=>!order.some(g=>matches(g.first,t))):[];
 // Maintain deterministic source grouping/order; all exact selected parts
 // have their original IDs and book text. The explicit page metadata is
 // supplied alongside sources, even if the model elects not to cite a row.
 const out=order.flatMap(g=>seen.get(g.ref).sort((a,b)=>a.excerptPart-b.excerptPart));
 const saved={...cleanScope(scope),pages,...(scope.mode==='broad'?{lastRefs:[...seen.keys()]}:{})};
 return {scope:saved,sources:out,available:out.length>0,reason:out.length?null:'No relevant exact local excerpt located. General reflection is still allowed, without inventing a quote.',pages,omittedTargets};
}
export function wrapRambanTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};
 if(json)try{base=JSON.parse(json)}catch{return null}
 const context={...base,authored_source_scope:{author:'Ramban',corpus:ARCHIVE_SCOPE,scope:turn.scope,available:turn.available,reason:turn.reason||null,pages:turn.pages||[],omittedTargets:turn.omittedTargets||[],source_rule:'Use exact offered Hebrew authored excerpts for quotations and source-specific claims. Course ledger summaries, other sages, and an imagined voice are not direct Ramban quotations. A turn includes only bounded exact numbered excerpts (not the complete chapter or necessarily the complete commentary locator). The page metadata states offered parts and the total. Do not speak for or quote absent parts. For a requested exact locator with incomplete coverage, briefly distinguish the currently offered excerpts and indicate the user can request the next excerpt or a specific excerpt number; if the end/invalid/ambiguous message applies, explain that without changing reference. For a comparison, identify an omitted requested locator if budget cannot offer it. Citations and labels should appear in the reading panel, not interrupt the warm persona’s voice. Keep the ordinary warm explanatory voice and answer general or personal reflections without pretending an unavailable passage is present; no invented citations or blanket refusal. If the explicit locator has no source, say so briefly and avoid shifting to another book or chapter without being asked.'}};
 const g='<grounding_context>\n'+JSON.stringify(context,null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
