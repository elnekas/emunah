// Local sources for ordinary conversation. Deliberate reader buttons, receipts and files are separate.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {ID,AUTHOR,OWNER,WORKS} from './tzadok-ordinary-contract.mjs';
export {WORKS};
export const isTzadokOrdinary=(mode,figure)=>mode==='mefaresh'&&figure?.id===ID&&figure.name===AUTHOR;
const freeze=Object.freeze, valid=new WeakMap(),cachedShelves=new WeakMap(), scopes=new WeakSet(), turns=new WeakSet();
const num=n=>Number.isSafeInteger(n)&&n>0;
const digest=async a=>[...new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',a))].map(n=>n.toString(16).padStart(2,'0')).join('');
async function checked(value,len,sha){
 const a=new Uint8Array(value instanceof Uint8Array?value:new Uint8Array(value));
 if(a.byteLength!==len||await digest(a)!==sha)throw Error('Wrong local Tzadok edition bytes');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(a));
}
const clean=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘']/gu,"'").replace(/[–—־-]/gu,' ');
const norm=s=>clean(s).replace(/['״׳"]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const re=new RegExp('(?:^|[^א-ת])(?:כמ[״"]ש|כמש[״"]כ|כדאיתא|כדאמר|כאמרם|וכתיב|שנאמר|שנא[׳\']|דכתיב|כמו ש(?:כתוב|אמרו)|כמפורש|אמרו|אמר רב|רז[״"]ל|חז[״"]ל|רש[״"]י|רמב[״"]ם|רמב[״"]ן|איתא|תניא|במדרש|בגמרא|בגמ[׳\']|בזוהר|האריז[״"]ל)','u');
const notes={
 teaching:'Hebrew exposition in the named work. It may include biblical language or earlier authorities; identify a direct quote only from its own exact wording.',
 quoted:'This part includes quoted, cited or reported teaching alongside the author’s exposition. Do not put an earlier speaker’s exact words in Rabbi Tzadok’s mouth.',
 structure:'Structural or closing words, not substantive teaching.',editorial:'Editorial or transmission note; not personal teaching by the author.', missing:'A textual omission is recorded in the source edition; do not infer or supply its content.'};
function splitText(t){
 const ws=[...t.matchAll(/\S+/gu)],res=[];
 for(let i=0;i<ws.length;){
  let j=i;while(j<ws.length&&ws[j].index+ws[j][0].length-ws[i].index<=1450)j++;
  if(j===i)throw Error('Oversized word');
  if(j<ws.length){for(let k=j;k>i+10;k--){if(ws[k-1].index+ws[k-1][0].length-ws[i].index<880)break;if(/[.!?׃:]$/u.test(ws[k-1][0])){j=k;break}}}
  const off=ws[i].index,end=ws[j-1].index+ws[j-1][0].length;res.push({t:t.slice(off,end),off,end});i=j;
 }return res;
}
function roleFor(row,chunk){
 if(row.ref==='Resisei Layla 58:7')return 'structure';
 if(row.role&&['structure','missing','editorial'].includes(row.role))return row.role;
 if(['colophon','heading','structural-heading'].includes(row.subrole))return 'structure';
 if(['editor-note','editorial','transmission','editorial-note'].includes(row.subrole))return 'editorial';
 if(row.subrole==='missing')return 'missing';
 return re.test(chunk)||row.role==='quoted'?'quoted':'teaching';
}
async function readWork(k,src,meta){
 const w=WORKS[k], [raw,e]=await Promise.all([checked(src,w.sourceBytes,w.sourceSHA),checked(meta,w.metaBytes,w.metaSHA)]);
 if(e.work!==w.title||e.personaId!==ID||e.authorId!==OWNER||e.language!=='he'||e.license!=='Public Domain'||e.editionTitle!==w.version||e.editionSource!==w.versionSource||raw.length!==w.refCount)throw Error('Wrong named Tzadok edition');
 const out=[], addrs=new Set();let prev=[0,0];
 for(const x of raw){
  const c=x.chapter,p=x.paragraph,ref=w.title+' '+c+':'+p,url='https://www.sefaria.org/'+w.title.replaceAll(' ','_')+'.'+c+'.'+p;
  if(!num(c)||!num(p)||c>w.chapters||x.ref!==ref||x.url!==url||addrs.has(ref)||c<prev[0]||(c===prev[0]&&p<=prev[1])||k==='tzidkat'&&x.verse!==p)throw Error('Inconsistent Tzadok locator');
  addrs.add(ref);prev=[c,p];
  const t=x.he.replace(/<\/?(?:b|small|i)>/gu,'');if(!/[א-ת]/u.test(t)||/<[^>]*>/u.test(t))throw Error('Unexpected markup');
  const chunks=splitText(t);for(const [j,{t:hebrew,off,end}] of chunks.entries()){
   const role=roleFor(x,hebrew),speaker=(x.subrole==='mixed-editorial-introduction'?'This paragraph begins with an editorial manuscript note and continues into exposition. Do not attribute the editorial opening to Rabbi Tzadok or treat the entire passage as editor’s words.':notes[role])+(k==='tzidkat'?' This edition identifies the round-parenthetical source locators as the editor’s additions; square brackets come from the manuscript copy.':''), by=role==='teaching'?AUTHOR:role==='quoted'?w.title+' (author and cited sources)':w.title+' (edition material)';
   out.push({id:ID+'-'+k+'-'+c+'-'+p+'-p'+(j+1),kind:'work',personaIds:[ID],parshaIds:[],keywords:[],ref,canonicalRef:ref,url,hebrew,author:by,version:w.version,versionSource:w.versionSource,license:'Public Domain',licenseUrl:null,tzadokCorpus:true,tzadokTitle:k,tzadokRole:role,tzadokSubrole:x.subrole||null,chapter:c,paragraph:p,verse:k==='tzidkat'?p:null,excerptPart:j+1,excerptParts:chunks.length,offsetStart:off,offsetEnd:end,sourceSpeaker:speaker,sourceLanguage:'he',sourceSpeakerLocale:'en',attribution:by+'; '+w.version+' (Public Domain). '+speaker,evidenceRole:({teaching:'authored-work',quoted:'cited-voice',structure:'edition-structure',editorial:'edition-material',missing:'missing-source-text'})[role]});
  }
 }
 const rows=parseLedgerSources({version:1,entries:out});if(rows.length!==out.length)throw Error('Incomplete Tzadok rendering');return rows;
}
// Pairs are [source-he.json, edition.json], in WORKS order.
export async function readTzadokCorpus(pairs){
 if(!Array.isArray(pairs)||pairs.length!==2||pairs.some(p=>!Array.isArray(p)||p.length!==2))throw Error('Incomplete edition pairs');
 const all=(await Promise.all(Object.keys(WORKS).map((k,i)=>readWork(k,...pairs[i])))).flat();
 const result=freeze(all.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)})));
 const byRef=new Map();for(const r of result){if(!byRef.has(r.ref))byRef.set(r.ref,[]);byRef.get(r.ref).push(r)}
 if(byRef.size!==Object.values(WORKS).reduce((s,w)=>s+w.refCount,0)||new Set(result.map(r=>r.id)).size!==result.length)throw Error('Incomplete Tzadok shelf');
 valid.set(result,{byRef,rows:result});return result;
}
let cache=null,task=null;
export function loadTzadokCorpus(){
 if(cache)return Promise.resolve(cache);
 if(!task){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),18000);const fetchOne=async(w,file,bytes)=>{const r=await fetch(w.dir+file,{signal:ctl.signal,credentials:'omit',mode:'same-origin',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>bytes)throw Error('Unavailable local Tzadok text');return r.arrayBuffer()};
 task=Promise.all(Object.values(WORKS).map(w=>Promise.all([fetchOne(w,'source-he.json',w.sourceBytes),fetchOne(w,'edition.json',w.metaBytes)]))).then(readTzadokCorpus).then(r=>(cache=r)).catch(()=>[]).finally(()=>{clearTimeout(tm);task=null})}
 return task;
}
export function expandTzadokShelf(seed,corpus){
 if(!valid.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let m=cachedShelves.get(corpus);if(!m){m=new WeakMap();cachedShelves.set(corpus,m)}if(m.has(seed))return m.get(seed);
 const keep=seed.filter(x=>!x.tzadokCorpus&&x.personaIds?.includes(ID)&&x.author===AUTHOR&&!corpus.some(r=>r.id===x.id));
 const out=keep.length?freeze([...keep,...corpus]):corpus;valid.set(out,valid.get(corpus));m.set(seed,out);return out;
}
const rules=[
 // These cues point to openings that actually discuss the subject, not attributed translations.
 ['tzidkat',1,3,['begin','beginning','getting started','first step','start today','start serving','procrastinate','comenzar','primer paso','empezar','להתחיל','תחילת העבודה']],
 ['tzidkat',12,1,['repent','restart','start again','failed','regret','teshuva','teshuvah','arrepentimiento','fallé','fracase','empezar de nuevo','volver a empezar','תשובה','להתחיל מחדש','נכשלתי','לתקן']],
 ['tzidkat',38,1,['uncertain','i dont know','admit i dont know','certainty','unsure','incertidumbre','no se','no estoy seguro','איני יודע','לא יודע','ספק']],
 ['tzidkat',42,1,['mechanical prayer','prayer feels automatic','want to pray','rutina al rezar','ganas de rezar','תפילה בלי כוונה','רוצה להתפלל']],
 ['tzidkat',44,1,['desire','strong desire','avergonzado de mis deseos','deseos','תאווה','תשוקה']],
 ['tzidkat',47,1,['bad trait','character traits','temperament','turn a weakness','rasgo','rasgos','cualidades','מידות','תכונה','כוחות הנפש']],
 ['tzidkat',49,1,['recurring struggle','keep failing','temptation','lucha recurrente','tentacion','יצר','היצר','ניסיון חוזר']],
 ['tzidkat',144,1,['attention','focus','where my thoughts','atencion','concentracion','מחשבות','מחשבה']],
 ['tzidkat',154,1,['believe in myself','self worth','self confidence','creer en mi','confianza en mi mismo','autoestima','להאמין בעצמי','מאמין בעצמי','מאמינה בעצמי','חוסר ביטחון עצמי','ערך עצמי']],
 ['resisei',1,1,['lonely','loneliness','feel alone','companionship','alone','soledad','me siento solo','me siento sola','compania','בדידות','לבד','חברותא','בודד','בודדה','מרגיש לבד','מרגישה לבד','חברה בלימוד']],
 ['resisei',2,1,['intellect and will','mind and will','mind and heart','intelecto y voluntad','mente y corazon','השכל והרצון','שכל ורצון','מוח ולב']],
 ['resisei',3,1,['sleep','dreams','sleep problems','wake up','waking','sleeping','dormir','sueno','despertar','שינה','לישון','מתעורר']],
 ['resisei',4,1,['torah and prayer','tora y oracion','תורה ותפלה','תורה ותפילה']],
 ['resisei',5,1,['faith','emunah','fe','אמונה']],
 ['resisei',6,1,['joy after prayer','alegria despues de rezar','שמחה אחרי תפילה']],
 ['resisei',12,1,['pray','praying','prayer','oracion','rezar','תפילה','תפלה','להתפלל']],
 ['resisei',25,1,['ups and downs','spiritual setback','spiritual lows','altibajos','subidas y bajadas','עליות וירידות','ירידה רוחנית']],
 ['resisei',35,1,['shofar','שופר']], ['resisei',39,1,['world year soul','mundo ano alma','עולם שנה נפש']],
 ['resisei',56,1,['hanukkah','chanukah','januca','חנוכה']], ['resisei',58,1,['purim','פורים']]
];
const WORDS=x=>norm(x).split(' '), on=(s,k)=>(' '+s+' ').includes(' '+norm(k)+' '), RULES=rules.map(([w,c,p,a])=>[WORKS[w].title+' '+c+':'+p,a.map(norm)]);
const titles={resisei:/(?<![\p{L}\p{N}])(?:re[scz]i(?:s|ss)[ae]?i? (?:ha )?(?:layl[ah]?h?|lail[ah]?h?)|[במלכ]?רסיסי (?:ה)?לילה|resisei layla|resise layla)(?![\p{L}\p{N}])/gu,tzidkat:/(?<![\p{L}\p{N}])(?:(?:tzi?dka[ts]|tzidka[ts]|tsidka[ts]|zidka[ts]|tzidkas|zidkat|tsidkat|tidkat) (?:ha ?)?(?:tzad{1,2}i(?:ck|k|q)|tsad{1,2}i(?:ck|k)|zad{1,2}ik)|[במלכ]?צדקת הצדיק)(?![\p{L}\p{N}])/gu};
const outside=/\b(?:pri (?:t[sz]ad{1,2}ik|tzadik)|pri zaddik|per[iy] (?:tzadik|tzaddik)|takanat hashavin|takkanat hashavin|machshevot charutz|thoughts of the diligent|poked akarim|dere(?:kh|ch) hashem|mess?ill?at yesharim|mishneh torah|tanya|likkut?ei moharan|zohar|rashi|ramban|rambam|ramchal|sforno|shem mishmuel|mei hashiloach)\b|(?:פרי צדיק|תקנת השבין|מחשבות חרוץ|פוקד עקרים|דרך השם|דרך ה[׳']|מסילת ישרים|משנה תורה|רש[״"]?י|רמב[״"]?[ןם]|רמח[״"]?ל|שם משמואל|מי השילוח)/u;
const reset=/(?:\b(?:reset|unpin|start over|in general|generally|across (?:all|both|your)|all your (?:works|writings)|en general|en ambas obras|cambia de tema|quita la seleccion|reinicia)\b|באופן כללי|בכל כתביך|שנה נושא|שינוי נושא|אפס בחירה|הסר בחירה)/u;
const follow=/(?:\b(?:continue|go on|explain (?:it |this |that )?(?:a little |some )?(?:further|more)|explicarme (?:un poco )?mas|explicar(?:lo|me)? (?:un poco )?mas|more about that|tell me more|this (?:idea|teaching|text|passage|chapter)|what does (?:it|that|this) mean|why is that|how (?:do|can|would) i apply (?:it|this|that)|what about (?:that|this)|and (?:what|why|how)|continua|sigue|cuentame mas|dime mas|este (?:pasaje|capitulo|texto)|esta (?:idea|ensenanza)|que significa (?:eso|esto)|como (?:lo |la )?aplico|y (?:como|por que|que))\b|^(?:עוד|תמשיך|המשך|תסביר|הסבר|מה הכוונה|מה זה אומר|מה פירוש הדבר|ואיך|ולמה|איך .*?את זה|מה הקשר|איך זה|אז מה)(?: |$)|(?:בקטע הזה|בפרק הזה|באותו הקטע|הרעיון הזה)|^(?:why|explain it|explain that|explain this|what do you mean|what about it|por que|explicalo|explica eso|למה|מדוע)(?: |$))/u;
const afterPage=/(?:\b(?:next (?:page|part|excerpt|fragment)|(?:pagina|parte|extracto|fragmento) siguiente|siguiente (?:pagina|parte|extracto|fragmento))\b|(?:העמוד הבא|החלק הבא|הקטע הבא|לקטע הבא))/u;
const beforePage=/(?:\b(?:previous (?:page|part|excerpt|fragment)|(?:pagina|parte|extracto|fragmento) anterior|anterior (?:pagina|parte|extracto|fragmento))\b|(?:העמוד הקודם|החלק הקודם|הקטע הקודם|לקטע הקודם))/u;
const mapN={one:1,first:1,two:2,second:2,three:3,third:3,four:4,fourth:4,five:5,fifth:5,uno:1,primero:1,primer:1,dos:2,segundo:2,tres:3,tercero:3,cuatro:4,cuarto:4,cinco:5,quinto:5,ראשון:1,הראשון:1,שני:2,השני:2,שלישי:3,השלישי:3};
const hm=new Map();for(let i=1;i<=400;i++){const a=[['ת',400],['ש',300],['ר',200],['ק',100],['צ',90],['פ',80],['ע',70],['ס',60],['נ',50],['מ',40],['ל',30],['כ',20],['י',10],['ט',9],['ח',8],['ז',7],['ו',6],['ה',5],['ד',4],['ג',3],['ב',2],['א',1]];let n=i,h='';for(const [c,v] of a){if(n===15||n===16){h+=n===15?'טו':'טז';n=0}if(n>=v){n-=v;h+=c}}hm.set(h,i)}
const ambiguousHeb=new Set(['אני','לי','לך','מה','זה','של','כל','על','את','או','הם','היא','הוא','הן','הך','לא','מי','כן','הה','כך','בו','בי','לו','לה','בה','עם','כי','עד','בלי','אם','רק','גם']);
function nval(x,{coord=false}={}){if(!x)return null;if(/^\d+$/u.test(x))return Number(x);if(Object.hasOwn(mapN,x))return mapN[x];const h=x.replace(/[׳״"']/gu,'');if(!hm.has(h))return null;if(!coord&&ambiguousHeb.has(h)&&x===h)return null;return hm.get(h)}
const numPat="(?:[0-9]+|"+Object.keys(mapN).map(x=>x.replace(/[׳״'"]/g,'')).join('|')+"|[א-ת][א-ת׳״'\"\\x22]{0,6})";
const sep='(?<![\\p{L}\\p{N}])',end='(?![\\p{L}\\p{N}])';
const labels={chapter:'chapter|capitulo|opening chapter|seccion|section|siman|sign|פרק|פרק מספר|סימן|אות',paragraph:'paragraph|parrafo|paragrafo|פסקה|סעיף',verse:'verse|versiculo|verso|פסוק',part:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|extracto|fragmento|חלק|עמוד|קטע'};
function fields(s,kind){const pattern=labels[kind].split('|').map(x=>/^[א-ת]/u.test(x)?'[במלכוה]?'+x:x).join('|');const arr=[];const re=new RegExp(sep+'(?:'+pattern+')\\s+(?:number |numero |מספר )?('+numPat+')'+end,'gu');
 for(const m of s.matchAll(re)){const n=nval(m[1]);if(n!==null)arr.push(n)}
 const rev=new RegExp(sep+'(first|second|third|fourth|fifth|primer|primero|segundo|tercero|cuarto|quinto)\\s+(?:'+pattern+')'+end,'gu');for(const m of s.matchAll(rev))arr.push(nval(m[1]));return arr;
}
const why='That exact passage is not in the requested local work. No different work or address was substituted.';
const whyChoose='Please name Resisei Layla or Tzidkat HaTzadik; the same number can mean different things in them.';
const bad=reason=>({mode:'unavailable',title:null,chapter:null,paragraph:null,reason:reason||why});
const all=()=>({mode:'broad',title:null,chapter:null,paragraph:null,reason:null});
function scopeFor(q,prior){
 const raw=clean(q),s=norm(q);let mark=raw,known=[];
 for(const [k,rr] of Object.entries(titles)){const xs=[...raw.matchAll(rr)];if(xs.length){known.push(k);mark=mark.replace(rr,' __book__ ')}}
 if(known.length>1)return bad('These are distinct books. Select one work and its passage before comparing them.');
 const hit=known[0],old=prior?.mode==='pinned'?prior:null;
 // No silent transfer to another speaker/work. A request for an embedded quotation is not an edition of its source.
 if(outside.test(raw)||outside.test(s))return bad('That other work or speaker is outside these two local editions. No substitute was selected.');
 if(/(?:\d|[א-ת])\s*[-–—]\s*(?:\d|[א-ת])(?=[\s:.,?!]|$)/u.test(String(q))||/\d\s*,\s*\d/u.test(raw)||/(?:chapter|paragraph|verse|capitulo|parrafo|versiculo|פרק|פסוק|פסקה|אות|סימן)\s+(?:[-−]|minus |menos |מינוס )\s*\d/iu.test(String(q).normalize('NFD').replace(/\p{M}/gu,''))||/\d\s*[:.]\s*\d+\s*[:.]\s*\d/u.test(raw))return bad('Please choose one positive canonical chapter and segment, not a range or compound locator.');
 const f=Object.fromEntries(Object.keys(labels).map(k=>[k,fields(raw,k)]));
 if(Object.values(f).some(a=>a.length>1))return bad('Please choose one exact locator at a time.');
 let c=f.chapter[0]??null,p=f.paragraph[0]??f.verse[0]??null;const page=f.part[0]??null;
 if(f.paragraph.length&&f.verse.length)return bad();
 const pairPat=new RegExp(sep+'('+numPat+')\\s*[:.]\\s*('+numPat+')'+end,'gu');
 const coords=[...mark.matchAll(pairPat)].map(m=>[nval(m[1],{coord:true}),nval(m[2],{coord:true}),m]).filter(([a,b,h])=>a!==null&&b!==null&&(!h[0].includes('.')||/\d/.test(h[0])||h[0].includes('״')));
 if(coords.length>1)return bad();
 if(coords.length){const [a,b]=coords[0];if(c!==null&&c!==a||p!==null&&p!==b)return bad();c=a;p=b}
 const short=mark.match(new RegExp('__book__\\s*,?\\s*('+numPat+')'+end,'u'));
 if(short){const a=nval(short[1],{coord:coords.length>0});if(a!==null){if(c!==null&&c!==a)return bad();c=a}}
 if(c===null&&/(?:opening chapter|capitulo inicial|[במלכוה]?פרק הפתיחה)(?: |$)/u.test(s))c=1;
 const loc=c!==null||p!==null;
 const ms=mark.replace(/\s+/gu,' ').trim();
 if(hit){
  // A named edition may directly precede an address or a labeled coordinate. Words
  // interposed as another title cannot be discarded ("Resisei Layla, Alien 2").
  if(/__book__\s*,?\s+(?!.*(?:chapter|capitulo|section|seccion|siman|paragraph|parrafo|verse|versiculo|part|excerpt|fragment|פרק|פסקה|אות|סימן|פסוק|חלק|קטע|עמוד))[^?!:.;\d]{1,48}\s+\d+(?:\b|:)/u.test(ms) ||
    /__book__\s+(?:and|or|y|o|וגם|או)\s+(?!(?:chapter|capitulo|paragraph|parrafo|פרק|פסקה|סימן|אות)\b)[^?!;:.]+?\s+(?:chapter|capitulo|section|seccion|פרק|פסקה|סימן|אות|\d)/u.test(ms))return bad();
 }
 if(coords.length){const endIdx=coords[0][2].index+coords[0][2][0].length;const tail=mark.slice(endIdx).trim();
  if(/^(?:of|from|de|del|של|מתוך|בספר)\s+(?!__book__)/u.test(tail))return bad();
  if(/^(?:in|en)\s+(?!(?:your|my|our|daily|everyday|practical|this|the same|mi|tu|nuestra|la vida|este|__book__)(?: |$))/u.test(tail))return bad();
 }
 if(!hit&&loc&&/(?:^|[\s,;])(?:בספר|הספר|ספר)\s+(?!(?:הזה|הנוכחי|שלך)(?: |$)).+?\s+(?:פרק|פסקה|פסוק|סימן|אות)(?: |$)/u.test(raw))return bad();
 if(!hit&&!loc&&/(?:\b(?:read|study|lee|leer|estudia)\s+[^?!.,:;]+\s+\d+(?:\b|$)|(?:בספר|ספר)\s+[^?!.,:;]+\s+\d+)/u.test(raw))return bad();
 if(loc&&/(?:\b(?:and|or|y|o)\s+\d|(?:או|וגם)\s+\d)/u.test(raw))return bad();
 const sketch=mark.replaceAll('__book__',' BOOK ').replace(/\s+/gu,' ').trim();
 if(/(?:\b(?:chapter|capitulo|section|seccion|siman|paragraph|parrafo|verse|versiculo)|פרק|פסקה|פסוק|סימן|אות)\s+\p{L}{1,12}\s+(?:of|in|de|del|en|של|בספר|מתוך)\s+/u.test(sketch)&&!sketch.includes('BOOK'))return bad();
 if(loc){
  // Coordinate-only followups and simple commands are safe. Unknown titles before or
  // after the locator must not inherit a valid pin. Examine even when a *known* title also appears.
  if(/(?:chapter|capitulo|section|seccion|paragraph|parrafo|verse|versiculo|פרק|פסקה|פסוק|סימן|אות)\s+[\p{L}\p{N}״׳"' ]{1,12}\s+(?:of|from|de|del|של|מתוך|בספר)\s+(?!(?:(?:the |el |la )?BOOK|this (?:book|work)|the same (?:book|work)|este libro|el mismo libro|אותו ספר)(?:\b| |$))[^?!.,]+/u.test(sketch))return bad();
  if(/\b(?:in|from|read|study|de|del|en|lee|estudia)\s+(?!(?:BOOK\b|the (?:same|current|first|second|third|opening|next)|el (?:mismo|primer|segundo)|(?:book|chapter|section|paragraph|verse|part|capitulo|seccion|parrafo|versiculo|parte)\b|\d))[^,;:.?!]{1,42}\s+(?:chapter|capitulo|section|seccion|פרק|סימן|\d+(?=:))/u.test(sketch))return bad();
  if(!hit&&coords.length){const pre=mark.slice(0,coords[0][2].index).trim(),post=mark.slice(coords[0][2].index+coords[0][2][0].length).trim();
   if(pre&&!/^(?:(?:please|read|now|show|explain|me|instead|open|chapter|capitulo|section|seccion|ahora|lee|leeme|explica|muestrame|por|favor|explicame|estudia|עכשיו|כעת|קרא|הסבר|תסביר|בבקשה|לי|פרק|סימן|אות)\s*)+$/u.test(pre))return bad();
   if(/^(?:of|in|from|de|del|en|של|בספר|מתוך)\s+/u.test(post))return bad();
  }
  if(!hit&&!coords.length){const prefix=mark.match(/^(.*?)\b(?:chapter|capitulo|section|seccion|paragraph|parrafo|verse|versiculo)\b/u)?.[1]?.trim();if(prefix&&!/^(?:(?:please|read|now|in|show|explain|me|instead|open|the|first|second|third|ahora|lee|leeme|el|la|explica|muestrame|por|favor|explicame|primer|primero|segundo|tercero)\s*)+$/u.test(prefix))return bad()}
 }
 if(!hit&&!loc&&/^(?:now |ahora |עכשיו )?(?:from |in |de |en |מתוך |בספר )?(?:the same (?:book|work)|el mismo libro|אותו ספר)$/u.test(s)&&old)return {...old,repeat:true,page};
 if(!hit&&!loc&&(afterPage.test(s)||beforePage.test(s)||page!==null||follow.test(s))&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!hit&&!loc){if(!reset.test(s)&&/\b(?:chapter|capitulo|paragraph|parrafo|verse|versiculo|section|seccion)\s+(?:[0-9]|[a-z]+)\b/u.test(s)&&!follow.test(s))return bad();return all()}
 const title=hit||old?.title;if(!title)return bad(whyChoose);
 if(hit&&!loc&&/(?:\b(?:same (?:location|place|passage|section|chapter|reference|address)|mismo (?:lugar|pasaje|capitulo)|misma (?:ubicacion|localizacion|direccion|seccion|referencia))\b|(?:אותו מיקום|אותו מקום|אותו פרק|אותו סעיף|אותה כתובת|אותה הפסקה|אותו הקטע|באותו מקום|באותו פרק))/u.test(s)){
  if(!old?.chapter)return bad('Choose a previously pinned chapter and segment first.');
  c=old.chapter;p=old.paragraph;
 }
 if(title==='resisei'&&f.verse.length)return bad('Resisei Layla uses chapter and paragraph; a biblical verse was not substituted.');
 if(p!==null&&c===null){if(old?.title===title)c=old.chapter;if(c===null)return bad('Name the chapter for this paragraph first.')}
 if([c,p,page].some(n=>n!==null&&!num(n)))return bad();
 return {mode:'pinned',title,chapter:c,paragraph:p,reason:null,page};
}
const topical=s=>RULES.filter(([,ks])=>ks.some(k=>on(s,k))).map(([r])=>r);
const stop=new Set('אני מה איך האם אין לא אתה את לי אותי שלך שלי יכול אפשר רציתי צריך היה הוא היא שלנו של על עם זה לזה למה מדוע אפשרות הקטע פרק פסוק פסוקים פסקה אות אמר רוצה בבקשה רסיסי לילה צדקת הצדיק בכלליות הספר רואה בכלליות באופן כללי מבין אותי מבינה תופס רוצה שתגיד חושב חושבת חושבים מפה אישי תגיד הסבר תסביר תוכל לעשות וגם בגלל'.split(' '));
const contentRole=r=>['quoted','teaching'].includes(r.tzadokRole);
const bounds=rs=>{const z=[];let n=0;for(const r of rs){if(z.length>=6||n+r.hebrew.length>6500)break;z.push(r);n+=r.hebrew.length}return z};
const desc=rs=>{const r=rs[0],pl=rs.map(x=>x.excerptPart);return {ref:r.ref,offeredParts:pl,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:pl[0]>1?pl[0]-1:null,nextPart:pl.at(-1)<r.excerptParts?pl.at(-1)+1:null}};
function build(sc,rs=[],reason=null,extra={}){const map=new Map();for(const r of rs){if(!map.has(r.ref))map.set(r.ref,[]);map.get(r.ref).push(r)}
 const pages=freeze([...map.values()].map(rs=>freeze(desc(rs)))),scope=freeze({...sc,owner:ID,pages,...extra});scopes.add(scope);
 const turn=freeze({available:!!rs.length,sources:freeze(rs),scope,pages,reason,omittedTargets:freeze([])});turns.add(turn);return turn;
}
function check(sc,r){return (!sc.title||r.tzadokTitle===sc.title)&&(!sc.chapter||r.chapter===sc.chapter)&&(!sc.paragraph||r.paragraph===sc.paragraph)}
function rank(rows,q,withFallback){
 const s=norm(q),wanted=topical(s),phrases=WORDS(q).filter(v=>/^[א-ת]{3,}$/u.test(v)&&!stop.has(v)),counts=new Set(wanted);let array=[];
 for(const r of rows){if(!contentRole(r))continue;let score=0;if(counts.has(r.ref)&&r.excerptPart===1)score+=200-wanted.indexOf(r.ref);
 if(phrases.length){const body=' '+norm(r.hebrew)+' ';score+=6*[...new Set(phrases)].filter(w=>body.includes(' '+w+' ')).length}
 if(score||withFallback)array.push({r,score})}
 array.sort((a,b)=>b.score-a.score);
 // Give distinct references a voice, not six near-identical fragments of one long paragraph.
 const refs=new Set(),out=[];for(const {r} of array){if(refs.has(r.ref))continue;refs.add(r.ref);out.push(r)}return out;
}
export function selectTzadokTurn(corpus,q,prior=null,parsha=null){
 if(!scopes.has(prior))prior=null;const sc=scopeFor(q,prior),validated=valid.get(corpus);
 if(!validated||sc.mode==='unavailable')return build(sc,[],sc.reason||'The local named editions could not be verified.');
 const {rows,byRef}=validated,s=norm(q),pinned=sc.mode==='pinned',oldPages=prior?.pages??[];
 const fwd=afterPage.test(s),back=beforePage.test(s),part=sc.page??null;
 if(fwd&&back)return build(bad('Choose either the previous or the next part.'),[],'Choose one direction.');
 const exact=sc.title&&sc.chapter&&sc.paragraph?WORKS[sc.title].title+' '+sc.chapter+':'+sc.paragraph:null;
 if(exact&&!byRef.has(exact))return build(bad(why),[],why);
 if(!exact&&pinned&&!rows.some(r=>check(sc,r)))return build(bad(why),[],why);
 if((fwd||back||part!==null)&&!exact){
  if(!sc.repeat||oldPages.length!==1)return build(sc,[],'Name one exact passage before selecting a display part.');
 }
 const target=exact||((fwd||back||part!==null)&&oldPages.length===1?oldPages[0].ref:null);
 if(target){
  const group=byRef.get(target);if(!group)return build(bad(why),[],why);
  const prev=oldPages.find(x=>x.ref===target),r0=group[0],coord={mode:'pinned',title:r0.tzadokTitle,chapter:r0.chapter,paragraph:r0.paragraph},error=msg=>build(coord,[],msg,{pageError:msg,pages:prev?[prev]:[]});
  let rs;
  if(part!==null){if(!num(part)||part>group.length)return error('No such display part in this canonical source.');rs=[group[part-1]]}
  else if(fwd||back){const start=back?prev?.previousPart:prev?.nextPart;if(!start)return error('No '+(back?'previous':'next')+' display part in this canonical source.');rs=back?bounds(group.slice(0,start).reverse()).reverse():bounds(group.slice(start-1))}
  else if(sc.repeat&&sc.pageError)return error(sc.pageError);
  else if(sc.repeat&&prev)rs=group.filter(r=>prev.offeredParts.includes(r.excerptPart));
  else rs=bounds(group);
  return build(coord,rs,contentRole(r0)?null:r0.sourceSpeaker);
 }
 if(sc.repeat&&oldPages.length){const rs=oldPages.flatMap(p=>(byRef.get(p.ref)||[]).filter(r=>check(sc,r)&&p.offeredParts.includes(r.excerptPart)));if(rs.length)return build(sc,bounds(rs));}
 const eligible=pinned?rows.filter(r=>check(sc,r)):rows,ranked=rank(eligible,q,pinned);
 // Never pretend to retrieve an arbitrary source just because ranked query yielded no evidence.
 if(!ranked.length){
  if(pinned&&sc.chapter&&eligible.length&&eligible.every(r=>!contentRole(r)))return build(sc,bounds(eligible),eligible[0].sourceSpeaker);
  return build(sc,[],'No relevant passage located. Offer a warm practical response as reflection, without attributing an unsourced statement.');
 }
 // For ordinary practical questions keep a single work; an intentional title switch starts fresh.
 const first=ranked[0].tzadokTitle;return build(sc,bounds(ranked.filter(r=>r.tzadokTitle===first)));
}
export function wrapTzadokTurn({grounding='',message,turn}){
 let base={};const x=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(x)try{base=JSON.parse(x)}catch{return null}
 if(!turns.has(turn))return null;
 const info={author:AUTHOR,works:Object.values(WORKS).map(w=>({title:w.title,hebrewTitle:w.he,edition:w.version,license:'Public Domain'})),scope:turn.scope,pages:turn.pages,available:turn.available,reason:turn.reason,source_rule:'Stay in the existing warm ordinary Rabbi Tzadok conversation. Distinguish a present-day application from a direct quotation or historical autobiography. Only cite supplied exact Hebrew; mark your translation as your own. Keep Resisei Layla (chapter:paragraph) and Tzidkat HaTzadik (chapter:verse) separate; never fill missing print, replace a title, or silently move chapters. A local excerpt is not itself the whole chapter. In Tzidkat, the editor explicitly identifies the round-parenthetical source locators as his additions and square brackets as belonging to the manuscript copy. Within either work, distinguish earlier sages, biblical verses and quoted authorities from the author’s own teaching. Never attribute headings, colophons or editorial matter to the author. Do not invent testimony, diagnoses, personal memories, predictions or halachic rulings. When local context is empty, answer helpfully but do not claim a source. Use Hashem.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';
 return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
