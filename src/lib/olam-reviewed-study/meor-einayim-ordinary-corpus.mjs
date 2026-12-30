// Exact, local named Hebrew edition; no remote retrieval or cross-persona substitution on a turn.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {WORKS,NODES,COUNTS,SOURCE_ROLES} from './meor-einayim-contract.mjs';
export {WORKS,NODES,COUNTS};
const ID='me-or-einayim',WORK="Me'or Einayim",AUTHOR='Menachem Nachum of Chernobyl',EDITION=WORK+' -- OYW';
export const isMeorEinayimOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id===ID&&figure.name===WORK;
const locked=new WeakSet(),indexes=new WeakMap(),shelves=new WeakMap(),nodeMap=new Map(NODES.map(x=>[x.node,x]));
const srcBase='05fbf27e0f2ba310407b844346e636dc25c79057cdce0a1309948d977f986f2e',sourceURL='http://mobile.tora.ws/index.html?bgf=lnn(500099,0,0)';
const clean=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘'״׳"]/gu,'').replace(/[־–—-]/gu,' ');
const norm=t=>clean(t).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/g,' ');
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const esc=s=>s.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&');
const freezeRows=xs=>{const a=Object.freeze(xs.map(x=>Object.freeze({...x,keywords:Object.freeze(x.keywords||[]),parshaIds:Object.freeze(x.parshaIds),personaIds:Object.freeze(x.personaIds)})));locked.add(a);return a};
const signedApprovals=new Map([[4,'Yaakov Shimshon'],[6,'Aryeh Leib'],[8,'Levi Yitzchak'],[10,'Meshulam Zusil of Anipoli'],[12,'Asher Tzvi'],[14,'Yehuda Leib HaKohen']]);
const credit=r=>r.role==='teaching'?AUTHOR:r.node==='Approbations'&&signedApprovals.has(r.paragraph)?signedApprovals.get(r.paragraph)+' (signed approbation)':WORK+' (edition material; writer not assigned)';
function sourceNote(r){
 if(r.node==='Bo'&&r.paragraph===3)return 'This paragraph raises a question about foreknowledge and choice, citing earlier authorities. A question is not the sage’s settled answer; do not manufacture that answer.';
 if(r.role==='quoted')return 'A cited or reported voice, sometimes mixed with exposition. Do not attribute all these words or conclusions to the named teacher. Respect the quoted voice and do not treat this entire paragraph as a verbatim quotation of that speaker.';
 if(r.role==='appendix')return 'Collected supplement in the edition; authorship is not established. Do not turn it into a first-person claim by the teacher.';
 if(r.role==='editorial'&&r.node==='Approbations')return signedApprovals.has(r.paragraph)?'Third-party approbation signed by '+signedApprovals.get(r.paragraph)+'. Not the named teacher’s exposition.':'Third-party approbation. Its signatory is not assigned from an adjacent paragraph.';
 if(r.role==='editorial')return 'Title-page or editorial text about the work, not the named teacher speaking.';
 if(r.role==='structure')return 'Edition heading, colophon, framing or structural wording; not substantive source evidence of a teaching.';
 if(r.role==='missing')return 'The edition itself marks text missing. No teaching may be reconstructed here.';
 if(r.role!=='teaching')return 'Edition material; not independent evidence of the named teacher’s own words. Distinguish editorial voices, earlier sources and source roles.';
 return 'An archived teaching. Earlier sages and works quoted by the author remain distinct from his exposition. Current-life application is not a historical quotation or a claim about private thought.';
}
function exactUrl(ref){return 'https://www.sefaria.org/'+ref.slice(0,ref.lastIndexOf(' ')).replaceAll(' ','_').replaceAll("'",'%27')+'.'+ref.split(' ').at(-1)}
async function checkFile(w,raw){
 const bytes=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(bytes.byteLength!==w.bytes||await digest(bytes)!==w.sha256)throw Error('Wrong Meor Einayim source asset bytes');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=doc.metadata;
 if(doc.schemaVersion!==1||!m||m.personaId!==ID||m.work!==WORK||m.version!==EDITION||m.language!=='he'||m.license!=='Public Domain'||m.versionSource!==sourceURL||m.exportSha256!==srcBase||m.schemaSha256!=='63ef2b8ff6dd0b9b7a9b601af4eda49fde326d2b1bd3febac00bf7786de17bee'||m.kind!=='work'||m.mode!=='mefaresh'||m.authorLabel!==AUTHOR||m.authorIds?.join(',')!=='menachem-nachum-of-chernobyl'||JSON.stringify(doc.nodes)!==JSON.stringify(w.nodes)||!Array.isArray(doc.segments)||doc.segments.length!==w.parts)throw Error('Wrong Meor Einayim named edition');
 const out=doc.segments.map(r=>{
   const node=nodeMap.get(r.node);if(!node||!(Number.isInteger(r.paragraph)&&r.paragraph>0)||r.ref!==WORK+', '+r.node+' '+r.paragraph||r.url!==exactUrl(r.ref)||!SOURCE_ROLES.includes(r.role)||!Number.isInteger(r.part)||!Number.isInteger(r.parts)||r.part<1||r.part>r.parts||typeof r.id!=='string'||!r.id.match(/^[a-z0-9-]+$/u)||!r.hebrew?.match(/[א-ת]/u)||/[<>]/u.test(r.hebrew))throw Error('Invalid Meor Einayim row: '+r.ref);
   return {id:ID+'-'+r.id,personaIds:[ID],parshaIds:node.parshaId?[node.parshaId]:[],author:credit(r),kind:'work',ref:r.ref,canonicalRef:r.ref,url:r.url,hebrew:r.hebrew,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,keywords:[],sourceSpeaker:(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same canonical paragraph. ':'')+sourceNote(r),sourceSpeakerLocale:'en',sourceLanguage:'he',meorEinayimRole:r.role,meorEinayimSubrole:r.subrole??null,meorEinayimNode:r.node,meorEinayimCorpus:true,paragraph:r.paragraph,excerptPart:r.part,excerptParts:r.parts,attribution:credit(r)+'; '+EDITION+' (Public Domain). '+sourceNote(r),evidenceRole:r.role==='teaching'?'authored-work':r.role==='missing'?'missing-source-text':'edition-structure'};
 });
 const parsed=parseLedgerSources({version:1,entries:out});if(parsed.length!==out.length)throw Error('Invalid Meor Einayim display record');return parsed;
}
export async function readMeorEinayimCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Meor Einayim corpus');
 const rows=(await Promise.all(WORKS.map((w,i)=>checkFile(w,raws[i])))).flat(),refs=new Map();
 for(const r of rows){const g=refs.get(r.ref)||[];g.push(r);refs.set(r.ref,g)}
 if(rows.length!==COUNTS.parts||refs.size!==COUNTS.refs||new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('Incomplete or duplicated Meor Einayim source');
 for(const g of refs.values())if(g.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==g.length||r.meorEinayimRole!==g[0].meorEinayimRole))throw Error('Incomplete Meor Einayim paragraph');
 return freezeRows(rows);
}
export async function fetchMeorEinayimCorpus(){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
 try{const raws=await Promise.all(WORKS.map(async w=>{const r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Local corpus unavailable');return r.arrayBuffer()}));return await readMeorEinayimCorpus(raws)}
 catch{return []}finally{ctl.abort();clearTimeout(timer)}
}
let cached=null,pending=null;
export function loadMeorEinayimCorpus(){if(cached)return Promise.resolve(cached);if(!pending)pending=fetchMeorEinayimCorpus().then(v=>{if(locked.has(v))cached=v;return v}).finally(()=>{pending=null});return pending}
export function expandMeorEinayimShelf(seed,corpus){
 if(!locked.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let sm=shelves.get(corpus);if(!sm){sm=new WeakMap();shelves.set(corpus,sm)}if(sm.has(seed))return sm.get(seed);
 const ids=new Set(corpus.map(r=>r.id)),same=seed.filter(r=>!r.meorEinayimCorpus&&r.personaIds?.includes(ID)&&[WORK,AUTHOR].includes(r.author)&&!ids.has(r.id));
 const result=same.length?Object.freeze([...same,...corpus]):corpus;locked.add(result);sm.set(seed,result);return result;
}
const TOPICS=[
 [['wells','digging a well','well of living water','pozos','cavar un pozo','agua viva','בארות','באר מים חיים','בארות המים'],['Toldot 19','Toldot 18','Toldot 20'],['בארות המים','באר מים חיים']],
 [['life in creation','torah and creation','creation through torah','the root of creation','tora y creacion','vida en la creacion','איך נברא העולם','חיות הבריאה','תורה ובריאה'],['Bereshit 1'],['חיות','התורה']],
 [['habit','habits','traits','character refinement','habitos','rasgos','cualidades','trabajar mis cualidades','הרגל','הרגלים','ההרגלים','בהרגלים','בהרגלי','לשנות הרגלים','מידות','מדות','תיקון המידות','תיקון המדות'],['Lech Lecha 27'],['בתיקון המדות']],
 [['feel distant','lost my connection','spiritually dry','spiritual dryness','no longer feel','perdi la conexion','siento lejania','sequedad espiritual','התרחקות','ריחוק','לא מרגיש','אבד החשק'],['Emor 6'],['החיות והקדושה']],
 [['faith in learning','faith while studying','faith','emunah','emuna','fe durante el estudio','fe al estudiar','אמונה','אמונה בלימוד'],['Yitro 23'],['באמונה']],
 [['humility','humble','humildad','humilde','modestia','ענוה','ענווה','ענותנות','שפלות'],['Bereshit 33','Bereshit 39'],['ענוה','ושפלות']],
 [['hospitality','welcoming guests','invite a guest','hospitalidad','recibir invitados','recibir huespedes','הכנסת אורחים','לאורחים'],['Lech Lecha 19','Vayera 7'],['הכנסת אורחים']],
 [['generosity and restraint','love and awe','kindness and fear','chesed and gevurah','chesed','jesed','gevurah','bondad y temor','amor y temor','generosidad y limites','חסד וגבורה','אהבה ויראה','מדת החסד'],['Toldot 6','Lech Lecha 19'],['מדת החסד','מדת יראה']],
 [['distracted','distractions','wandering thoughts','intrusive thoughts','distraccion','distracciones','pensamientos ajenos','pensamientos extranos','me distraigo','מחשבות זרות','הסחת דעת','מוסח'],['Ki Tisa 4','Achrei Mot 3','Vayakhel 1'],['מחשבות זרות']],
 [['choice','free will','elegir','libre albedrio','libertad de elegir','בחירה','לבחור'],['Bereshit 19','Bereshit 21'],['הבחירה','לבחור בטוב']],
 [['trust','livelihood','bitachon','bitajon','sustento','confianza','פרנסה','בטחון','ביטחון','פרנסתי'],['Vaetchanan 41'],['בטחון','פרנסה']],
 [['hurtful speech','harmful speech','gossip','slander','lashon hara','lengua maliciosa','maledicencia','chismes','hablar mal','לשון הרע','רכילות'],['Lech Lecha 33','Vayera 19','Metzora 1'],['לשון הרע']],
 [['pray with others','community in prayer','prayer and community','inclusion in prayer','rezar con otros','oracion y comunidad','incluir a otros','תפילה בציבור','תפלה בציבור','בשם כל ישראל'],['Bereshit 37'],['בשם כל ישראל']],
 [['contracted awareness','expanded awareness','smallness and greatness','katnut','gadlut','conciencia limitada','conciencia expandida','pequenez y grandeza','קטנות','גדלות'],['Bereshit 6','Bereshit 7','Ki Tisa 4'],['קטנות','בגדלות']],
 [['sadness and shabbat','sadness','sad','tristeza','triste','עצבות','מרה שחורה'],['Miketz 10','Ki Tavo 2'],['עצבות']],
 [['daily awareness','divine presence','presence of hashem','presencia divina','presencia de hashem','שיוויתי','שויתי','נוכחות השם'],['Kedoshim 1','Bereshit 33'],['יראה','כבודו']],
];
const topics=TOPICS.map(([phrases,refs,he])=>({keys:phrases.map(norm),refs:refs.map(t=>WORK+', '+t),he:he.map(norm)}));
const corpusIndex=all=>{if(indexes.has(all))return indexes.get(all);const m=new Map();for(const r of all)if(r.meorEinayimCorpus){let g=m.get(r.ref);if(!g){g={ref:r.ref,node:r.meorEinayimNode,number:r.paragraph,role:r.meorEinayimRole,rows:[],tokens:[]};m.set(r.ref,g)}g.rows.push(r);g.tokens.push(norm(r.hebrew))}const x=[...m.values()];indexes.set(all,x);return x};
const contains=(s,k)=>(' '+s+' ').includes(' '+k+' ');
// Language bridges are search terms, not attributions. Each is applied to *all* eligible source text.
const signals=[
 ['repentance|teshuvah|teshuva|arrepentimiento|volver a hashem','תשובה|בתשובה'],
 ['shabbat|shabbos|sabbath|shabat|sabado','שבת|השבת|בשבת'],
 ['charity|tzedakah|tzedaka|caridad|limosna','צדקה|לצדקה'],
 ['tabernacle|mishkan|santuario|tabernaculo','משכן|המשכן|במשכן'],
 ['prayer|praying|prayers|oracion|oraciones|rezo|rezar','תפלה|תפילה|התפלה|בתפלה|להתפלל'],
 ['messiah|mashiach|mesias','משיח|המשיח'],
 ['attachment|cleaving|devekut|apego|adhesion','דבקות|דביקות|לדבק|לידבק'],
 ['fasting|fast days|ayuno|ayunar','תענית|בתענית|התענית'],
 ['poverty|the poor|pobreza|los pobres','עניים|העניים|לעניים'],
 ['forgiveness|forgive|perdon|perdonar','סליחה|מחילה|למחול'],
 ['exile|exilio|galut','גלות|הגלות|בגלות'],
 ['egypt|egipto|mitzrayim|mitzraim','מצרים|במצרים|ממצרים'],
 ['redemption|redencion|geulah','גאולה|הגאולה'],
 ['song|singing|canto|cancion','שירה|השירה'],
 ['covenant|pacto|alianza','ברית|הברית'],
 ['menorah|menora|candelabro','מנורה|המנורה'],
 ['hanukkah|chanukah|januca','חנוכה|בחנוכה'],
 ['purim','פורים|בפורים'],
 ['joy|celebration|alegria|gozo','שמחה|בשמחה|השמחה'],
 ['soul|alma|neshama','נשמה|הנשמה'],
 ['forgetfulness|forgetting|olvido|olvidar','שכחה|השכחה'],
 ['dream|dreams|suenos|sueno de','חלום|בחלום|החלום'],
 ['fear|afraid|miedo|temor','פחד|יראה|הפחד'],
 ['anger|angry|ira|enojo','כעס|הכעס'],
 ['truth|verdad|emet','אמת|האמת'],['lying|lies|mentira|mentiras','שקר|בשקר|שקרים'],
 ['leader|leadership|liderazgo|lider','מנהיג|המנהיג'],
 ['conflict|disagreement|disputa|conflicto','מחלוקת|המחלוקת'],
 ['microcosm|microcosmos|olam katan','עולם קטן'],
 ['mount sinai|monte sinai','סיני'],['freedom|liberty|libertad','חירות|לחירות'],
 ['moshe|moises|moses','משה'],['yosef|joseph|jose','יוסף'],['avraham|abraham','אברהם'],['pharaoh|faraon|paroh','פרעה']
].map(([keys,hs])=>({keys:keys.split('|'),hs:hs.split('|')}));
const stop=new Set('איך למה האם אפשר אשר אתה עוד זאת אצל הזה דבר שלך מאוד מדוע כאן ומה ומהו השם שלך פעם דברים הסבר בבקשה כיצד מהם שהם אני היה אמר היית עליו מהו במה כמו יותר שאין הכתוב עיני עינים מאור תורה התורה'.split(' '));
function rank(groups,q,parsha){
 const s=norm(q),tokens=[...new Set(s.split(' ').filter(k=>k.length>=3&&/^[א-ת]+$/.test(k)&&!stop.has(k)))];
 const cross=signals.filter(t=>t.keys.some(k=>contains(s,k))).map(t=>t.hs);
 const hit=topics.map(t=>({...t,weight:t.keys.reduce((v,k)=>v+(contains(s,k)?k.split(' ').length:0),0)})).filter(t=>t.weight);
 return groups.map((g,i)=>{
  const scores=g.tokens.map(txt=>cross.reduce((p,hs)=>p+Math.min(4,hs.reduce((z,k)=>z+(contains(txt,k)?1:0),0))*2,0)+tokens.reduce((x,k)=>x+(contains(txt,k)?2:0),0)+hit.reduce((n,t)=>n+(t.refs.includes(g.ref)?t.he.reduce((v,k)=>v+(txt.includes(k)?3:0),0)*t.weight:0),0));
  const mx=Math.max(0,...scores),sem=hit.reduce((n,t)=>{const ix=t.refs.indexOf(g.ref);return n+(ix<0?0:(18-ix)*t.weight)},0);
  return {g,i,score:mx+sem,part:Math.max(0,scores.indexOf(mx)),scene:g.rows[0].parshaIds.includes(Number(parsha?.id))?1:0};
 }).sort((a,b)=>b.score-a.score||b.scene-a.scene||a.i-b.i)
}
const AL=new Map();
for(const n of NODES){
 for(const a of [n.node,...n.aliases]){const k=clean(a);AL.set(k,n.node);if(/^[א-ת ]+$/u.test(k))for(const h of ['ב','ל','מ','ו','וב','ול'])if(!AL.has(h+k))AL.set(h+k,n.node)}
}
for(const n of NODES)for(const a of [n.node,...n.aliases])AL.set(clean(a),n.node);
for(const a of ['השמטות','השמטה','בהשמטות','בהשמטה','suplemento','appendix','appendices'])AL.set(a,'Additions');
const allNames=[...AL.keys()].sort((a,b)=>b.length-a.length).map(esc).join('|');
const absentNames=['Eikev','Eikeb','Vezot Haberacha','Vayechi','Vayeji','Vayehi','Vayjei','ויחי','Tazria','תזריע','Acharon shel Pesach','Behar','בהר','Korach','קורח','קרח','Koraj','Balak','בלק','Masei','מסעי','Ekev','עקב','Shoftim','שופטים','Vezot Haberakhah','Vezot Habracha','וזאת הברכה'];
const explicitExternal=/\b(?:dere[kc]h hashem|mesillat? yesharim|mishn[ae]h torah|kli yakar|haamek davar|or hachaim|sfat emet|sefat emet|mei hashiloach|shem mishmuel|yesmach lev|yismach lev)\b|דרך ה[׳']|דרך השם|מסילת ישרים|משנה תורה|העמק דבר|אור החיים|שפת אמת|מי השלוח|שם משמואל|ישמח לב/u;
const reset=/\b(?:across (?:your |the )?(?:whole |entire )?(?:work|book|teachings|commentary)|whole (?:work|commentary)|all your teachings|throughout (?:the |your )?(?:book|work)|in general|toda (?:tu |la )?obra|todo (?:el |tu )?(?:libro|comentario)|todas tus ensenanzas|en general)\b|בכל הספר|בכל פירושך|בכל התורה|באופן כללי/u;
const current=/\b(?:this (?:week.?s )?(?:parsha|portion)|current parsha|esta parasha|esta porcion)\b|בפרשת השבוע|בפרשה (?:זו|הזאת)/u;
const wordsNo=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],esNo=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'];
const heVals=Object.fromEntries([...'אבגדהוזחטיכלמנסעפצקרשת'].map((c,i)=>[c,i<9?i+1:i<18?10*(i-8):100*(i-17)]));
const number=x=>{if(/^\d+$/.test(x))return +x;if(wordsNo.includes(x))return wordsNo.indexOf(x);if(esNo.includes(x))return esNo.indexOf(x);return [...x].reduce((s,c)=>s+(heVals[c]||0),0)};
const num='(?:\\d+|'+[...wordsNo,...esNo].join('|')+'|[א-ת]{1,3})',mark='(?:paragraph|para\\.?|segment|passage|section|parrafo|seccion|pasaje|פסקה|פיסקה|סעיף|קטע מקור|אות)';
const paraRE=new RegExp('(?<![\\p{L}\\p{N}])'+mark+'\\s+('+num+')(?![\\p{L}\\p{N}])','iu'),digitsEnd='(?![\\p{L}\\p{N}])';
const pinned=targets=>({owner:ID,mode:'pinned',targets,reason:null}),unavailable=reason=>({owner:ID,mode:'unavailable',targets:[],reason}),broad=()=>({owner:ID,mode:'broad',targets:[],reason:null});
const notFound='The requested section, paragraph or reference type is not available in this named Hebrew edition. Do not substitute another source.';
const badCoord=/(?:\d+|[א-ת][׳״']?)\s*[:.]\s*\d+|\b(?:chapter|chapters|verses?|capitulos?|versiculos?|folios?|daf|dafim|dafot|volumes?|volumen(?:es)?)\s+(?:\d|[ivx]+\b|one|two|uno|dos)|(?:פרק|פסוק|דף|כרך)\s+(?:\d|[א-ת]{1,2}\b)/iu;
function resolve(q,prior,parsha){
 const t=clean(String(q).replace(/(?<=\d)\s*[-–—]\s*(?=\d)/gu,' to ')),s=norm(q);
 if(/azariah|azarya|de rossi|דה רוסי|עזריה מן האדומים/u.test(t)||explicitExternal.test(s)||badCoord.test(t)||/(?:פרק|פסוק|כרך|דף)\s+[א-ת]{1,2}(?![א-ת])/u.test(t))return unavailable(notFound);
 if(reset.test(t))return broad();
 const hits=[...t.matchAll(new RegExp('(?<![\\p{L}\\p{N}])('+allNames+')(?![\\p{L}\\p{N}])','giu'))], targets=[];
 const unknown=absentNames.some((a)=>new RegExp('(?<![\\p{L}\\p{N}])'+esc(clean(a))+'(?![\\p{L}\\p{N}])','iu').test(t));
 if(unknown&&(!hits.length||/compare|compara|השוו|השווה|\d|parsha|פרשת/u.test(t)))return unavailable(notFound);
 const workComma=/^\s*(?:read\s+|show\s+|lee\s+|explica\s+|עיין\s+)?(?:meor (?:einayim|einaim)|מאור עינ[י]?ים)\s*,\s*/u.exec(t);
 if(workComma&&(!hits.length||t.slice(workComma[0].length,hits[0].index).trim()))return unavailable(notFound);
 const add=(node,paragraph)=>{if(!targets.some(v=>v.node===node&&v.paragraph===paragraph))targets.push({node,paragraph})};
 for(const [i,h] of hits.entries()){
  const tail=t.slice(h.index+h[0].length,hits[i+1]?.index),pos=tail.match(new RegExp('^\\s*(?:[,.;]\\s*)?(?:'+mark+'\\s+('+num+')|(\\d+))'+digitsEnd,'iu'));
  const hebBare=/^\s+([א-ת]{1,2})(?=\s*(?:[?.!,;]|$))/u.exec(tail);
  const co=pos?number(pos[1]||pos[2]):hebBare?number(hebBare[1]):null; 
  const rem=pos?tail.slice(pos[0].length):tail;if(co!==null&&/^\s*[:.]\s*\d/u.test(rem))return unavailable(notFound);
  const n=AL.get(h[1]); if(co===null&&/^(?:בא|צו|אמור|נח|ראה|שער)$/u.test(h[1])&&norm(t)!==h[1]&&!/(?:פרש[הת]|מאור עיני?ים|הסבר (?:את )?פרשת)/u.test(t))continue; add(n,co);
  if(pos){
   const range=/^\s*(?:to|through|hasta|a|עד|–|—|-)\s*(\d+)/iu.exec(rem);
   if(range){const b=+range[1];if(b<=co||b-co>5)return unavailable('Please select a range of at most six exact source paragraphs.');for(let j=co+1;j<=b;j++)add(n,j)}
  }
 }
 if(targets.length)return pinned(targets);
 if(current.test(t)){const n=NODES.find(x=>x.parshaId&&x.parshaId===+parsha?.id);return n?pinned([{node:n.node,paragraph:null}]):unavailable(notFound)}
 const p=paraRE.exec(t),bare=/^(?:(?:now |ahora |עכשיו ))?(\d+)[.!?]?$/u.exec(t);
 if(p||bare){const prefix=p?norm(t.slice(0,p.index)):'',suffix=p?norm(t.slice(p.index+p[0].length)):'';if(p&&suffix&&!/^(?:please|por favor|בבקשה|of the same section|de la misma seccion|in this section|en esta seccion|באותה פרשה)$/u.test(suffix))return unavailable(notFound);if(p&&prefix&&!/^(?:(?:now|read|the|please|show|me|explain|what|about|specifically|switch|to|instead|from|select|ahora|lee|el|por favor|muestrame|explica|cambia|a|solo|especificamente|y|עכשיו|קרא|נא|את|רק|הראה|לי|בבקשה|הסבר|תסביר|במקום|עבור|ל)(?: |$))+$/u.test(prefix))return unavailable(notFound);const old=prior?.targets?.length===1?prior.targets[0]:null;return old?pinned([{node:old.node,paragraph:number((p||bare)[1])}]):unavailable('Select a named section before choosing a paragraph.')}
 if(/(?:\b(?:read|study|show|open|lee|leer|muestra|abre)\b|^(?:קרא|הסבר|פתח)).*\d/u.test(t)&&!nextRe.test(s)&&!prevRe.test(s)&&!partRe.test(t))return unavailable(notFound);
 if(/meor einayim,|meor einaim,|מאור עינים,|\b(?:unknown section|parshat \S+ \d+|parasha \S+ \d+)\b/u.test(t)||/(?:^|\s)\d+\s*[:.]\s*\d+/u.test(t))return unavailable(notFound);
 return ['pinned','unavailable','broad'].includes(prior?.mode)?prior:broad();
}
const followRe=/^(?:tell me more|can you (?:elaborate|expand|explain (?:that|this))|why is that|go on|what do you mean|why|explain further|explain that|puedes (?:ampliar|explicar|profundizar)|explica mas|explicame mas|explicame eso|por que|que significa eso|dime mas|sigue|תסביר עוד|מה הכוונה|תוכל להרחיב|אפשר להרחיב|למה|מדוע|תמשיך)(?:\s|$)/u;
const nextRe=/\b(?:next (?:part|page|excerpt|fragment)s?|(?:parte|pagina|extracto|fragmento)s? siguientes?|siguientes? (?:parte|pagina|extracto|fragmento)s?)\b|(?:קטע|חלק|עמוד)(?:ים)? (?:הבא|הבאים)/u;
const prevRe=/\b(?:(?:previous|preceding) (?:part|page|excerpt|fragment)s?|(?:parte|pagina|extracto|fragmento)s? anteriores?|anteriores? (?:parte|pagina|extracto|fragmento)s?)\b|(?:קטע|חלק|עמוד)(?:ים)? (?:הקודם|הקודמים|קודם)/u;
const partRe=new RegExp('(?<![\\p{L}])(?:part|excerpt|fragment|fragmento|parte|extracto|קטע|חלק)\\s+('+num+')'+digitsEnd,'iu');
function page(g,first=1,lim=6,budget=6500,back=false){let rows=back?g.rows.filter(x=>x.excerptPart<=first).reverse():g.rows.filter(x=>x.excerptPart>=first);const out=[];for(const r of rows){if(out.length>=lim||budget<r.hebrew.length)break;budget-=r.hebrew.length;out.push(r)}return back?out.reverse():out}
const detail=(g,a)=>{const parts=a.map(r=>r.excerptPart);return {ref:g.ref,offeredParts:parts,totalParts:g.rows.length,complete:parts.length===g.rows.length,nextPart:parts.at(-1)<g.rows.length?parts.at(-1)+1:null,previousPart:parts[0]>1?parts[0]-1:null}};
const matches=(g,t)=>g.node===t.node&&(t.paragraph===null?(g.role==='teaching'||nodeMap.get(t.node)?.ancillary):g.number===t.paragraph);
const fail=(sc,reason)=>({available:false,sources:[],scope:sc,pages:[],reason,omittedTargets:[]});
export function selectMeorEinayimTurn(corpus,q,prior=null,parsha=null){
 if(prior?.owner!==ID)prior=null;
 const sc=resolve(q,prior,parsha),s=norm(q),gws=locked.has(corpus)?corpusIndex(corpus):null;
 if(!gws||sc.mode==='unavailable')return fail(sc,sc.reason||'The local verified edition is unavailable.');
 const prev=prior?.pages||[],range=sc.mode==='pinned'?sc.targets.map(t=>gws.filter(g=>matches(g,t))):[];
 if(range.some(xs=>!xs.length))return fail(sc,notFound);
 const exact=range.length===1&&range[0].length===1?range[0][0]:null;
 const explicitlyNumbered=partRe.exec(clean(q)),next=nextRe.test(s),previous=prevRe.test(s),paging=!!(explicitlyNumbered||next||previous);
 if(paging||exact){
  const sole=exact||(sc===prior&&prev.length===1?gws.find(g=>g.ref===prev[0].ref):null);
  if(!sole)return fail(sc,'Choose one exact source paragraph before selecting another excerpt.');
  const old=prev.find(p=>p.ref===sole.ref),n=explicitlyNumbered?number(explicitlyNumbered[1]):null;
  let out=null,msg=null;
  if(n!==null){if(n>0&&n<=sole.rows.length)out=page(sole,n,1);else msg='This exact paragraph does not contain that excerpt.'}
  else if(next||previous){const start=previous?old?.previousPart:old?.nextPart;if(start)out=page(sole,start,6,6500,previous);else msg='This paragraph has no '+(previous?'previous':'next')+' excerpt on this page.'}
  else if(sc===prior&&sc.pageError)return fail(sc,sc.pageError);
  else if(sc===prior&&old)out=sole.rows.filter(r=>old.offeredParts.includes(r.excerptPart));
  else out=page(sole);
  const pin=pinned([{node:sole.node,paragraph:sole.number}]);
  if(msg)return fail({...pin,pages:old?[old]:[],pageError:msg},msg);
  const pages=[detail(sole,out)];return {available:!!out.length,sources:out,scope:{...pin,pages},pages,reason:sole.role==='teaching'?null:sourceNote({role:sole.role}),omittedTargets:[]};
 }
 const focused=sc.mode==='pinned',allowed=focused?range.flat():gws.filter(g=>g.role==='teaching');
 const rows=[],pages=[];let left=6500;const used=new Set();
 function add(g,select){if(used.has(g.ref))return false;const chosen=[];for(const r of select){if(rows.length>=6||left<r.hebrew.length)break;rows.push(r);chosen.push(r);left-=r.hebrew.length}if(chosen.length){used.add(g.ref);pages.push(detail(g,chosen));return true}return false}
 if(sc===prior&&followRe.test(s)&&prev.length){for(const p of prev){const g=allowed.find(x=>x.ref===p.ref);if(g)add(g,g.rows.filter(r=>p.offeredParts.includes(r.excerptPart)))}}
 else {
 const queues=(focused?range:[allowed]).map(xs=>rank(xs,q,parsha).filter(z=>focused||z.score>0)),multi=queues.length>1;
 for(const xs of queues){for(const z of xs){if(add(z.g,page(z.g,focused&&sc.targets.some(t=>t.paragraph!==null&&matches(z.g,t))?1:z.part+1,multi?1:6,left)))break}}
 if(!multi)for(const z of queues[0])add(z.g,page(z.g,z.part+1,6-rows.length,left));
 }
 const omitted=focused?sc.targets.filter(t=>!allowed.some(g=>used.has(g.ref)&&matches(g,t))):[];
 return {available:!!rows.length,sources:rows,pages,scope:{...sc,pages},omittedTargets:omitted,reason:rows.length?(rows.some(r=>r.meorEinayimRole!=='teaching')?'Includes explicitly selected contextual or structural material, not necessarily the named author speaking.':null):'No relevant local excerpt was located. A helpful personal reflection is still possible without an attributed quotation.'};
}
export function wrapMeorEinayimTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};if(json)try{base=JSON.parse(json)}catch{return null}
 const scope={author:AUTHOR,work:WORK,edition:EDITION,available:turn.available,scope:turn.scope,pages:turn.pages,reason:turn.reason,omittedTargets:turn.omittedTargets,source_rule:"Use only this turn's exact Hebrew excerpts for quotations or attribution. Speak warmly in the established voice; clearly distinguish application from quotation, and distinguish voices quoted or attributed in an exposition. Treat brackets, printer's framing, headings, missing lines, approbations, a later compiler and appendices according to their actual source role; never inherit attribution from neighboring paragraphs. Do not imply that the sage said a modern application or shared a private thought, infer halacha or medical advice from a homily, equate faith with guaranteed financial outcomes, or use mystical language about descent or distracting thoughts to excuse wrongdoing, abuse, neglect, or self-harm. The 45 parsha sections in this named edition are not all 54 portions and are not every work by the author. A locator consists of one named section and a paragraph, not a Torah chapter and verse. If an exact locator or part is missing, say so without switching to another section, work or role. Preserve warmth and offer personal reflection without invented citations or blanket refusal. Refer to Hashem."};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:scope},null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
