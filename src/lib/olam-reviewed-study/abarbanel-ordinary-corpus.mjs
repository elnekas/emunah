// Ordinary chat only. This named edition is independent of deliberate study mode.
import { parseLedgerSources, wrapLedgerCitationTurn } from '../olam-katan-ledger-citations.js';
import { wrapFirstUserMessage } from '../olam-katan-dialogue.js';
import { EDITION, WORKS, COUNTS, NODES } from './abarbanel-ordinary-contract.mjs';
export { EDITION, WORKS, COUNTS, NODES };
const ID='abarbanel', NAME='Abarbanel', fullTitle='Abarbanel on Torah', books=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy'];
const real=new WeakMap(), merged=new WeakMap(), scopes=new WeakSet(), turns=new WeakSet(), freeze=Object.freeze;
const ROLES=new Set(['teaching','quoted','preface','structure','editorial','missing']);
export const isAbarbanelOrdinary=(mode,f)=>mode==='mefaresh'&&f?.id===ID&&f.name===NAME;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const hewords=t=>String(t).replace(/<[^>]+>/gu,'').replace(/[\u0591-\u05c7]/gu,'');
const clean=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/gu,"'").replace(/[־]/gu,' ');
const norm=t=>clean(t).replace(/['"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const contains=(s,k)=>(' '+s+' ').includes(' '+norm(k)+' '), any=(s,ks)=>ks.some(k=>contains(s,k));
const canonical=(book,intro,c,v,p)=>fullTitle+', '+book+(intro?', Introduction '+p:' '+[c,v,p].join(':'));
const safeRef=r=>'https://www.sefaria.org/'+r.slice(0,r.lastIndexOf(' ')).replaceAll(' ','_')+'.'+r.split(' ').at(-1).replaceAll(':','.');
const note={
 teaching:'Commentary in the named work. Separate the biblical words discussed, the questions posed and the author’s own resolutions. A question and a reported opinion are not his conclusion.',
 quoted:'A reported view, biblical lemma or embedded authority, possibly mixed with the author’s exposition. Do not make its speaker the author or treat every line as his conclusion.',
 preface:'Introduction to the named biblical book in this edition, not a verse-by-verse comment. Distinguish a quoted voice from the author’s own preface.',
 structure:'A structural heading, transition or closing line. It is not a substantive teaching.',
 editorial:'Editorial or transmission material, not the author’s own teaching.',
 missing:'The source edition marks material missing; it cannot be reconstructed from this notice.'
};
const digest=async bytes=>[...new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
async function readAsset(w,raw){
 const bytes=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(bytes.byteLength!==w.bytes||await digest(bytes)!==w.sha256)throw Error('Unverified Abarbanel edition bytes');
 const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)), m=d.metadata;
 if(d.schemaVersion!==1||!m||m.personaId!==ID||m.work!==fullTitle||m.workKey!=='torah'||m.version!==EDITION.version||m.language!=='he'||m.kind!=='authored-commentary'||m.mode!=='ordinary'||m.versionSource!==EDITION.versionSource||m.license!=='Public Domain'||m.authorIds?.join(',')!==EDITION.authorId||m.exportSha256!==EDITION.exportSha256||m.schemaSha256!==EDITION.schemaSha256||d.segments?.length!==w.parts)throw Error('Wrong Abarbanel named edition or role');
 const local=d.segments.map(r=>{
  const b=r.book,i=r.nodeKey===b?.toLowerCase()+'-introduction',p=r.paragraph;
  if(!books.includes(b)||!positive(p)||r.workKey!=='torah'||r.nodeKey!==w.nodeKey||(i?r.chapter!==null||r.verse!==null:r.nodeKey!==b.toLowerCase()||!positive(r.chapter)||!positive(r.verse))||r.ref!==canonical(b,i,r.chapter,r.verse,p)||r.url!==safeRef(r.ref)||!ROLES.has(r.role)||!r.subrole||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!r.id?.match(/^abarbanel-[0-9a-f]{20}$/u)||!r.sourceRawSha256?.match(/^[0-9a-f]{64}$/u))throw Error('Invalid Abarbanel source locator '+r.ref);
  const subnotes={
   'author-question-not-assertion':'The author poses a question or objection here. Quote it as his question, not a settled answer or a claim that he holds its premise.',
   'repeated-deuteronomy-introduction-at-numbers-locator':'A Deuteronomy introduction is repeated at this exact Numbers address in the Warsaw edition. It is source-only displaced text, not commentary on Numbers 35:1 or a separate Numbers preface.',
   'scriptural-incipit':'These are the biblical words or opening lemma under discussion, not original wording of the commentator.'
  };
  const subnote=subnotes[r.subrole]||(r.subrole.includes('deuteronomy-intro')&&b==='Numbers'?subnotes['repeated-deuteronomy-introduction-at-numbers-locator']:null);
  const printedQ=r.flags?.includes('numbered-question')?' A numbered question here records the problem posed, not necessarily a conclusion.':'';
  const speaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same canonical paragraph. ':'')+(subnote||note[r.role])+printedQ;
  const by=(r.role==='teaching'||r.role==='preface'&&!subnote||r.subrole==='author-question-not-assertion')?EDITION.authorLabel:r.role==='quoted'?fullTitle+' (reported or mixed voices)':fullTitle+' (edition material; speaker not assigned)';
  return {id:r.id,personaIds:[ID],parshaIds:[],keywords:[],kind:'work',author:by,ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,sourceSpeaker:speaker,sourceSpeakerLocale:'en',sourceLanguage:'he',abarbanelCorpus:true,abarbanelTitle:'torah',abarbanelBook:b,abarbanelRole:r.role,abarbanelSubrole:r.subrole,abarbanelFlags:freeze([...(r.flags||[])]),nodeKey:r.nodeKey,introduction:i,chapter:r.chapter,verse:r.verse,paragraph:p,excerptPart:r.part,excerptParts:r.parts,sourceRawSha256:r.sourceRawSha256};
 });
 const parsed=parseLedgerSources({version:1,entries:local});if(parsed.length!==local.length)throw Error('Incomplete cited edition');
 return parsed.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)}));
}
export async function readAbarbanelCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Abarbanel local shelf');
 const rows=freeze((await Promise.all(WORKS.map((w,n)=>readAsset(w,raws[n])))).flat()),byRef=new Map(),ids=new Set(),perNode=new Map();
 for(const r of rows){if(ids.has(r.id))throw Error('Duplicate id');ids.add(r.id);if(!byRef.has(r.ref)){byRef.set(r.ref,[]);perNode.set(r.nodeKey,(perNode.get(r.nodeKey)||0)+1)}byRef.get(r.ref).push(r)}
 if(rows.length!==COUNTS.parts||byRef.size!==COUNTS.refs||Object.entries(NODES).some(([k,n])=>(perNode.get(k)||0)!==n))throw Error('Missing Abarbanel refs');
 for(const list of byRef.values()){if(list.some((r,j)=>r.excerptPart!==j+1||r.excerptParts!==list.length||r.sourceRawSha256!==list[0].sourceRawSha256))throw Error('Incomplete canonical Abarbanel source');freeze(list)}
 real.set(rows,{rows,byRef});return rows;
}
let cached=null,pending=null;
export function loadAbarbanelCorpus(){
 if(cached)return Promise.resolve(cached);
 if(!pending){const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),45000);pending=(async()=>{try{
  const raws=[];let next=0;const worker=async()=>{while(next<WORKS.length){const i=next++,w=WORKS[i];const r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Edition unavailable');raws[i]=await r.arrayBuffer()}};await Promise.all(Array.from({length:Math.min(3,WORKS.length)},worker));
  const verified=await readAbarbanelCorpus(raws);cached=verified;return verified;
 }catch{return []}finally{ctl.abort();clearTimeout(timeout);pending=null}})()}return pending;
}
export function expandAbarbanelShelf(seed,corpus){
 if(!real.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let m=merged.get(corpus);if(!m){m=new WeakMap();merged.set(corpus,m)}if(m.has(seed))return m.get(seed);
 const ids=new Set(corpus.map(r=>r.id));const kept=seed.filter(r=>!r.abarbanelCorpus&&r.personaIds?.includes(ID)&&[NAME,EDITION.authorLabel].includes(r.author)&&!ids.has(r.id));
 const out=kept.length?freeze([...kept,...corpus]):corpus;real.set(out,real.get(corpus));m.set(seed,out);return out;
}
const chunks=/(?:\b(?:next (?:page|part|excerpt|fragment)|siguiente (?:pagina|parte|extracto|fragmento)|(?:pagina|parte|extracto|fragmento) siguiente)\b|(?:העמוד הבא|החלק הבא|הקטע הבא|לקטע הבא))/u;
const backward=/(?:\b(?:previous (?:page|part|excerpt|fragment)|anterior (?:pagina|parte|extracto|fragmento)|(?:pagina|parte|extracto|fragmento) anterior)\b|(?:העמוד הקודם|החלק הקודם|הקטע הקודם|לקטע הקודם))/u;
const follow=/(?:\b(?:continue|tell me more|go on|say more|this (?:idea|teaching|passage|text)|what do you mean|explain (?:it|this|that|further|in (?:more |greater )?detail)|elaborate|go into (?:more |greater )?detail|ampliar(?:lo)?|profundizar(?: mas)?|(?:entrar|entra) en (?:mas )?detalle|how (?:do|could|can|would) i apply (?:it|this|that)|what does (?:that|this|it) mean|explica(?:lo|me)? (?:un poco )?mas|explicar(?:lo|me)? (?:un poco )?mas|dime mas|continua|sigue|que significa (?:esto|eso)|como (?:lo |la )?aplico|este pasaje|esta idea)\b|^(?:עוד|למה|המשך|תמשיך|תסביר|הסבר|ומה|ואיך|מה הכוונה|מה זה אומר|איך זה|איך .*?את זה)(?: |$)|(?:אפשר להרחיב|תוכל להרחיב|תוכל לפרט|אפשר לפרט|תפרט עוד|בקטע הזה|באותו הקטע|באותו מקום))/u;
const reset=/\b(?:reset|unpin|in general|new topic|all your works|en general|cambia de tema|reinicia)\b|(?:שנה נושא|נושא חדש|באופן כללי|אפס בחירה)/u;
const chapterBooks={Genesis:['genesis','gen','bereshit','bereishit','bereshis','bereishis','בראשית'],Exodus:['exodus','exodo','shemot','shmot','שמות'],Leviticus:['leviticus','levitico','vayikra','vaikra','ויקרא'],Numbers:['numbers','numeros','bamidbar','bemidbar','במדבר'],Deuteronomy:['deuteronomy','deuteronomio','devarim','dvarim','דברים']};
const bookPhrases=Object.fromEntries(Object.entries(chapterBooks).map(([k,list])=>[k,[...list,...list.filter(x=>/^[א-ת]/u.test(x)).flatMap(x=>['ב','ל','מ','ו'].map(p=>p+x))]]));
const titleWords=/\b(?:(?:rabbi |don |don isaac |isaac |itzchak |yitzchak |itzhak )?(?:a(?:b|v)arba?nel|abravanel|abrabanel|ab[ae]rban[ae]l)(?:['’]s)?(?: (?:on (?:the )?torah|torah commentary|sobre la tora|en la tora))?)\b|(?:פירוש |פרוש )?[במלכוה]?(?:אברבנאל|אברבנל)(?: על התורה)?/gu;
const namedForeign=/\b(?:venice|venezia|venecia|1579|rashi on|ramban on|mishneh torah|mesillat yesharim|derekh hashem|maayanei hayeshuah|mayanei hayeshua|migdol yeshuot|yeshuot meshicho|rosh amanah|atar[ea]t z[ae]kenim|z[e]vach pesach|guide (?:of|for) the perplexed|joshua|josue|judges [0-9]|jueces [0-9]|samuel|kings [0-9]|reyes [0-9]|isaiah|isaias|psalms?|salmos?|proverbs?|jeremiah|jeremias|ezekiel|ezequiel|jonah|jonas|esther|daniel|ruth|obadiah|abdias|amos|malachi|hosea|prophets|profetas)\b|ונציה|וניציאה|וניציה|מעיני הישועה|ישועות משיחו|ראש אמנה|עטרת זקנים|זבח פסח|מורה נבוכים|ספר יהושע|בספר יהושע|ספר שופטים|ספר מלכים|ספר שמואל|הנביאים|ישעיה|ירמיה|יחזקאל|תהלים|תהילים|משלי|עובדיה|מלאכי/u;
const voices=[[/\b(?:rashi)\b|רש["״]?י/u,/רש["״׳']?י|רבי שלמה/u],[/\b(?:ramban|nachmanides|nahmanides)\b|רמב["״]?ן/u,/רמב["״׳']?ן|נחמן/u],[/\b(?:ibn ezra|aben ezra)\b|אבן עזרא|ראב["״]?ע/u,/אבן עזרא|ראב["״׳']?ע|רבי אברהם/u],[/\b(?:rambam|maimonides)\b|רמב["״]?ם/u,/רמב["״׳']?ם|הרב המורה|מורה הנבוכים|מורה נבוכים/u]];
const introRe=/(?<![\p{L}\p{N}])(?:introduction|preface|introduccion|prefacio|[במלכוה]?(?:הקדמה|הקדמת|פתיחה))(?![\p{L}\p{N}])/gu;
const nums={first:1,one:1,second:2,two:2,third:3,three:3,four:4,fourth:4,five:5,fifth:5,six:6,seven:7,eight:8,nine:9,ten:10,primer:1,primero:1,primera:1,uno:1,segundo:2,segunda:2,dos:2,tercero:3,tercer:3,tres:3,cuarto:4,cuatro:4,cinco:5,ראשון:1,הראשון:1,שני:2,השני:2,שלישי:3,השלישי:3};
const hebN=new Map();for(let i=1;i<=499;i++){let n=i,h='';for(const [l,v] of Object.entries({ת:400,ש:300,ר:200,ק:100,צ:90,פ:80,ע:70,ס:60,נ:50,מ:40,ל:30,כ:20,י:10,ט:9,ח:8,ז:7,ו:6,ה:5,ד:4,ג:3,ב:2,א:1})){if(n===15||n===16){h+=n===15?'טו':'טז';n=0}while(n>=v){h+=l;n-=v}}hebN.set(h,i)}
const hebStop=new Set(('הוא היא הן הם הוא אנו אני לי לו לה בו בי בה עם גם לא אם רק כי עד אל את של על מה מי פה זה זו כן כך כך כל אדם שם בית מתחיל יכול למה כמה ספר דברים').split(' '));
function nv(x){if(!x)return null;if(/^\d+$/u.test(x))return Number(x);if(Object.hasOwn(nums,x))return nums[x];const z=x.replace(/["'״׳]/gu,'');return hebN.has(z)&&(!hebStop.has(z)||x!==z)?hebN.get(z):null}
const nPattern='(?:[0-9]+|'+Object.keys(nums).join('|')+'|[א-ת][א-ת"\'״׳]{0,6})',edge='(?<![\\p{L}\\p{N}])',end='(?![\\p{L}\\p{N}])';
const labels={c:'chapter|capitulo|[במלכוה]?(?:פרק|פ["״])',v:'verse|versiculo|verso|[במלכוה]?פסוק',p:'paragraph|comment|parrafo|comentario|[במלכוה]?(?:פסקה|סעיף|פירוש)',page:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|fragmento|extracto|[במלכוה]?(?:חלק|עמוד|קטע)'};
const err=(reason='That exact reference is not present in this local edition. No neighboring passage or other work was substituted.')=>({mode:'unavailable',reason});
const broad=()=>({mode:'broad'}), introNeed='Each of the five books has its own introduction node. Name the book; the Warsaw Genesis introduction is empty.';
const needles='(?:of|in|from|de|del|en|של|בספר|מתוך)';
const safeRequest=new Set(norm('please now read show me explain open look at study instead the book of could you can would i want to know more is this source author his fourth question in the commentary on torah show us chapter verse paragraph comment introduction corresponding location which the on into from in text tell about end beginning ask asks mention mentions name authority embedded quotes quotes where find what which is are did does say says does discuss where why how specifically exactly this that passage reference location switch to select go take according same work other volume por favor ahora abre leer lee leeme estudia muestrame el la los las en de del libro obra comentario sobre explicame explica capitulo versiculo parrafo texto segun que dice aqui este pasaje dime acerca leerme cambia a leamos קרא לי בבקשה עכשיו פתח הסבר תסביר הראה ראה ספר בספר הפרק הפסוק הפסקה את של מתוך על לפי בפירוש פירוש הפרוש פירושו מה הוא אומר שם עיין למד נלמד עבר עבור תראה לפרש באותו קטע עבור לפרק בפסוק באותו').split(' '));
const isSafePrefix=s=>norm(s).split(' ').every(w=>!w||safeRequest.has(w));
function scopeFor(q,prior){
 const raw=clean(q),s=norm(q),old=prior?.mode==='pinned'?prior:null;let mark=raw.replace(titleWords,' @title '),explicit=mark.includes('@title');
 // A positive local locator is not permission to ignore an explicitly different edition,
 // author or a second work. A quoted earlier authority is handled separately below.
 const editions=/\b(?:edition|edicion|version|translation|traduccion)\b|(?:מהדור[הת]|דפוס|תרגום)/u;
 const knownEd=/(?:warsaw|varsovia|varshava|warszawa|ורשה|ווארשא|ווארשה|ורשא)/u;
 const namedOther=/\b(?:sforno|sef[o]?rno|netziv|netsiv|kli yakar|or hachaim|ohr hachaim|baal haturim|ba al haturim|ramchal|malbim|chizkuni|hizkuni|sfat emet)\b|(?:ספורנו|ספורינו|נצי["״]?ב|כלי יקר|אור החיים|בעל הטורים|רמח["״]?ל|מלבי["״]?ם|חזקוני|שפת אמת)/u;
 const compareOther=/\b(?:compare(?:d)? (?:it |this |that |the passage )?(?:with|to)|contrast (?:it |this |that )?with|compar(?:ar|a|ado|alo|arlo) (?:con|a)|en comparacion con|segun (?:el |la )?(?:libro|obra))\b|(?:השוו?ה? (?:אותו |זאת |את זה )?[על]|בהשוואה ל|לעומת)/u;
 if(namedOther.test(raw)||compareOther.test(raw))return err('This request names another interpretation or comparison; the local Abarbanel evidence cannot establish the other side.');
 if(editions.test(raw)){
  if(!knownEd.test(raw)||!raw.includes('1862')||[...raw.matchAll(/\b(?:1[4-9]\d{2}|20\d{2})\b/gu)].some(m=>m[0]!=='1862'))return err('Only the named Hebrew Warsaw 1862 edition can be supplied here. No other edition or translation was substituted.');
  mark=mark.replace(/(?:in |from |according to |de |en |segun |del |la |the )*(?:(?:edition|edicion|version)\s+(?:de\s+)?(?:warsaw|varsovia|varshava|warszawa)[,\s]+1862|(?:warsaw|varsovia|varshava|warszawa)[,\s]+1862(?:\s+(?:edition|edicion|version))?|(?:מ?מהדורת|דפוס)\s+(?:ורשה|ווארשא|ווארשה|ורשא)\s+1862)/gu,' ');
 }
 if(namedForeign.test(raw)||namedForeign.test(s))return err('That book or edition is outside this Hebrew Warsaw 1862 Torah commentary. No other text was substituted.');
 if(/(?:question|pregunta|שאלה)\s+(?:#?\d|[א-ת]["׳״'](?: |$))/u.test(raw))return err('Printed question numbers and canonical commentary paragraphs are not interchangeable. Choose a book, chapter, verse and paragraph.');
 const found=[];for(const [b,aliases] of Object.entries(bookPhrases)){const rr=new RegExp(edge+'(?:'+aliases.join('|')+')'+end,'gu');if([...mark.matchAll(rr)].length){found.push(b);mark=mark.replace(rr,' @book ')}}
 if(found.length>1)return err('Choose one of the named books at a time; no one-sided comparison was substituted.');
 const namedBook=found[0],intro=[...mark.matchAll(introRe)].length>0;mark=mark.replace(introRe,' @intro ');
 const fields={},labelsSeen=new Set();let invalid=false;
 for(const [k,desc] of Object.entries(labels)){
  const re=new RegExp(edge+'(?:'+desc+')\\s+(?:number |numero |מספר )?('+nPattern+')'+end,'gu');
  mark=mark.replace(re,(m,x)=>{const n=nv(x);if(n===null)return m;if(fields[k]!==undefined)invalid=true;fields[k]=n;labelsSeen.add(k);return ' @loc '});
  const rev=new RegExp(edge+'(first|second|third|fourth|fifth|primer|primero|segundo|tercer|tercero|cuarto|quinto)\\s+(?:'+desc+')'+end,'gu');mark=mark.replace(rev,(m,x)=>{if(fields[k]!==undefined)invalid=true;fields[k]=nv(x);labelsSeen.add(k);return ' @loc '});
 }
 const numbers=[];const coordRe=new RegExp(edge+'('+nPattern+'(?:\\s*[:.]\\s*'+nPattern+'){1,3})'+end,'gu');
 mark=mark.replace(coordRe,(m,cc)=>{const ns=cc.split(/\s*[:.]\s*/u).map(nv);if(ns.some(n=>n===null))return m;numbers.push(ns);return ' @coord '});
 if(numbers.length>1||numbers[0]?.length>3)invalid=true;
 const compact=mark.match(new RegExp('(@book|@intro|@title)\\s*,?\\s*('+nPattern+')'+end,'u'));if(compact&&nv(compact[2])!==null){let key=intro?'p':'c';if(fields[key]!==undefined)invalid=true;fields[key]=nv(compact[2]);mark=mark.replace(compact[0],compact[1]+' @loc ')}
 if(numbers[0]){const coords=numbers[0];if(intro)invalid=true;for(const [j,n] of coords.entries()){const k=['c','v','p'][j];if(fields[k]!==undefined&&fields[k]!==n)invalid=true;fields[k]=n}}
 const {c,v,p,page}=fields,loc=[c,v,p].some(x=>x!==undefined);
 if(invalid||Object.values(fields).some(x=>!positive(x))||/(?:\d|[@](?:coord|loc))\s*[-–—,]\s*(?:\d|[@](?:coord|loc))|[-−]\s*\d|(?:chapter|capitulo|פרק)\s*[-−]/u.test(mark)||/\d\s*[-–—]\s*\d/u.test(raw))return err('Select one positive address at a time, not a range, duplicate, or conflicting locator.');
 // Unknown titles are not search words around coordinates. Permit a normal command, or a question *after* a fully named source.
 if(loc||intro){
  const first=mark.search(/@(?:title|book|intro|loc|coord)/u),prefix=mark.slice(0,first);
  if(first>=0&&!isSafePrefix(prefix))return err();
  const ordered=mark.split(/@(?:title|book|intro|loc|coord)/u);
  for(const mid of ordered.slice(1,-1))if(!isSafePrefix(mid))return err();
  const tail=ordered.at(-1).trim().replace(/^[,;:\s]+/u,'');
  if(tail&&(new RegExp('^'+needles+'\\s+','u').test(tail)&&!/^(?:in (?:my|our|everyday|daily) life|en (?:mi|la) vida)/u.test(tail)||/^\d|^[-–—]\s*(?:\d|$)|^(?:and|or|y|o|או|וגם)\s+(?:\d|(?:chapter|capitulo|פרק))\b/u.test(tail)))return err();
 }
 if(!loc&&!namedBook&&!intro&&(chunks.test(s)||backward.test(s)||page!==undefined||follow.test(s))&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!loc&&!(page!==undefined)&&(/\d/u.test(mark)&&/[@](?:title|book|intro)/u.test(mark)&&!/[?!]/u.test(mark)))return err();
 if(!loc&&!namedBook&&!intro&&!explicit){
  if(/\d|(?:^| )(?:chapter|verse|paragraph|capitulo|versiculo|parrafo) (?:zero|negative|first|one|minus|unknown|desconocido)(?: |$)/u.test(mark)&&/(?:chapter|capitulo|verse|versiculo|paragraph|parrafo|פרק|פסקה|פסוק|^\s*(?:read|study|open|lee|abre|מתוך|קרא|בספר))\b|(?:פרק|פסקה|פסוק|מתוך|קרא|בספר)/u.test(mark))return err();
  return broad();
 }
 if(!loc&&!intro&&page!==undefined&&!old)return err('Select one exact paragraph before navigating display fragments.');
 if(!loc&&!intro&&!namedBook&&explicit)return broad();
 const b=namedBook||old?.book;if(!b)return err(intro?introNeed:'Name the biblical book first. Bare chapter and verse numbers do not identify a book.');
 const same=old?.book===b&&(!namedBook||(!intro&&/same (?:passage|verse|chapter)|mismo (?:pasaje|versiculo|capitulo)|אותו (?:מקום|פסוק|פרק)/u.test(s)));
 const useIntro=intro||(!namedBook&&!c&&!v&&old?.introduction===true);
 if(useIntro&&(c!==undefined||v!==undefined))return err('A book introduction has paragraph numbers, not a biblical chapter and verse.');
 const ch=useIntro?null:c??((v!==undefined||p!==undefined)&&same?old?.chapter:null)??null;
 const vs=useIntro?null:v??(p!==undefined&&same&&old?.chapter===ch?old.verse:null)??null;
 if(!useIntro&&(v!==undefined&&!ch||p!==undefined&&(!ch||!vs)))return err('Name the book, chapter and verse for this commentary paragraph.');
 return {mode:'pinned',book:b,introduction:useIntro,chapter:ch,verse:vs,paragraph:p??null,page};
}
// These are bilingual SEARCH WORDS, not translations of the source or conclusions attributed to its author.
// Scoring requires actual Hebrew evidence in the returned fragment. A topic cannot promote a quotation,
// a question, a displaced preface or an editorial row into the author's ordinary voice.
const topics=[
 [['power','leader','leadership','authority','political authority','a king','monarchy','kingship','governance','poder','liderazgo','lider','rey','monarquia','gobierno','מנהיג','מנהיגות','מלוכה','מלך','שלטון'],['מלך','מלכות','מלוכה','מלכים','הנהגה'],[['Deuteronomy',17,14]]],
 [['delegate','delegating','share responsibility','sharing the load','do everything myself','too much on my own','overwhelmed','delegar','compartir responsabilidades','hago todo solo','sobrecargado','להאציל','הכל לבד','לבד בעבודה','עומס','לחלוק אחריות'],['שופטים','משא','הנהגה','אלפים','זקנים'],[['Exodus',18,13],['Numbers',11,16],['Numbers',11,1]]],
 [['justice','judgment','judges','judge','fairness','bribe','corruption','fair treatment','justicia','criterio justo','jueces','juez','soborno','corrupcion','צדק','משפט','שופטים','שוחד'],['צדק','משפט','שופטים','שוחד','שחד'],[['Deuteronomy',16,18],['Exodus',18,13]]],
 [['prayer','praying','pray','intercede','intercession','rezar','oracion','orar','interceder','תפילה','תפלה','להתפלל'],['תפל','תפיל','התפל','תפלה','בקשה'],[['Genesis',18,23],['Exodus',32,11],['Deuteronomy',3,23]]],
 [['forgive','forgiveness','reconcile','reconciliation','family conflict','family hurt','perdonar','perdon','reconciliacion','conflicto familiar','לסלוח','סליחה','פיוס','להתפייס'],['אחיו','נחומ','ניחומ','נחם','חרטה','אחים','אחוה'],[['Genesis',45,1],['Genesis',45,9],['Genesis',50,15]]],
 [['charity','giving','generosity','poor','poverty','donation','giving money','tzedakah','help a stranger','caridad','pobreza','pobres','generosidad','donar','donacion','צדקה','נדיבות','נתינה','אביון','עוני'],['צדקה','אביון','עניים','עני','נדיב','פתוח'],[['Deuteronomy',15,7],['Deuteronomy',15,1]]],
 [['hospitality','welcome guests','host guests','guests','hospitalidad','acoger','recibir invitados','הכנסת אורחים','אורחים'],['אורחים','אורח','ויקח','אברהם'],[['Genesis',18,2]]],
 [['creation','beginning of the world','creation of the world','creacion','origen del mundo','בריאה','בריאת העולם'],['בריאה','בריאת','ברא','נברא','בראשית'],[['Genesis',1,1],['Genesis',1,2]]],
 [['fear','afraid','anxious','fearful','miedo','temor','חרדה','פחד','יראה'],['יראה','פחד','ירא','בטחון','פחדו'],[]],
 [['freedom','choice','libertad','eleccion','בחירה','חירות'],['בחיר','יבחר','חירות','חרות'],[]],
 [['responsibility','accountability','responsabilidad','אחריות'],['חובה','הנהגה','משא','שופט'],[['Exodus',18,13],['Numbers',11,16]]],
 [['shofar','שופר'],['שופר'],[]], [['dream','dreams','sueno','suenos','חלום','חלומות'],['חלום','חלומות','פתרון'],[['Genesis',41,1],['Genesis',40,1]]],
 [['what are your questions','questions you ask','your questions','tus preguntas','que preguntas','השאלות שלך'],['שאלות'],[]]
].map(([a,p,loc])=>[a.map(norm),p,loc]);
const noise=new Set(norm('אני הוא היא את על מה איך אתה לי שלך שלי אנו יכול אפשר רציתי צריך הקטע הזה בפעם כאשר אשר ספר שולחן להגיד להגיד לי בתורה אברבנאל אברבנל אברהבנאל פרק פסוק פסקה שנה שאלה שאלות רוצה במה כאן תסביר עבודה בעבודה הכל החל מהדורה חיי שלי ההקשר הסבר בבקשה חושב חושבים עושה היום עצה שמעתי למעשה יוכל אשמח אדם לך יש לי לזה איך אפשר לעזור למשל').split(' '));
function scoped(sc,r){return (!sc.book||r.abarbanelBook===sc.book)&&(sc.mode!=='pinned'||r.introduction===!!sc.introduction)&&(!sc.chapter||r.chapter===sc.chapter)&&(!sc.verse||r.verse===sc.verse)&&(!sc.paragraph||r.paragraph===sc.paragraph)}
function rank(xs,q,fallback){
 const s=norm(q),keys=topics.filter(([a])=>a.some(x=>contains(s,x))),tokens=[...new Set(s.split(' ').filter(w=>/^[א-ת]{3,}$/u.test(w)&&!noise.has(w)&&!Object.values(bookPhrases).flat().includes(w)))],items=[];
 if(!keys.length&&!tokens.length&&!fallback)return [];
 for(const r of xs){
  // The printed conclusion about judges and officials (Deut 16:18:7) explicitly includes
  // a second interpretation. Offer that exact, separately witnessed fragment on justice questions
  // with the original mixed-speaker warning intact. Never promote neighboring quoted passages.
  const reviewedMixed=r.id==='abarbanel-dcbb93c5e6e04f3d2d29' && r.abarbanelSubrole==='attributed-or-mixed-commentary' && keys.some(([terms])=>terms.includes('justice'));
  if(r.abarbanelRole!=='teaching'&&!reviewedMixed)continue;
  const body=hewords(r.hebrew);let score=0,anchoredHit=false;
  for(const [,p,loc] of keys){const n=p.reduce((sum,k)=>sum+Number(body.includes(k)),0);if(n){const anchored=loc.some(([b,c,v])=>r.abarbanelBook===b&&r.chapter===c&&r.verse===v);anchoredHit||=anchored;score=Math.max(score,(anchored?90:0)+n*4)}}
  if(tokens.length){const words=body.split(/[^א-ת]+/u);const hits=tokens.filter(w=>words.includes(w)||words.some(x=>x.length>=4&&x.slice(1)===w&&/[ובמלכה]/u.test(x[0])));score+=hits.length*5}
  if(score||fallback)items.push({r,score,anchoredHit});
 }
 items.sort((a,b)=>b.score-a.score);
 // If an explicitly mapped topic locus really matches the Hebrew, omit weaker out-of-locus keyword coincidences rather than decorating the answer.
 const picked=items.some(i=>i.anchoredHit)?items.filter(i=>i.anchoredHit):items;
 const seen=new Set(),a=[];for(const {r} of picked){if(!seen.has(r.ref)){seen.add(r.ref);a.push(r);if(a.length===6)break}}return a;
}
const bounds=rs=>{let n=0;const out=[];for(const r of rs){if(out.length===6||n+r.hebrew.length>6500)break;n+=r.hebrew.length;out.push(r)}return out};
const detail=rs=>{const r=rs[0],offeredParts=freeze(rs.map(x=>x.excerptPart));return freeze({ref:r.ref,offeredParts,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:offeredParts[0]>1?offeredParts[0]-1:null,nextPart:offeredParts.at(-1)<r.excerptParts?offeredParts.at(-1)+1:null})};
function result(sc,rs=[],reason=null,extras={}){
 const gs=new Map();for(const r of rs){if(!gs.has(r.ref))gs.set(r.ref,[]);gs.get(r.ref).push(r)}
 const pages=freeze([...gs.values()].map(detail)),scope=freeze({...sc,owner:ID,pages,...extras});scopes.add(scope);
 const t=freeze({scope,available:!!rs.length,sources:freeze(rs),pages,reason:reason||sc.reason||null,omittedTargets:freeze([])});turns.add(t);return t;
}
const questionToken=/(?:\b(?:question|pregunta)\s+(?:number |numero |num |#)?([\p{L}\p{N}"'׳״]+)|(?:השאלה|שאלה)\s+([א-ת0-9"'׳״]+))/u;
const parseQuestion=q=>{const m=clean(q).match(questionToken);return m?nv((m[1]||m[2]).replace(/^ה(?=[א-ת]{1,3}["'׳״]?$)/u,'')):null};
const printQ=/(?:^|[\s.:;])(?:השאלה|והשאלה)\s+(?:ה)?([א-ת"'׳״]{1,6})(?=[\s'.:;׳״])/u;
function quotedRequest(s){return voices.find(([a])=>a.test(s))}
export function selectAbarbanelTurn(corpus,q,prior=null,parsha=null){
 if(!scopes.has(prior))prior=null;const typed=typeof q==='string'?q:'',s=norm(typed);
 const numberQ=parseQuestion(typed);let parsed=typed;if(numberQ!==null)parsed=clean(typed).replace(questionToken,' ').replace(/\b(?:in|en)\s*$/u,'');
 const sc=scopeFor(parsed,prior),v=real.get(corpus);
 if(!v||sc.mode==='unavailable')return result(sc,[],sc.reason||'The named local text could not be verified.');
 const {rows,byRef}=v,exact=sc.mode==='pinned'&&!!sc.paragraph&&(sc.introduction||!!sc.chapter&&!!sc.verse),priorPages=prior?.pages||[];
 const pinned=sc.mode==='pinned',fwd=chunks.test(s),back=backward.test(s),p=sc.page??null;
 const xp=exact?canonical(sc.book,sc.introduction,sc.chapter,sc.verse,sc.paragraph):null;
 const g=xp?byRef.get(xp):null;let eligible=g||(pinned?rows.filter(r=>scoped(sc,r)):rows);
 if(!eligible.length||xp&&!g)return result(err(),[]);
 if(fwd&&back)return result(err('Choose a single direction.'),[]);
 const voice=quotedRequest(clean(typed))||quotedRequest(s);
 if(voice){
  if(!pinned||(!sc.introduction&&(!sc.chapter||!sc.verse)))return result(err('Name the exact Abarbanel location to inspect an embedded quotation; this is not a different speaker’s own corpus.'),[]);
  const matches=eligible.filter(r=>r.abarbanelRole==='quoted'&&voice[1].test(hewords(r.hebrew)));
  if(!matches.length)return result(err('No excerpt explicitly naming that authority was found at this exact Abarbanel location.'),[]);
  eligible=matches;
 }
 if(numberQ!==null){
  if(!pinned||(!sc.introduction&&(!sc.chapter||!sc.verse)))return result(err('Give the precise book, chapter and verse: printed question numbers restart in each discussion.'),[]);
  const refs=new Set();for(const rr of eligible){const m=hewords(rr.hebrew).match(printQ);if(m&&nv(m[1])===numberQ)refs.add(rr.ref)}
  if(refs.size!==1)return result(err('The printed question could not be identified uniquely at this exact locus; no paragraph was guessed.'),[]);
  const ref=[...refs][0],rr=eligible.filter(r=>r.ref===ref);return result({...sc,paragraph:rr[0].paragraph},bounds(rr),'This is a question being posed, not the author’s settled answer.');
 }
 if(voice)return result(sc,bounds(eligible),'An embedded authority at this exact location, not a separate attributed corpus.');
 if(p!==null||fwd||back||exact){
  const target=g||(sc.repeat&&priorPages.length===1?byRef.get(priorPages[0].ref):null);if(!target)return result(sc,[],'Name one exact commentary paragraph or introduction paragraph before turning display pages.');
  const first=target[0],prev=priorPages.find(z=>z.ref===first.ref),coord={mode:'pinned',book:first.abarbanelBook,introduction:first.introduction,chapter:first.chapter,verse:first.verse,paragraph:first.paragraph};
  const fail=msg=>result(coord,[],msg,{pageError:msg,pages:prev?[prev]:[]});
  let rs;if(p!==null){if(!positive(p)||p>target.length)return fail('That display fragment does not exist in the selected paragraph.');rs=[target[p-1]]}
  else if(fwd||back){const at=back?prev?.previousPart:prev?.nextPart;if(!at)return fail('No '+(back?'previous':'next')+' display fragment here.');rs=back?bounds(target.slice(0,at).reverse()).reverse():bounds(target.slice(at-1))}
  else if(sc.repeat&&sc.pageError)return fail(sc.pageError);
  else if(sc.repeat&&prev)rs=target.filter(r=>prev.offeredParts.includes(r.excerptPart));else rs=bounds(target);
  return result(coord,rs,rs.every(r=>r.abarbanelRole==='teaching')?null:rs[0].sourceSpeaker);
 }
 if(sc.repeat&&priorPages.length){const rr=priorPages.flatMap(z=>(byRef.get(z.ref)||[]).filter(r=>scoped(sc,r)&&z.offeredParts.includes(r.excerptPart)));return result(sc,bounds(rr));}
 if(sc.introduction&&!exact)return result(sc,[], 'Name an exact introductory paragraph. Prefaces and edition material are not ordinary verse commentary.');
 const rr=rank(eligible,typed,pinned);return result(sc,bounds(rr),rr.length?null:'No relevant ordinary teaching located here. Continue the conversation warmly as reflection without inventing a source or substituting another writer.');
}
export function wrapAbarbanelTurn({grounding='',message,turn}){
 if(!turns.has(turn))return null;let base={};const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(json)try{base=JSON.parse(json)}catch{return null}
 const info={author:EDITION.authorLabel,work:fullTitle,edition:EDITION.version,language:'he',license:'Public Domain',available:turn.available,scope:turn.scope,pages:turn.pages,reason:turn.reason,source_rule:'Continue the existing warm ordinary Abarbanel conversation. This local Hebrew Warsaw 1862 edition is his commentary on the five books of Torah only, not his Prophets, independent writings, another edition or any published translation. Cite only supplied exact fragments. Never attribute a reported voice or biblical incipit, editorial framing, colophon, or a numbered objection to the commentator as his final view. The editor’s physical placement is not thematic evidence. Some Numbers paragraphs contain a Deuteronomy introduction. A micro-passage is not an entire chapter. Distinguish a present-day reflection from a quotation, a personal memory or a historical claim. Call any non-Hebrew rendering your own translation. If evidence is missing, give a helpful reflection without inventing a source. Use Hashem.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
