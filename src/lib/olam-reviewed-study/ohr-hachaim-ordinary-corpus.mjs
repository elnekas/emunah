// Ordinary Ohr HaChaim: five exact archived default nodes. Local, immutable,
// optional citation evidence, never fetched globally or from a live Sefaria API.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
export const WORKS=Object.freeze([{"book": "Genesis", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/genesis-01-25.json", "sha256": "0dc771a3b9b8864468aafd67b3a5d2adc8b3b4b0850fa35b23cf86c7ea96a34f", "bytes": 975688, "parts": 654, "refs": 652, "exportSha256": "2773ee0be76dffce91b0513373a061ecb0a5a7c9debcb77a2cde226bae98d647", "excludedNamedNodes": [], "chapterRange": [1, 25]}, {"book": "Genesis", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/genesis-26-50.json", "sha256": "5c35349bf64963e39a4fbdc527505b59ad2cc300afe3a02a1d0370bce49a9da5", "bytes": 1059295, "parts": 910, "refs": 909, "exportSha256": "2773ee0be76dffce91b0513373a061ecb0a5a7c9debcb77a2cde226bae98d647", "excludedNamedNodes": [], "chapterRange": [26, 50]}, {"book": "Exodus", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/exodus.json", "sha256": "51132388bd533cabe43d0d75c11b6bff91c54d23a720b3102e7bb29e495b2166", "bytes": 1998647, "parts": 1409, "refs": 1409, "exportSha256": "5008535a98934a2d8eb5ee41d9a37c1a18f46264ff7f61d107c4695c8f7b03ae", "excludedNamedNodes": [], "chapterRange": [1, 40]}, {"book": "Leviticus", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/leviticus.json", "sha256": "45fb5a97865fac087478ebb85083c9a23bc15f1afd1e19858e7d4a01565fe5a9", "bytes": 1570494, "parts": 939, "refs": 938, "exportSha256": "9eb26ea26e84e618c34a7b94ce99f10ce0be021d93b61b2383e2afc996982576", "excludedNamedNodes": [], "chapterRange": [1, 27]}, {"book": "Numbers", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/numbers.json", "sha256": "1b0914d35dfc1c57bd9740d9d77759b0617f786fb3320d1a91fcb154bc5f6428", "bytes": 1613484, "parts": 1054, "refs": 1054, "exportSha256": "da62d806b80e86a56891a28b9d7a7ead148ae446fb4a72424a6663ef554e8a62", "excludedNamedNodes": [], "chapterRange": [1, 36]}, {"book": "Deuteronomy", "path": "/olam-katan/ohr-hachaim-native-corpus-v1/deuteronomy.json", "sha256": "362c0a31cc4278fac895dfbb6945ae6a9e4285bbef3a78e4bf43ad41123335f8", "bytes": 1154053, "parts": 902, "refs": 902, "exportSha256": "e61c887c196af228d405b67d2853c32aa59671f0d154ec9051bd64908f29367b", "excludedNamedNodes": [], "chapterRange": [1, 34]}].map(w=>Object.freeze({...w,chapterRange:Object.freeze([...w.chapterRange])})));
const TOPICS=[{"topic": "one speech then ordering", "phrases": ["one divine utterance", "one creative utterance", "one initial utterance", "one utterance", "creating everything in one", "six days of arranging", "arranging over six days", "arrange in six days", "arranging it over six days", "preparing the materials", "build a palace", "creation then tikkun", "one statement and six days", "una sola expresion divina", "una sola expresion", "ordenarlo durante seis dias", "ordenar durante seis dias", "materiales de un palacio", "construir un palacio", "creacion y tikun", "בריאת הכל במאמר אחד", "מאמר אחד", "תיקונו בששת ימים", "תיקון בששת ימים", "ששת ימים", "הכנת אבנים ועצים", "בניית ארמון", "בניית פלטרין"], "refs": ["Genesis 1:1:7"], "hebrew": ["מאמר אחד", "ששת ימים", "תקן"], "preferredParts": {}}, {"topic": "Shabbat partnership renewal", "phrases": ["observing shabbat", "shabbat partner", "partner in creation", "partnership in creation", "shabbat make a person a partner", "shabbat renewal", "weekly renewal", "shabbat", "sabbath and creation", "observancia del shabat", "socia en la creacion", "socio en la creacion", "socio de la creacion", "renovacion semanal", "shabat", "שמירת השבת", "שותף במעשה בראשית", "שותף לבריאה", "שבת ובריאה", "שותף להקב", "ויכולו", "חידוש הבריאה"], "refs": ["Genesis 2:3:6"], "hebrew": ["שותף", "מעשה בראשית", "שבת"], "preferredParts": {}}, {"topic": "Yaakov and Israel naming", "phrases": ["yaakov and israel names", "yaakov vs israel", "yaakov versus israel", "why does the torah call him yaakov", "yaakov at times of grief", "israel when joy", "jacob and israel names", "jacob in sorrow", "yaakov sorrow or joy", "yaakov in grief", "name changes with sorrow", "yaakov momentos de duelo", "jacob momentos de duelo", "israel cuando vuelven", "yaakov e israel", "nombre yaakov", "nombre israel", "יעקב וישראל", "קוראת לו יעקב", "שם יעקב", "שם ישראל", "יעקב בזמני אבל", "צער וישראל", "שמחה והשררה", "יעקב בשעת צער", "ישראל בשעת שמחה"], "refs": ["Genesis 47:28:4"], "hebrew": ["יעקב", "ישראל", "שמחה", "צער"], "preferredParts": {"Genesis 47:28:4": 1}}, {"topic": "sea faith action mercy", "phrases": ["faith and action", "faith and action at sea", "stop crying out", "tell israel to move forward", "move forward at sea", "why did hashem tell moshe to stop", "moshe to stop praying", "sea and mercy", "emunah and action", "nachshon", "faith and mercy", "faith and action relate to his mercy", "dejar de clamar", "israel avanzara", "fe y la accion", "fe y accion", "accion con la misericordia", "fe y misericordia", "mar y fe", "מה תצעק אלי", "דבר אל בני ישראל ויסעו", "ויסעו", "אמונה ובטחון ומעשה", "אמונה ומעשה", "מידת הרחמים", "מדת הרחמים", "נחשון", "קריעת ים סוף ואמונה"], "refs": ["Exodus 14:15:2"], "hebrew": ["ויסעו", "רחמים", "בטחון"], "preferredParts": {}}, {"topic": "cooperative Torah learning", "phrases": ["learning together", "sharpening one another", "sharpen each other", "explaining the torah", "welcoming face", "cooperative torah learning", "unity and torah learning", "prepare for sinai", "preparing for sinai", "learn together at sinai", "learning together at sinai", "study together with kindness", "aprender juntos", "agudizar el entendimiento", "explicarse la tora", "explicar la tora con amabilidad", "prepararse para sinai", "estudiar juntos", "estudiar juntos en sinai", "להתחבר בלב שלם", "לחדד ולהסביר", "להסביר פנים זה לזה", "חידוד זה לזה", "להסביר פנים", "לימוד משותף", "הכנה לקבלת התורה", "ויחן שם ישראל"], "refs": ["Exodus 19:2:6", "Exodus 19:2:4", "Exodus 19:2:5"], "hebrew": ["יחד", "לחדד", "להסביר פנים", "בלב שלם"], "preferredParts": {}}, {"topic": "Mishkan among them", "phrases": ["shechinah dwell among them", "dwell among them", "dwell within them", "rather than inside the mishkan", "within them not in it", "mishkan four camps", "four camps", "shechinah and mishkan", "mishkan among the people", "among them rather than", "shejina habitara entre ellos", "habitara entre ellos", "dentro del mishkan", "cuatro campamentos", "mishkan entre ellos", "ושכנתי בתוכם ולא בתוכו", "בתוכם ולא בתוכו", "ושכנתי בתוכם", "ארבעת הדגלים", "דגלים סביב המשכן", "שכינה בתוך ישראל", "משכן בתוך ישראל"], "refs": ["Exodus 25:8:3"], "hebrew": ["בתוכם", "הדגלים", "שכינה"], "preferredParts": {}}, {"topic": "Moshe through Israel mikem", "phrases": ["moshes exceptional closeness", "moshes closeness to the shechinah", "closeness to the shechinah came through", "closeness through israel", "moshe through the people", "moshe through israel", "mikem", "moshe and shechinah through israel", "cercania de moshe a la shejina", "cercania excepcional de moshe", "traves del pueblo de israel", "leer mikem", "mikem", "כי יקריב מכם", "הקרבת משה לשכינה", "באמצעות ישראל", "קרבת משה לשכינה", "משה ושכינה", "מכם"], "refs": ["Leviticus 1:2:10"], "hebrew": ["משה", "באמצעות", "ישראל"], "preferredParts": {}}, {"topic": "repeated transmission accuracy", "phrases": ["successive groups", "teach in successive groups", "each group repeating", "each group repeating the teaching", "repeated teaching", "detect a change in what was heard", "detect a change", "detect differences in transmission", "moshe teaches in groups", "pedagogical repetition", "grupos sucesivos", "repetir la ensenanza", "detecta diferencias", "detectar diferencias", "diferencias en lo escuchado", "moshe ensena en grupos", "שנה לקבוצות", "קבוצות זו אחר זו", "שנה לכתות", "חזרת הדברים", "חזרת הדברים בין הכתות", "השתנות בנשמע", "שינוי בנשמע", "משה שנה"], "refs": ["Leviticus 19:2:1"], "hebrew": ["נשמע", "כת", "שנה"], "preferredParts": {"Leviticus 19:2:1": 1}}, {"topic": "unity and nonrevenge", "phrases": ["not taking revenge", "not bearing a grudge", "unity of hearts", "unity of hashems name", "unity of the divine name", "revenge and unity", "grudge and unity", "love your neighbor", "love your neighbour", "no vengarse", "guardar rencor", "unidad de los corazones", "unidad del nombre de hashem", "no tomar venganza", "amor al projimo", "לא תקום ולא תטור", "לא תיקום ולא תיטור", "לא תקום", "לא תטור", "נקמה", "ייחוד הלבבות", "יחוד הלבבות", "ייחוד שמו", "יחוד שמו", "אחדות הלבבות"], "refs": ["Leviticus 19:18:1"], "hebrew": ["לבבות", "לא תקום", "שמו"], "preferredParts": {}}, {"topic": "Aharon daily dedication", "phrases": ["menorah comfort aharon", "menorah comforted aharon", "aaron consolation", "princes dedicated the altar", "new dedication every day", "daily dedication", "menorah every day", "service a new dedication", "dedication of the princes", "aharon and the menorah", "consolo la menora", "menora a aharon", "principes inauguraron el altar", "nueva dedicacion diaria", "dedicacion de los principes", "menora", "המנורה ניחמה את אהרן", "אהרן וחנוכת הנשיאים", "חנוכת הנשיאים", "מחנך את המנורה מחדש", "מנורה מחדש בכל יום", "חינוך המנורה", "אהרן והמנורה", "מנורה"], "refs": ["Numbers 8:2:5"], "hebrew": ["חנוכה", "אהרן", "בכל יום"], "preferredParts": {}}, {"topic": "Tzitzit colors symbolism", "phrases": ["white and blue", "white and blue tekhelet", "tekhelet threads", "blue tekhelet", "tzitzit threads", "tzitzit symbolize", "tzitzit and chesed", "chesed and rachamim", "white and blue threads", "white blue symbolism", "hilos blancos", "azul tejelet", "je sed y rajamim", "jesed y rajamim", "chesed y rachamim", "tejelet y tzitzit", "הלבן והתכלת", "ציצית ותכלת", "הלבן והתכלת בציצית", "ציצית חסד ורחמים", "חסד ורחמים", "התכלת", "ציצית"], "refs": ["Numbers 15:39:6"], "hebrew": ["חסד", "רחמים", "תכלת"], "preferredParts": {}}, {"topic": "Moshe wise beyond prophet", "phrases": ["misunderstand at the rock", "moshe misunderstand", "moshe mistake at the rock", "moses misunderstand at the rock", "sage greater than a prophet", "sage being greater than a prophet", "wise man greater than a prophet", "wise greater than prophet", "moshe prophet and sage", "moshe despite being a prophet", "mi merivah", "equivocarse ante la roca", "sabio es superior al profeta", "sabio mayor que profeta", "moshe equivoco ante la roca", "profeta y sabio", "חכם עדיף מנביא", "חכם מנביא", "משה רבינו יכול היה לטעות", "משה רבינו ולטעות", "מי מריבה", "משה במי מריבה", "נביא וחכם", "משה רבינו יכול"], "refs": ["Numbers 20:8:13"], "hebrew": ["חכם", "נביא", "משה"], "preferredParts": {}}, {"topic": "choosing intrinsic good", "phrases": ["choose hashem out of love", "love for his goodness", "intrinsic good", "goodness rather than", "no alternative", "not merely serving", "lack of alternatives", "loving hashem for goodness", "voluntary choice of hashem", "elegimos a hashem", "amor a su bondad", "no existe otra alternativa", "no otra alternativa", "eleccion voluntaria", "bien intrinseco", "אהבת הטוב", "אין מנוס ממנו", "חפצים באלהותו", "לא רק מפני שהוא אחד", "בחירה בה מאהבה", "אהבת הטוב ולא", "טובו של השם"], "refs": ["Deuteronomy 6:4:2"], "hebrew": ["הטוב", "אחד", "מנוס"], "preferredParts": {}}, {"topic": "three forms love", "phrases": ["three kinds of love", "three forms of love", "three dimensions of love", "good pleasant and beneficial", "good pleasant beneficial", "what is good pleasant", "beneficial love", "love of hashem", "love hashem", "tres clases de amor", "tres formas de amor", "lo bueno lo agradable y lo beneficioso", "amor a lo bueno", "amar a hashem", "אהבת הטוב הערב והמועיל", "טוב ערב ומועיל", "שלושת מיני האהבה", "שלשה מיני האהבה", "אהבת ה", "אהבת השם", "הערב והמועיל"], "refs": ["Deuteronomy 6:5:4"], "hebrew": ["הטוב", "הערב", "המועיל"], "preferredParts": {}}, {"topic": "yirah leads to ahavah", "phrases": ["yirah", "yira", "doorway toward loving hashem", "doorway to love", "fear leads to love", "fear and love", "yirah and ahavah", "fear not final aim", "not the final aim of serving", "yira puerta", "puerta hacia amar a hashem", "puerta hacia el amor", "temor y amor", "no objetivo final", "היראה היא פתח", "פתח להיכנס לשער האהבה", "שער האהבה", "יראה ואהבה", "תכלית עבודת ה", "יראה אינה תכלית", "יראת השם"], "refs": ["Deuteronomy 10:12:1"], "hebrew": ["יראה", "אהבה", "פתח"], "preferredParts": {}}];
export const LOGICAL_BOOKS=Object.freeze([...new Set(WORKS.map(x=>x.book))]);
const BOOKS=LOGICAL_BOOKS;
const license='https://creativecommons.org/publicdomain/zero/1.0/';
const ARCHIVE_SCOPE='All five archived default Or HaChaim Torah commentary nodes of Ohr HaChaim; six immutable assets because Genesis is divided at the chapter 25/26 boundary. No separately named introduction nodes supplied; other works not included.';
const locked=new WeakSet();
const indexes=new WeakMap();
const expanded=new WeakMap();
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const metadataKeys=['schemaVersion','personaId','authorLabel','work','kind','book','language','version','versionSource','license','licenseUrl','sourceExport','exportSha256','scope','excludedNamedNodes'];
const notes={
 'Genesis 1:1:7':'Ohr HaChaim describes an initial creative utterance and the later ordering and preparation of creation, using a palace analogy. This is attributed theological interpretation, not physical cosmology or empirical proof.',
 'Genesis 2:3:6':'Ohr HaChaim interprets Shabbat as recurrent renewal and the significance of human participation, citing Shabbat 119b; do not infer current emergency restrictions or practical halachic rulings from an imagined source dialogue.',
 'Genesis 47:28:4':'Ohr HaChaim develops an interpretive pattern of the names Yaakov and Israel in relation to sorrow, joy and spiritual stature, not an independently recorded history of Yaakov’s private psychology.',
 'Exodus 14:15:2':'Ohr HaChaim’s theological interpretation associates movement/faith with mercy and cites the Midrashic narrative of Nachshon. This is not encouragement to enter danger, a guarantee of miracles, or a substitute for safe real-world choices.',
 'Exodus 19:2:6':'Ohr HaChaim interprets preparation at Sinai as cooperative Torah learning, explaining and sharpening each other’s understanding through unity. Diligence and humility are developed in separate canonical comments 4 and 5; do not conflate them.',
 'Exodus 25:8:3':'Ohr HaChaim interprets the plural within them and the relation of Mishkan to the camps, citing Midrashic longing. Distinguish this interpretation from empirical anatomy or a universal guarantee of spiritual experience.',
 'Leviticus 1:2:10':'Ohr HaChaim interprets Moshe’s closeness to Shechinah in relation to Israel as community. Do not turn this into a guaranteed personal spiritual outcome or hierarchy of modern people.',
 'Leviticus 19:2:1':'Ohr HaChaim considers the pedagogical procedure of repeated transmission and detecting differences in wording, as well as the command to assemble the community. Both original excerpts are parts of the same canon.',
 'Leviticus 19:18:1':'Ohr HaChaim interprets nonrevenge, not holding a grudge and unity of hearts in relation to the Divine name; this does not require a harmed person to resume contact, accept abuse or sacrifice safety.',
 'Numbers 8:2:5':'Ohr HaChaim explains Aharon’s Menorah service as recurrent renewal contrasted to a single dedication, considering earlier Midrash. This is not a record of Aharon’s private psychology or present ritual instructions.',
 'Numbers 15:39:6':'Ohr HaChaim attributes kabbalistic symbolism to white and tekhelet, chesed and rachamim. Do not treat symbolism as literal mystical technique guaranteeing outcomes or practical halachic/medical advice.',
 'Numbers 20:8:13':'Ohr HaChaim discusses the relationship of sage and prophet, ambiguity and an interpretation of Moshe’s good intention and mistake. Distinguish his reading from other commentators and unrecorded thoughts; not water-safety or practical instructions.',
 'Deuteronomy 6:4:2':'Ohr HaChaim interprets choice and attachment to Hashem based on intrinsic good, not merely lack of alternatives. Do not generalize religious imagery to coercive relationships or modern personal judgments.',
 'Deuteronomy 6:5:4':'Ohr HaChaim sets out three forms of love in religious/philosophical context and uses mystical imagery. Do not literalize the imagery as instructions for harm or self-harm, coercion, or practical personal advice.',
 'Deuteronomy 10:12:1':'Ohr HaChaim interprets yirah as the entry to ahavah rather than the endpoint. Do not equate theological fear with clinical anxiety diagnosis or imply unsafe or coercive behavior is required.',
 'Deuteronomy 20:1:1':'This is Ohr HaChaim’s allegorical reading of struggle with one’s inclination, not present military advice. The exact edition has one literal bracketed Hebrew editorial reading, retained as escaped source text.',
 'Deuteronomy 20:10:9':'This is an attributed allegorical reading in its Torah commentary setting, not present instructions toward people or harm. The exact edition has one literal bracketed Hebrew editorial reading, retained as escaped source text.',
};
// Two independently verified *literal editorial Hebrew readings*, NOT HTML.
// The exact whole-asset digest plus exact original ID/ref/part/token and
// complete Hebrew source SHA are required before structural validation.
const literalBrackets=Object.freeze({
 'work-19c3c7b962f6dbda3fe5':Object.freeze({ref:'Or HaChaim on Deuteronomy 20:1:1',token:'<חֹבֶקֶת>',sha:'acc542e3a054e717f5548b7ee4fe4ff437b51786a4366ba30e85befd44191e1f'}),
 'work-4aad579fe07c6a9d3ea0':Object.freeze({ref:'Or HaChaim on Deuteronomy 20:10:9',token:'<לֶעָרִים>',sha:'1937ca1d72ea14892b46f769411fae54c15fdcf644492b7db381f879e4bb5a24'})
});
// This is role-local, not a change in shared HTML-rejecting ledger parsing.
export async function validateOhrLiteralBrackets(row){
 if(typeof row?.hebrew!=='string')return false;
 const angles=row.hebrew.match(/<[^>]*>|[<>]/gu)||[],spec=literalBrackets[row.id];
 if(!angles.length)return !spec;
 return Boolean(spec&&row.ref===spec.ref&&row.part===1&&angles.length===1&&angles[0]===spec.token&&await digest(new TextEncoder().encode(row.hebrew))===spec.sha);
}
export const isOhrHaChaimOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id==='ohr-hachaim'&&figure.name==='Ohr HaChaim';
async function readBook(spec,raw){
 const bytes=new Uint8Array(raw instanceof Uint8Array?raw:new Uint8Array(raw));
 if(bytes.length!==spec.bytes||await digest(bytes)!==spec.sha256)throw Error('Wrong Ohr HaChaim book bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata;
 if(d.schemaVersion!==1||!m||metadataKeys.some(k=>!Object.hasOwn(m,k))||m.schemaVersion!==1||m.personaId!=='ohr-hachaim'||m.authorLabel!=='Ohr HaChaim'||m.work!=='Or HaChaim on '+spec.book||m.book!==spec.book||m.kind!=='work'||m.language!=='he'||m.version!=='Sefaria Vocalized Edition'||m.versionSource!=='https://www.sefaria.org/'||m.license!=='CC0'||m.licenseUrl!==license||m.exportSha256!==spec.exportSha256||JSON.stringify(m.excludedNamedNodes)!==JSON.stringify(spec.excludedNamedNodes)||!Array.isArray(d.segments)||d.segments.length!==spec.parts)throw Error('Wrong authored book scope');
 const refs=new Map();const rows=[];const exactLiterals=new Map();
 for(const r of d.segments){
  const canonical=new RegExp('^Or HaChaim on '+spec.book+' (\\d+):(\\d+):(\\d+)$').exec(r.ref);
  if(!canonical||r.chapter!==+canonical[1]||!Array.isArray(spec.chapterRange)||r.chapter<spec.chapterRange[0]||r.chapter>spec.chapterRange[1]||r.verse!==+canonical[2]||r.segment!==+canonical[3]||r.url!=='https://www.sefaria.org/Or_HaChaim_on_'+spec.book+'.'+r.chapter+'.'+r.verse+'.'+r.segment||!/^work-[a-f0-9]{20}$/.test(r.id)||!Number.isInteger(r.part)||r.part<1||!Number.isInteger(r.parts)||r.parts<r.part||r.parts>2||!Number.isInteger(r.parshaId)||r.parshaId<1||r.parshaId>54)throw Error('Wrong Ohr HaChaim locator');
  if(!await validateOhrLiteralBrackets(r))throw Error('Unexpected source markup or altered editorial literal');
  if(literalBrackets[r.id])exactLiterals.set('ohr-hachaim-'+r.id,literalBrackets[r.id]);
  const partList=refs.get(r.ref)||[];partList.push([r.part,r.parts]);refs.set(r.ref,partList);
  const suffix=r.ref.replace('Or HaChaim on ','');const context=notes[suffix]||'Exact excerpt of Ohr HaChaim’s authored Torah commentary, not a verbatim record of this imagined conversation.';
  const partNote=r.parts>1?'Excerpt '+r.part+' of '+r.parts+' from this exact canonical commentary locator. Read all consecutively numbered excerpts for the complete archived segment. ': '';
  rows.push({id:'ohr-hachaim-'+r.id,personaIds:['ohr-hachaim'],kind:'commentary',author:'Ohr HaChaim',ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,parshaIds:[r.parshaId],url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:m.licenseUrl,attribution:'Sefaria Vocalized Edition (CC0); exact archived default Or HaChaim commentary node.',sourceSpeaker:partNote+context,sourceSpeakerLocale:'en',sourceLanguage:'he',evidenceRole:'authored-commentary',keywords:[],ohrHaChaimCorpus:true,ohrHaChaimBook:spec.book,chapter:r.chapter,verse:r.verse,segment:r.segment,excerptPart:r.part,excerptParts:r.parts});
 }
 if(refs.size!==spec.refs||[...refs.values()].some(p=>p.length!==p[0][1]||p.some((x,i)=>x[0]!==i+1||x[1]!==p.length)))throw Error('Incomplete Ohr HaChaim multipart source');
 // For these two exact preverified rows only, validate a temporary
 // bracketless copy through the unchanged shared structural validator.
 // Restore the original whole Hebrew text immediately afterwards. Never
 // substitute altered source text into the citation or model evidence.
 const structural=rows.map(r=>{const x=exactLiterals.get(r.id);return x?{...r,hebrew:r.hebrew.replace(x.token,x.token.slice(1,-1))}:r});
 const parsed=parseLedgerSources({version:1,entries:structural});
 if(parsed.length!==rows.length||parsed.some((r,i)=>r.id!==rows[i].id))throw Error('Invalid Ohr HaChaim source row');
 return parsed.map((r,i)=>exactLiterals.has(r.id)?{...r,hebrew:rows[i].hebrew}:r);
}
export async function readOhrHaChaimCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete authored corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>readBook(w,raws[i])))).flat();
 if(LOGICAL_BOOKS.length!==5||WORKS.length!==6||all.length!==5868||new Set(all.map(s=>s.id)).size!==5868||new Set(all.map(s=>s.ref)).size!==5864)throw Error('Wrong Ohr HaChaim corpus count');
 const result=Object.freeze(all.map(r=>Object.freeze({...r,personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds),keywords:Object.freeze(r.keywords)})));locked.add(result);return result;
}
let cache=null,inFlight=null;
export async function fetchOhrHaChaimCorpus(){
 const a=new AbortController(),timer=setTimeout(()=>a.abort(),15000);
 try{
  const raw=await Promise.all(WORKS.map(async w=>{
   const r=await fetch(w.path,{signal:a.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing Ohr HaChaim source book');
   return await r.arrayBuffer();
  }));
  return await readOhrHaChaimCorpus(raw);
 }catch{return []}finally{a.abort();clearTimeout(timer)}
}
export function loadOhrHaChaimCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!inFlight)inFlight=fetchOhrHaChaimCorpus().then(rows=>{if(locked.has(rows))cache=rows;return rows}).finally(()=>{inFlight=null});
 return inFlight;
}
export function expandOhrHaChaimShelf(seed,corpus){
 if(!locked.has(corpus))return seed;
 // Existing source marker IDs win; preserve only this author's prior rows.
 const own=Array.isArray(seed)?seed.filter(r=>r.author==='Ohr HaChaim'&&r.personaIds?.includes('ohr-hachaim')):[];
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
const noRef=/\b(?:pri toar|pri to.ar|pri to.ar|rishon le.tzion|rishon letzion|rishon letsion|hafetz hashem|hefetz hashem|hefez hashem|chefetz hashem|chafetz hashem|cheifetz hashem|kidmat ha.emek|haamek she.elah|meshiv davar|torat haadam|shaar ha.gemul|milchamot hashem|iggeret ha.ramban|sefer ha.mitzvot|derekh hashem|derech hashem|mesillat yesharim|mesilat yesharim|mishneh torah|guide for the perplexed|nefesh hachayim|resisei layla|or amim|or ammim|light of the nations)\b|פרי תואר|ראשון לציון|חפץ השם|חפץ ה׳|קדמת העמק|העמק שאלה|משיב דבר|תורת האדם|שער הגמול|דרך השם|דרך ה׳|מסילת ישרים|משנה תורה|מורה נבוכים|נפש החיים|רסיסי לילה|אור עמים/iu;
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
export function resolveOhrHaChaimScope(question,prior=null,parsha=null){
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
 if(external||namedIntro)return {mode:'unavailable',targets:[],reason:'Named work or introduction is outside the locally verified Ohr HaChaim Torah commentary corpus.',external:external||false};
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
const matches=(r,t)=>r.ohrHaChaimBook===t.book&&(!t.chapter||r.chapter===t.chapter)&&(!t.verse||r.verse===t.verse)&&(!t.segment||r.segment===t.segment);
const validTarget=t=>BOOKS.includes(t.book)&&(t.chapter===null||Number.isInteger(t.chapter)&&t.chapter>=1&&t.chapter<=limitByBook[t.book])&&(t.verse===null||Number.isInteger(t.verse)&&t.verse>=1&&t.chapter!==null)&&(t.segment===null||Number.isInteger(t.segment)&&t.segment>=1&&t.verse!==null);
function getIndex(corpus){
 let result=indexes.get(corpus);if(result)return result;
 const rows=corpus.filter(r=>r.ohrHaChaimCorpus&&r.author==='Ohr HaChaim');
 const groups=new Map();for(const row of rows){let a=groups.get(row.ref);if(!a){a={ref:row.ref,rows:[],text:'',first:row};groups.set(row.ref,a)}a.rows.push(row);a.text+=' '+norm(row.hebrew)}
 result=[...groups.values()];indexes.set(corpus,result);return result;
}
const stop=new Set('what which about does would could should how why your this that tell explain with from where when more please answer say the and hashem god que cual como por para sobre esto este estas unas una usted usted explica dice hablar quiero dios hashem מה איך למה האם אשר איך הסבר בבקשה אומר אמר זאת אלה שמות פירוש ספורנו פרק פסוק השם תורה כלי יקר נציב הנציב העמק דבר אור החיים'.split(' '));
const words=q=>new Set(q.split(' ').filter(x=>x.length>=3&&!stop.has(x)&&/[א-ת]/u.test(x)));
const topicNorm=TOPICS.map(t=>({phrases:t.phrases.map(norm),refs:t.refs.map(x=>'Or HaChaim on '+x),hebrew:t.hebrew.map(norm)}));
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
const numberPart='(?:[0-9]{1,2}|[א-ת]{1,2}[׳״\'"]|[א-ת][״"][א-ת]|[אב](?=\\s*(?:[?.!؟]|$)))';
const partNumber=q=>{const m=new RegExp('(?<![\\p{L}\\p{N}])'+PART_WORD+'\\s+('+numberPart+')(?![\\p{L}\\p{N}])','iu').exec(strip(q));return m?asNumber(m[1]):null};
const nextPart=q=>/(?:\b(?:next|following) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:siguiente(?:s)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) siguiente(?:s)?)\b|הקטע הבא|הקטעים הבאים|חלק הבא|החלק הבא|החלקים הבאים|המשך לקריאה)/iu.test(strip(q));
const previousPart=q=>/(?:\b(?:previous|preceding|prior) (?:page|part|parts|excerpt|excerpts|fragment|fragments)\b|\b(?:anterior(?:es)? (?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?)|(?:fragmento(?:s)?|parte(?:s)?|pagina(?:s)?) anterior(?:es)?)\b|הקטע הקודם|הקטעים הקודמים|החלק הקודם|החלקים הקודמים)/iu.test(strip(q));
const locatorFor=g=>target(g.first.ohrHaChaimBook,g.first.chapter,g.first.verse,g.first.segment);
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
   if(!t.refs.includes(g.ref.replace('Or HaChaim on ',''))||!t.phrases.map(norm).some(k=>contains(q,k)))continue;
   const preferred=t.preferredParts?.[g.ref.replace('Or HaChaim on ','')];
   if(preferred===r.excerptPart)hit+=100*t.phrases.map(norm).filter(k=>contains(q,k)).reduce((n,k)=>n+Math.max(1,k.split(' ').length),0);
   for(const k of t.hebrew.map(norm))if(contains(txt,k))hit+=4;
  }
  for(const k of tokens)if(contains(txt,k))hit+=3;
  if(hit>score){best=r.excerptPart;score=hit}
 }
 return best;
}
function failed(scope,reason){return {scope,sources:[],available:false,reason,pages:[]}}
export function selectOhrHaChaimTurn(corpus,question,prior=null,parsha=null){
 let scope=resolveOhrHaChaimScope(question,prior,parsha);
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
  if(exact.length!==1)return failed(scope,'Specify one exact Ohr HaChaim commentary reference before requesting a numbered, next, or previous excerpt.');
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
export function wrapOhrHaChaimTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};
 if(json)try{base=JSON.parse(json)}catch{return null}
 const context={...base,authored_source_scope:{author:'Ohr HaChaim',corpus:ARCHIVE_SCOPE,scope:turn.scope,available:turn.available,reason:turn.reason||null,pages:turn.pages||[],omittedTargets:turn.omittedTargets||[],source_rule:'Use exact offered Hebrew authored Or HaChaim excerpts for quotations and source-specific claims. Course ledger summaries, other sages, and an imagined voice are not direct Ohr HaChaim quotations. Distinguish Ohr HaChaim’s interpretation from Rashi, Midrash, rabbinic or kabbalistic sources he quotes. Theological or allegorical interpretation is not actual inner monologue, modern empirical science, practical ritual ruling or personal health/safety advice. Never use a sea/miracle narrative or religious/mystical language as instruction to enter danger, encourage harm/self-harm, or guarantee individual outcomes. Historical and communal contexts do not rank the dignity of modern people. A turn includes only bounded exact numbered excerpts (not the complete chapter or necessarily the complete commentary locator). The page metadata states offered parts and the total. Do not speak for or quote absent parts. For a requested exact locator with incomplete coverage, briefly distinguish the currently offered excerpts and indicate the user can request the next excerpt or a specific excerpt number; if the end/invalid/ambiguous message applies, explain that without changing reference. For a comparison, identify an omitted requested locator if budget cannot offer it. Citations and labels should appear in the reading panel, not interrupt the warm persona’s voice. Keep the ordinary warm explanatory voice and answer general or personal reflections without pretending an unavailable passage is present; no invented citations or blanket refusal. If the explicit locator has no source, say so briefly and avoid shifting to another book or chapter without being asked.'}};
 const g='<grounding_context>\n'+JSON.stringify(context,null,2)+'\n</grounding_context>';
 const payload=wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
 // Hide literal editorial angle brackets as JSON Unicode escapes only inside
 // the hidden JSON envelope. JSON.parse reproduces the exact original source
 // string; the user's visible words and all protocol delimiters are untouched.
 const selected=turn.sources.flatMap(r=>r.id.startsWith('ohr-hachaim-')&&literalBrackets[r.id.slice('ohr-hachaim-'.length)]?[literalBrackets[r.id.slice('ohr-hachaim-'.length)].token]:[]);
 return selected.length?payload.replace(/^(<grounding_context>\n)([\s\S]*?)(\n<\/grounding_context>)/u,(_,a,j,z)=>a+selected.reduce((s,t)=>s.replaceAll(t,'\\u003c'+t.slice(1,-1)+'\\u003e'),j)+z):payload;

}
