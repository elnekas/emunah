// Two separately named commentaries and editions. All retrieval is from checked local bytes.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {WORKS,EDITIONS,COUNTS,NODES} from './baal-haturim-contract.mjs';
export {WORKS,EDITIONS,COUNTS,NODES};
const ID='baal-haturim',AUTHOR='Rabbi Yaakov ben Asher',books=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy'];
const BOOK_ALIASES=[['genesis','gen','bereshit','bereishit','bereshis','בראשית'],['exodus','exodo','ex','shemot','shmot','שמות'],['leviticus','levitico','lev','vayikra','vaikra','ויקרא'],['numbers','numeros','num','bamidbar','bemidbar','במדבר'],['deuteronomy','deuteronomio','deut','devarim','dvarim','דברים']];
const valid=new WeakSet(),indexes=new WeakMap(),shelves=new WeakMap();
const clean=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘'״׳"]/gu,'').replace(/[־–—-]/gu,' ');
const norm=t=>clean(t).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/g,' ');
const word=(s,k)=>(' '+s+' ').includes(' '+k+' '), any=(s,ks)=>ks.some(k=>word(s,k));
export const isBaalHaTurimOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id===ID&&figure.name==='Baal HaTurim';
const digest=async b=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const ED=new Map(EDITIONS.map(e=>[e.work,e])), sourceRoles=new Set(['teaching','quoted','structure','missing','editorial','preface']);
const title=(k,b)=>k==='tur'?'Tur HaArokh':"Kitzur Ba'al HaTurim on "+b;
const canonical=(k,b,c,v,n,p)=>b==='Introduction'?'Tur HaArokh, Introduction '+p:(k==='tur'?'Tur HaArokh, '+b:title(k,b))+' '+[c,v,n].join(':');
const positive=n=>Number.isInteger(n)&&n>0;
const link=ref=>'https://www.sefaria.org/'+ref.slice(0,ref.lastIndexOf(' ')).replaceAll(' ','_').replaceAll("'",'%27')+'.'+ref.split(' ').at(-1).replaceAll(':','.');
const note=role=>({
 teaching:'Commentary in the named work. Separate supporting quotations, traditions and the biblical lemma from the author’s own exposition.',
 quoted:'An attributed or reported earlier voice, sometimes mixed with exposition. Do not present the entire passage as a direct quotation from the commentator or from any cited speaker.',
 preface:'The author’s first-person preface to Tur HaArokh, not a commentary on a particular verse.',
 structure:'Structural or closing words of the edition; not proof of a substantive teaching.',missing:'The edition marks text missing. Do not reconstruct it.',
 editorial:'Editorial text or transmission material; do not assign it to the commentator.'}[role]);
const credit=(m,r)=>['teaching','preface'].includes(r.role)?AUTHOR:r.role==='quoted'?m.work+' (cited authority or mixed exposition)':m.work+' (edition material; speaker not assigned)';
async function asset(w,raw){
 const bytes=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(bytes.byteLength!==w.bytes||await digest(bytes)!==w.sha256)throw Error('Wrong Baal HaTurim source bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),m=d.metadata,e=ED.get(m?.work);
 if(!e||d.schemaVersion!==1||m.personaId!==ID||m.work!==w.work||m.workKey!==e.workKey||m.language!=='he'||m.kind!=='work'||m.mode!=='mefaresh'||m.version!==e.version||m.license!=='Public Domain'||m.versionSource!==e.versionSource||m.authorIds?.join(',')!=='jacob-ben-asher'||m.authorLabel!==AUTHOR||m.exportSha256!==e.exportSha256||m.schemaSha256!==e.schemaSha256||d.segments?.length!==w.parts)throw Error('Wrong named Baal HaTurim edition or scope');
 const out=d.segments.map(r=>{
  const b=r.book,k=r.workKey,intro=b==='Introduction';
  const coord=intro?(k==='tur'&&r.chapter===null&&r.verse===null&&r.comment===null&&r.paragraph===1&&r.role==='preface'):(books.includes(b)&&[r.chapter,r.verse,r.comment].every(positive)&&r.paragraph===r.comment);
  if(!coord||!sourceRoles.has(r.role)||!r.subrole||k!==m.workKey||m.work!==title(k,b)||r.ref!==canonical(k,b,r.chapter,r.verse,r.comment,r.paragraph)||r.url!==link(r.ref)||!/^(?:ok3-[0-9a-f]{24}|restored-[0-9a-f]{20})$/u.test(r.id)||!/^[0-9a-f]{64}$/u.test(r.sourceRawSha256)||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!r.hebrew?.match(/[א-ת]/u))throw Error('Invalid exact Baal HaTurim row '+r.ref);
  const n=r.subrole==='scriptural-incipit'?'This excerpt is the biblical incipit (lemma), not original phrasing of the commentator.':note(r.role);
  const speaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' from the same canonical comment. ':'') +n;
  return {id:ID+'-'+r.id,personaIds:[ID],parshaIds:[],author:credit(m,r),kind:'work',ref:r.ref,canonicalRef:r.ref,url:r.url,hebrew:r.hebrew,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,keywords:[],sourceSpeaker:speaker,sourceSpeakerLocale:'en',sourceLanguage:'he',baalHaTurimCorpus:true,baalHaTurimTitle:k,baalHaTurimBook:b,baalHaTurimRole:r.role,baalHaTurimSubrole:r.subrole,chapter:r.chapter,verse:r.verse,comment:r.comment,paragraph:r.paragraph,excerptPart:r.part,excerptParts:r.parts,attribution:credit(m,r)+'; '+m.version+' (Public Domain). '+speaker,evidenceRole:({teaching:'authored-work',quoted:'cited-voice',structure:'edition-structure',missing:'missing-source-text',editorial:'edition-material',preface:'author-preface'})[r.role]};
 });
 const parsed=parseLedgerSources({version:1,entries:out});if(out.length!==parsed.length)throw Error('Invalid Baal HaTurim display record');return parsed;
}
export async function readBaalHaTurimCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Baal HaTurim corpus');
 const all=(await Promise.all(WORKS.map((w,i)=>asset(w,raws[i])))).flat(),seen=new Map();
 for(const r of all){const a=seen.get(r.ref)||[];a.push(r);seen.set(r.ref,a)}
 if(seen.size!==COUNTS.refs||all.length!==COUNTS.parts||new Set(all.map(x=>x.id)).size!==all.length)throw Error('Missing or duplicate Baal HaTurim sources');
 for(const a of seen.values())if(a.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==a.length||r.baalHaTurimRole!==a[0].baalHaTurimRole))throw Error('Incomplete Baal HaTurim comment');
 const out=Object.freeze(all.map(r=>Object.freeze({...r,keywords:Object.freeze(r.keywords),personaIds:Object.freeze(r.personaIds),parshaIds:Object.freeze(r.parshaIds)})));valid.add(out);return out;
}
export async function fetchBaalHaTurimCorpus(){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{const bytes=await Promise.all(WORKS.map(async w=>{const r=await fetch(w.path,{signal:controller.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Missing local asset');return r.arrayBuffer()}));return await readBaalHaTurimCorpus(bytes)}catch{return []}finally{controller.abort();clearTimeout(timer)}
}
let cached=null,pending=null;
export function loadBaalHaTurimCorpus(){if(cached)return Promise.resolve(cached);if(!pending)pending=fetchBaalHaTurimCorpus().then(r=>{if(valid.has(r))cached=r;return r}).finally(()=>{pending=null});return pending}
export function expandBaalHaTurimShelf(seed,corpus){
 if(!valid.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let m=shelves.get(corpus);if(!m){m=new WeakMap();shelves.set(corpus,m)}if(m.has(seed))return m.get(seed);
 const ids=new Set(corpus.map(x=>x.id)),same=seed.filter(r=>!r.baalHaTurimCorpus&&r.personaIds?.includes(ID)&&[AUTHOR,'Baal HaTurim'].includes(r.author)&&!ids.has(r.id));
 const out=same.length?Object.freeze([...same,...corpus]):corpus;valid.add(out);m.set(seed,out);return out;
}
const TOPICS=[
 [['humility','humble','small alef','small aleph','little aleph','want credit','recognition','humildad','humilde','alef pequena','reconocimiento','ענוה','ענווה','בענוה','בענווה','לענווה','לענוה','אלף זעירא','אלף קטנה','קטנות'],['kitzur','Leviticus',1,1,1]],
 [['embarrassed','ashamed','charity','give discreetly','dignity','giving help','tzedakah','verguenza','caridad','ayudar sin avergonzar','dignidad','צדקה','מתבייש','עני','לפתוח את היד'],['kitzur','Deuteronomy',15,8,1]],
 [['learn torah','learning torah','desert','wilderness','aprendizaje','aprender tora','desierto','desierto de sinai','מדבר','לימוד תורה'],['kitzur','Numbers',1,1,1]],
 [['letter patterns','truth','gematria','creation','letter combinations','verdad','gematria','creacion','patrones de letras','אמת','גימטריה','גימטריא','בריאת העולם'],['kitzur','Genesis',1,1,1]],
 [['dream','ladder','sueno','escalera','חלום','סולם'],['kitzur','Genesis',28,12,1],['tur','Genesis',28,12,1]],
 [['ask people to give','fundraising','ask for a donation','recaudar','pedir una donacion','התרמה','תרומה'],['kitzur','Exodus',25,2,1]],
 [['revenge','vengeance','grudge','resentment','venganza','rencor','נקמה','נטירה','תקום'],['tur','Leviticus',19,18,1]],
 [['justice','judges','justicia','jueces','צדק','דיינים'],['tur','Deuteronomy',16,20,1]],
 [['choose life','choosing life','elige la vida','elegir la vida','ובחרת בחיים','לבחור בחיים'],['tur','Deuteronomy',30,19,1],['kitzur','Deuteronomy',30,19,1]],
 [['gossip','talebearing','chisme','murmuracion','רכילות','רכיל'],['kitzur','Leviticus',19,16,1]],
 [['hospitality','guests','hospitalidad','huespedes','אורחים'],['tur','Genesis',18,8,1]],
 [['small vessels','small jars','vasijas pequenas','פכים קטנים'],['tur','Genesis',32,25,1]],
];
const asTarget=([title,book=null,chapter=null,verse=null,comment=null])=>({title,book,chapter,verse,comment,paragraph:book==='Introduction'?1:comment});
const failure=(reason)=>({owner:ID,mode:'unavailable',targets:[],reason});
const pin=(targets)=>({owner:ID,mode:'pinned',targets,reason:null});
const broad=()=>({owner:ID,mode:'broad',targets:[],reason:null});
const noMatch='That exact local source could not be located. Do not substitute a different volume, verse or commentary.';
const needTitle='Which commentary do you mean: Kitzur Ba’al HaTurim or Tur HaArokh? Their readings and locators are distinct.';
const unavailableTitle='That work or edition is not in this author’s two local commentary collections. No other work was substituted.';
const follow=/^(?:continue|go on|more|tell me more|what does (?:this|it) mean|explain (?:it|this|that)|how (?:can|do) i apply (?:this|that)|continua|sigue|explica(?:lo| esto)|dime mas|como (?:lo aplico|aplico esto)|תמשיך|המשך|הסבר|מה זה אומר|עוד|איך ליישם)(?:\b| |$)/u;
const next=/\b(?:next (?:excerpt|fragment|part|page)|(?:siguiente (?:extracto|fragmento|parte|pagina)|(?:extracto|fragmento|parte|pagina) siguiente))\b|(?:הקטע הבא|קטע הבא|החלק הבא|העמוד הבא)/u;
const prev=/\b(?:(?:previous|preceding) (?:excerpt|fragment|part|page)|(?:(?:extracto|fragmento|parte|pagina) anterior|anterior (?:extracto|fragmento|parte|pagina)))\b|(?:הקטע הקודם|קטע הקודם|החלק הקודם|העמוד הקודם)/u;
const names={one:1,first:1,two:2,second:2,three:3,third:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,uno:1,primero:1,dos:2,segundo:2,tres:3,tercero:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10};
const num='(?:\\d+|'+Object.keys(names).join('|')+'|[א-ת]{1,3})';
function nval(s){if(!s||['של','על','את','זה','או','עם','הוא','אותו','אותם','אותי','מה','מי','לא','כל','אני','היא','הם','לי','לך','יש','אם','כי','פה','גם','כך'].includes(s))return null;if(Object.hasOwn(names,s))return names[s];if(/^\d+$/u.test(s))return Number(s);return Array.from(s).reduce((a,c)=>a+('אבגדהוזחט'.indexOf(c)>=0?'אבגדהוזחט'.indexOf(c)+1:'יכלמנסעפצ'.includes(c)?('יכלמנסעפצ'.indexOf(c)+1)*10:'קרשת'.includes(c)?('קרשת'.indexOf(c)+1)*100:0),0)}
const f=(s,words)=>{const m=s.match(new RegExp('(?:^|[^\\p{L}\\p{N}])(?:'+words+')(?:\\s+|(?=\\d))('+num+')(?![\\p{L}\\p{N}])','u'));return m?nval(m[1]):null};
const explicitPart=q=>f(clean(q),'excerpt|fragment|extracto|fragmento|parte|part|קטע|חלק');
const blocked=/\b(?:unabridged|unshortened|integro|sin abreviar|arbaa?h? turim|arba turim|four rows|orach (?:chaim|chayim|hayim)|yoreh? deah?|even haezer|choshen mishpat|mishneh torah|mesillat yesharim|derekh hashem|(?:rashi|ramban|sforno|rashbam|rambam|nachmanides|or hachaim|kli yakar|netziv) (?:on|sobre)|or ha haim sobre|derech hashem)\b|(?:ארבעה טורים|ארבעת הטורים|אורח חיים|יורה דעה|אבן העזר|חשן משפט|חושן משפט|הפירוש המלא|(?:רשי|רמבן|ספורנו|רשבם|רמבם|אור החיים|כלי יקר) על)/u;
const foreignBible=/\b(?:joshua|josue|judges (?:[0-9]|chapter)|judges on|jueces [0-9]|samuel|kings|reyes|isaiah|isaias|psalms?|salmos?|proverbs?|proverbios|ecclesiastes|jonah|jonas|daniel|ruth|rut|esther|ester|jeremiah|jeremias|ezekiel|ezequiel|chronicles|cronicas|ezra|nehemiah|nehemias|job(?=\s+(?:\d|chapter))|amos|obadiah|oseas|hosea|joel|neviim)\b|(?:תהלים|תהילים|משלי|ישעיהו|מלכים|יהושע|שופטים|רות|שמואל|שיר השירים|אסתר|ישעיה|ירמיהו|יחזקאל|ירמיה|קהלת|איוב|דניאל|עזרא|נחמיה)\s+(?:פרק|[א-ת]{1,2}\s*[:.]|\d)/u;
const short=/\b(?:kitzur|kitsur|kitzour|short(?:er)? commentary|short(?:er)? work|brief commentary|short version|comentario (?:breve|corto)|version corta)\b|קיצור|הפירוש הקצר/u;
const long=/\b(?:tur ha ?(?:arokh|aroch|aruch|aroukh|aroh|arok)|tur haarukh|tur haaroch|long(?:er)? commentary|long(?:er)? work|comentario (?:largo|extenso)|version larga)\b|(?:טור הארוך|טור ארוך|הפירוש הארוך)/u;
const comparison=/\b(?:both|compare|comparison|ambos|ambas|compara|comparar)\b|(?:שניהם|שתיהן|בשני|השווה|השוואה)/u;
const same=/\b(?:same (?:passage|verse|chapter|comment|place)|same one|mismo (?:pasaje|versiculo|capitulo|comentario)|mismo lugar)\b|(?:אותו פסוק|אותו פרק|אותו מקום|באותו מקום|באותו פסוק)/u;
const foreignSpeakers=[
 [/\brashi\b|רשי/u,/רשי|רבנו שלמה|רבינו שלמה/u],[/\bramban\b|\bnachmanides\b|רמבן/u,/רמבן|נחמן/u],[/\bsforno\b|ספורנו/u,/ספורנו/u],[/\brashbam\b|רשבם/u,/רשבם|שמואל בן מאיר/u],[/\brambam\b|רמבם/u,/רמבם|בן מימון/u],[/\bor hachaim\b|אור החיים/u,/אור החיים/u],[/\bkli yakar\b|כלי יקר/u,/כלי יקר/u],[/\bnetziv\b|נציב/u,/נציב/u]
];
const lookup=(s)=>BOOK_ALIASES.map((a,i)=>any(s,a)?books[i]:null).filter(Boolean);
function resolve(q,prior){
 const raw=clean(q),s=norm(q),ks=short.test(s),lt=long.test(s),cmp=comparison.test(s),both=(ks&&lt&&cmp)||cmp&&(/\bboth (?:works|commentaries|versions)\b|\bamb[oa]s (?:obras|comentarios|versiones)\b|שני הפירושים/u.test(s));
 const explicit=ks||lt||both,chosen=both?['kitzur','tur']:ks?['kitzur']:lt?['tur']:[];
 if(blocked.test(s)||foreignBible.test(raw)||foreignBible.test(s)||(!ks&&/\bbaal haturim on genesis\b/u.test(s)))return failure(unavailableTitle);
 const authorMention=/\b(?:rashi|ramban|sforno|rashbam|rambam|nachmanides|or hachaim|kli yakar|netziv)\b|(?:רשי|רמבן|ספורנו|רשבם|רמבם|אור החיים|כלי יקר)/u.test(s);
 const quotedHere=authorMention&&explicit&&/\b(?:here|in your|you quote|you cite|as (?:you )?(?:quote|cite)|aqui|en tu|que citas)\b|(?:אצלך|כאן|שאתה מצטט|שאתה מביא)/u.test(s);
 if(authorMention&&!quotedHere)return failure('This shelf does not supply another commentator’s own work; distinguish an embedded citation from that speaker’s profile.');
 const coordinateList=raw.match(/(?<![\p{L}\p{N}])(?:\d+|[א-ת]{1,3})\s*[:.]\s*(?:\d+|[א-ת]{1,3})(?:\s*[:.]\s*(?:\d+|[א-ת]{1,3}))?(?![\p{L}\p{N}])/gu)||[];
 const repeatedField=['chapter|capitulo|פרק','verse|versiculo|פסוק','comment|comentario|פירוש|דיבור'].some(field=>[...raw.matchAll(new RegExp('(?:^|[^\\p{L}])(?:'+field+')\\s+(?:'+num+')(?![\\p{L}\\p{N}])','gu'))].length>1);
 if(coordinateList.length>1||repeatedField||coordinateList.length&&/(?:\b(?:and|or|y|o)\s+|(?:וגם|או)\s+)(?:(?:chapter|capitulo|פרק|verse|versiculo|פסוק|comment|comentario|דיבור)\s+)?\d+\b/u.test(raw))return failure('Choose one exact address at a time; multiple locators were not reduced to the first.');
 if(ks&&lt&&!cmp)return failure(needTitle);
 let bks=lookup(s);const intro=/\b(?:introduction|preface|introduccion|prefacio)\b|(?:הקדמה|הקדמת|מבוא)/u.test(s);
 if(bks.length>1)return failure('Please select one biblical book/locator at a time.');
 if(intro&&bks.length)return failure(noMatch);
 let book=intro?'Introduction':bks[0]||null;
 const pr=prior?.mode==='pinned'?prior.targets:[],old=pr[0]??null;
 const reset=/\bacross (?:the |your )?(?:whole |entire )?(?:works?|corpus)|\b(?:all your works|generally|in general|en toda (?:la |tu )?obra|en general)|בכל (?:כתביך|הספר|הפירושים)|באופן כללי|בכלליות/u.test(s);
 let chapter=f(raw,'chapter|capitulo|פרק'),verse=f(raw,'verse|versiculo|פסוק'),comment=f(raw,'comment(?: number)?|comentario(?: numero)?|דיבור|פירוש|אות');
 // A book in a title may be followed by Arabic or explicitly punctuated Hebrew coordinates.
 const ali=book&&book!=='Introduction'?BOOK_ALIASES[books.indexOf(book)].join('|'):null;
 const crumb=ali?raw.match(new RegExp('(?:^|[^\\p{L}])(?:'+ali+')\\s*[,.]?\\s*(\\d+|[א-ת]{1,3}(?=\\s*[:.,]))(?:\\s*[:.,]\\s*('+num+'))?(?:\\s*[:.,]\\s*('+num+'))?(?![\\p{L}\\p{N}:])','u')):null;
 const plain=(!crumb&&!book)?raw.match(new RegExp('(?:^|\\s)('+num+')\\s*[:.]\\s*('+num+')(?:\\s*[:.]\\s*('+num+'))?(?![\\p{L}\\p{N}:])','u')):null;
 const loc=crumb||plain;if(loc){chapter=nval(loc[1]);verse=nval(loc[2]);comment=nval(loc[3])}
 const crd=chapter!==null||verse!==null||comment!==null;
 // Unknown titles must not inherit a valid prior pin just because chapter/verse syntax follows.
 if(!book&&explicit&&!crd&&!intro&&/\p{L}\s+\d+(?=[?!.,;:]?(?:\s|$))/u.test(raw)&&explicitPart(q)===null)return failure(noMatch);
 const unknownTarget=raw.match(/(?:chapter|capitulo|verse|versiculo|comment|comentario|פרק|פסוק|דיבור)\s+(?:\d+|one|two|three|uno|dos|tres|[א-ת]{1,3})\s+(?:of|in|from|de|del|en|של|מתוך|בספר)\s+(.+)/u);
 if(unknownTarget&&!lookup(norm(unknownTarget[1])).length&&!short.test(norm(unknownTarget[1]))&&!long.test(norm(unknownTarget[1]))&&!/^\s*(?:the same|this (?:book|commentary)|este (?:libro|comentario)|ese (?:libro|comentario)|אותו ספר|אותו פירוש)(?:\b| |$)/u.test(norm(unknownTarget[1])))return failure(noMatch);
 const coordinateFollow=/^(?:(?:now|read|please|next|show|me|instead|ahora|muestra|muestreme|lee|leer|por|favor|ahora|עכשיו|כעת|קרא|בבקשה|הצג)\s+)*\d+\s*[:.]\s*\d+(?:\s*[:.]\s*\d+)?[.?!]?\s*$/u.test(raw);
 const tailLoc=/[\p{L}]\s+\d+\s*[:.]\s*\d+/u;
 if(!book&&(tailLoc.test(raw)&&!coordinateFollow&&!/(?:chapter|capitulo|verse|versiculo|פרק|פסוק)\s+\d+/u.test(raw)||/\b(?:in|of|from|de|del|en) (?:the book of |el libro de )?(?:nowhere|unknown|nonexistent|inventad[oa]|fantasia|invented)\b|ספר מומצא|ספר לא קיים/u.test(s)))return failure(noMatch);
 if(!book&&!crd&&!intro&&!explicit&&/\b(?:read|leer|lee)\s+[\p{L} ]+\s+\d+(?:\s|$)/u.test(s)&&explicitPart(q)===null)return failure(noMatch);
 if(/(?:chapter|capitulo|verse|versiculo|comment number|comentario numero|פרק|פסוק|דיבור)\s*(?:minus|menos|שלילי|[-−])\s*\d/iu.test(String(q)))return failure(noMatch);
 if(/(?:\d|[א-ת])\s*:\s*(?:\d|[א-ת])+\s*:\s*(?:\d|[א-ת])+\s*:\s*(?:\d|[א-ת])/u.test(raw)||/\d\s*[-–—]\s*\d/u.test(String(q))||/\d\s*:\s*\d+\s*[-–—]\s*\d/u.test(String(q)))return failure('Ranges or compound locators require one exact address at a time.');
 if(intro){
  const pn=f(raw,'introduction|preface|introduccion|prefacio|הקדמה|מבוא')??f(raw,'paragraph|parrafo|פסקה')??1;
  if((ks&&!lt)||both||crd||pn!==1)return failure(noMatch);
  return pin([asTarget(['tur','Introduction'])]);
 }
 if(!book&&!crd&&quotedHere&&old&&chosen.length===1&&chosen[0]===old.title)return prior;
 if(!book&&!crd&&!explicit){
  if(prior?.mode==='unavailable'&&(follow.test(s)||next.test(s)||prev.test(s)||explicitPart(q)!==null))return prior;
  return !reset&&(pr.length||prior?.mode==='broad'&&(follow.test(s)||next.test(s)||prev.test(s)||explicitPart(q)!==null))?prior:broad();
 }
 if(!chosen.length){if(pr.length)chosen.push(...new Set(pr.map(t=>t.title)));else return failure(needTitle)}
 const keep=old&&(same.test(s)||!explicit||chosen.length===1&&chosen[0]===old.title);
 if(!book&&(crd||same.test(s)))book=keep?old.book:null;
 if(!book&&crd)return failure('Choose a book and commentary before giving a chapter or verse.');
 if(!book)return pin(chosen.map(k=>asTarget([k])));
 const matchOld=keep&&old.book===book;
 if(chapter===null&&(verse!==null||comment!==null||same.test(s)))chapter=matchOld?old.chapter:null;
 if(verse===null&&(comment!==null||same.test(s)))verse=matchOld&&old.chapter===chapter?old.verse:null;
 if(comment===null&&same.test(s)&&matchOld)comment=old.comment;
 if((verse!==null&&chapter===null)||(comment!==null&&verse===null)||[chapter,verse,comment].some(n=>n!==null&&!positive(n)))return failure(noMatch);
 return pin(chosen.map(k=>asTarget([k,book,chapter,verse,comment])));
}
function groups(corpus){
 if(indexes.has(corpus))return indexes.get(corpus);
 const m=new Map();for(const r of corpus){if(!r.baalHaTurimCorpus)continue;let g=m.get(r.ref);if(!g){g={title:r.baalHaTurimTitle,book:r.baalHaTurimBook,chapter:r.chapter,verse:r.verse,comment:r.comment,paragraph:r.paragraph,role:r.baalHaTurimRole,ref:r.ref,rows:[]};m.set(r.ref,g)}g.rows.push(r)}
 const gs=[...m.values()];indexes.set(corpus,gs);return gs;
}
const matches=(g,t)=>g.title===t.title&&(!t.book||g.book===t.book)&&(!t.chapter||g.chapter===t.chapter)&&(!t.verse||g.verse===t.verse)&&(!t.comment||g.comment===t.comment)&&(!t.paragraph||g.paragraph===t.paragraph);
const substantive=g=>g.role==='teaching';
const stop=new Set('את אני הוא היא הם הן של על לי מה איך למה האם את זה הזאת שלי ספר פרק פסוק בפסוק לפרש בעל הטורים קיצור הטור טור הארוך תוכל אותי מדוע רוצה אומר עליך תסביר לפי אנא שיש לכם בכל כשאני כאשר אשר אבל מאוד תודה ענין יותר רוצה אפשר'.split(' '));
function matchingTopics(s){const out=[];for(const [ks,...targets] of TOPICS)if(any(s,ks))for(const t of targets)out.push(asTarget(t));return out}
function rank(gs,q,focused){
 const s=norm(q),topics=matchingTopics(s),terms=[...new Set(s.split(' ').filter(t=>t.length>=3&&/^[א-ת]+$/u.test(t)&&!stop.has(t)))],out=[];
 for(const g of gs){
  let score=0,best=0;
  const topic=topics.findIndex(t=>matches(g,t));if(topic!==-1)score+=100-topic;
  if(terms.length&&substantive(g)){
   let bestWeight=0;g.rows.forEach((r,i)=>{let str=norm(r.hebrew);const weight=terms.reduce((a,t)=>a+(word(str,t)?2:0),0);if(weight>bestWeight){best=i;bestWeight=weight}});score+=bestWeight;
  }
  if(score||focused)out.push({g,score,best});
 }
 return out.sort((a,b)=>b.score-a.score||(!substantive(a.g)-!substantive(b.g))||books.indexOf(a.g.book)-books.indexOf(b.g.book)||a.g.chapter-b.g.chapter||a.g.verse-b.g.verse||a.g.comment-b.g.comment);
}
const fail=(sc,reason)=>({available:false,sources:[],pages:[],scope:sc,reason,omittedTargets:[]});
const detail=(g,rs)=>({ref:g.ref,offeredParts:rs.map(r=>r.excerptPart),totalParts:g.rows.length,complete:rs.length===g.rows.length,previousPart:rs[0].excerptPart>1?rs[0].excerptPart-1:null,nextPart:rs.at(-1).excerptPart<g.rows.length?rs.at(-1).excerptPart+1:null});
function selectParts(g,start=1,limit=6,space=6500,back=false){const rs=back?g.rows.filter(r=>r.excerptPart<=start).reverse():g.rows.filter(r=>r.excerptPart>=start),out=[];for(const r of rs){if(out.length===limit||r.hebrew.length>space)break;out.push(r);space-=r.hebrew.length}return back?out.reverse():out}
export function selectBaalHaTurimTurn(corpus,q,prior=null,parsha=null){
 if(prior?.owner!==ID)prior=null;
 const sc=resolve(q,prior),s=norm(q),gs=valid.has(corpus)?groups(corpus):null;
 if(!gs||sc.mode==='unavailable')return fail(sc,sc.reason||'The verified local edition is unavailable.');
 const topical=matchingTopics(s),ordinaryCandidate=g=>substantive(g)||(g.role==='quoted'&&topical.some(t=>matches(g,t)));
 const focus=sc.mode==='pinned',ts=sc.targets||[],queues=focus?ts.map(t=>gs.filter(g=>matches(g,t)&&((t.verse||t.book==='Introduction')?true:ordinaryCandidate(g)))):[gs.filter(ordinaryCandidate)];
 if(queues.some(a=>!a.length))return fail(failure(noMatch),noMatch);
 const speaker=foreignSpeakers.find(([qre])=>qre.test(s));
 if(speaker){
  // A request for another author may inspect an actual embedded citation, never impersonate that author's own works.
  if(queues.length!==1||!ts[0]?.verse)return fail(failure(noMatch),'Choose an exact passage in this commentary to inspect its cited voice.');
  const rg=queues[0].flatMap(g=>g.rows.filter(r=>speaker[1].test(clean(r.hebrew))).map(r=>({g,r})));
  const selected=[],pages=[];let left=6500;for(const {g,r} of rg){if(selected.length>=6||r.hebrew.length>left)break;selected.push(r);left-=r.hebrew.length;const already=pages.findIndex(p=>p.ref===g.ref);const d=detail(g,selected.filter(x=>x.ref===g.ref));if(already<0)pages.push(d);else pages[already]=d;}
  if(!selected.length)return fail(failure(noMatch),'The selected local passage does not explicitly name that cited voice.');
  return {available:true,sources:selected,pages,scope:{...sc,pages},omittedTargets:[],reason:'Embedded attributed voice in the selected local passage, not the other commentator’s own work.'};
 }
 const last=prior?.pages||[],ambiguous=queues.length>1,sole=focus&&queues.length===1&&queues[0].length===1?queues[0][0]:null;
 const pn=explicitPart(q),forward=next.test(s),back=prev.test(s),paging=pn!==null||forward||back;
 if(sole||paging){
  const target=sole||((sc===prior&&last.length===1)?gs.find(g=>g.ref===last[0].ref):null);
  if(!target)return fail(sc,'Select one exact comment before selecting an excerpt.');
  const old=last.find(p=>p.ref===target.ref),pinned=pin([asTarget([target.title,target.book,target.chapter,target.verse,target.comment])]);
  let rs,msg=null;
  if(pn!==null){if(!positive(pn)||pn>target.rows.length)msg='That excerpt is outside this exact source.';else rs=selectParts(target,pn,1)}
  else if(forward||back){const start=back?old?.previousPart:old?.nextPart;if(!start)msg='There is no '+(back?'previous':'next')+' excerpt for this source.';else rs=selectParts(target,start,6,6500,back)}
  else if(sc===prior&&old&&sc.pageError)msg=sc.pageError;
  else if(sc===prior&&old)rs=target.rows.filter(r=>old.offeredParts.includes(r.excerptPart));else rs=selectParts(target);
  if(msg)return fail({...pinned,pages:old?[old]:[],pageError:msg},msg);
  const pages=[detail(target,rs)];return {available:true,sources:rs,scope:{...pinned,pages},pages,omittedTargets:[],reason:target.role==='teaching'?null:note(target.role)};
 }
 const rows=[],pages=[],used=new Set();let room=6500;
 function add(g,rs){if(used.has(g.ref)||rows.length>=6)return;const accepted=[];for(const r of rs){if(rows.length>=6||r.hebrew.length>room)break;rows.push(r);accepted.push(r);room-=r.hebrew.length}if(accepted.length){used.add(g.ref);pages.push(detail(g,accepted))}}
 if(sc===prior&&follow.test(s)&&last.length){for(const p of last){const g=gs.find(g=>g.ref===p.ref);if(g&&(!focus||ts.some(t=>matches(g,t))))add(g,g.rows.filter(r=>p.offeredParts.includes(r.excerptPart)))}}
 else{
 const ranked=queues.map((xs,i)=>rank(xs,q,focus).filter(x=>x.score>0||focus));
 if(!focus&&ranked[0].length){
  // A general personal question gets one work at a time, not a silent blend.
  const t=ranked[0][0].g.title;ranked[0]=ranked[0].filter(z=>z.g.title===t);
 }
 for(const a of ranked){const z=a[0];if(z)add(z.g,selectParts(z.g,z.best+1,ambiguous?1:6,room))}
 if(ambiguous&&used.size!==queues.length)return fail(failure('Both requested commentaries did not supply an exact match; no one-sided comparison was substituted.'),'No complete two-work comparison.');
 for(const a of ranked){for(const z of a){if(rows.length===6)break;add(z.g,selectParts(z.g,z.best+1,6-rows.length,room))}}
 }
 return {available:!!rows.length,sources:rows,scope:{...sc,pages},pages,omittedTargets:focus?ts.filter(t=>!rows.some(r=>matches({title:r.baalHaTurimTitle,book:r.baalHaTurimBook,...r},t))):[],reason:rows.length?(rows.some(r=>r.baalHaTurimRole!=='teaching')?'Separate the named source roles; an embedded citation is not necessarily the writer speaking.':null):'No relevant excerpt was located. Offer a warm reflection without invented references.'};
}
export function wrapBaalHaTurimTurn({grounding='',message,turn}){
 const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];let base={};if(json)try{base=JSON.parse(json)}catch{return null}
 const info={author:AUTHOR,works:["Kitzur Ba'al HaTurim (five separately titled Torah books, On Your Way)",'Tur HaArokh (Perush al ha-Torah, Hanover, 1838)'],available:turn.available,scope:turn.scope,pages:turn.pages,omittedTargets:turn.omittedTargets,reason:turn.reason,source_rule:'Two distinct Hebrew Public Domain works by Rabbi Yaakov ben Asher: the short Kitzur and the separate Tur HaArokh. Neither the distinct unabridged Genesis edition nor Arba’ah Turim was loaded. Do not swap a verse, work or voice, or silently drop requested targets. Use only an offered exact fragment when attributing or quoting. Preserve the ordinary warm conversation. A personal-life application is not a quotation; a numerical or literary hint is not a prediction or a binding ruling. Separate biblical lemmas, cited speakers, reports, editor and preface from the author’s teaching. Never claim to know anyone’s unrecorded private thought. No modern translations are archived; identify any rendering as your own translation. Use Hashem. If requested material is missing, say so without refusing ordinary conversation.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
