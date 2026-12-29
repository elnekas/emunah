// Complete named Vilna source for the ordinary chat only; independent reader remains untouched.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {EDITION,WORKS,COUNTS,NODES,TOPICS} from './nefesh-ordinary-contract.mjs';
export {EDITION,WORKS,COUNTS,NODES,TOPICS};
const ID='nefesh-hachaim',NAME='Nefesh HaChaim',TITLE='Nefesh HaChayim',freeze=Object.freeze;
export const isNefeshOrdinary=(mode,f)=>mode==='mefaresh'&&f?.id===ID&&f.name===NAME;
const titles={
 'sons-introduction':"An Introduction by the Author's Son",
 'gate-i':'Gate I','itzele-annotation':"Reb Itzele's Long Annotation",'gate-ii':'Gate II','gate-iii':'Gate III','chapters':'Chapters','gate-iv':'Gate IV'
},ancillary=k=>k==='sons-introduction'||k==='itzele-annotation',own=k=>Object.hasOwn(titles,k),positive=x=>Number.isSafeInteger(x)&&x>0;
const approved=new WeakMap(),expanded=new WeakMap(),scopes=new WeakSet(),turns=new WeakSet();
const text=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/gu,"'").replace(/[־]/gu,' ');
const norm=s=>text(s).replace(/['"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const heb=s=>String(s).replace(/[\u0591-\u05c7]/gu,'');
function canonical(k,c,p){return TITLE+', '+titles[k]+' '+(ancillary(k)?p:c+':'+p)}
function url(ref){return 'https://www.sefaria.org/'+ref.slice(0,ref.lastIndexOf(' ')).replaceAll(' ','_').replaceAll("'","%27")+'.'+ref.split(' ').at(-1).replaceAll(':','.')}
const notes={
 context:'Unreviewed authorial context. This is an exact edition quotation; do not assume its voice or its conclusion is the main author’s.',
 teaching:'Exposition in the named work. Separate embedded biblical or rabbinic sources and objections from the author’s own teaching.',
 quoted:'Quoted, reported, hypothetical, or mixed voices. Do not attribute the cited speaker or the position being examined to the commentator as his own conclusion.',
 editorial:'A printed note or editorial addition, not evidence of the main author’s own teaching.',
 preface:'The son’s introduction or named annotation is a distinct work/voice in this edition, not the main author’s first-person teaching.',
 structure:'Heading, structural material, an opening quotation or a question posed, not a settled teaching.',
 missing:'The edition marks missing material; the absent text is not reconstructed.'
};
const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
async function ingest(w,raw){
 const b=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(b.byteLength!==w.bytes||await digest(b)!==w.sha256)throw Error('Unverified Nefesh HaChayim source file');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),m=doc.metadata;
 if(doc.schemaVersion!==1||m?.personaId!==ID||m.work!==TITLE||m.workKey!=='nefesh-hachayim'||m.version!==EDITION.version||m.versionSource!==EDITION.versionSource||m.language!=='he'||m.license!=='Public Domain'||m.authorIds?.join(',')!==EDITION.authorId||m.exportSha256!==EDITION.exportSha256||m.schemaSha256!==EDITION.schemaSha256||m.textBasis!==EDITION.textBasis||m.currentNodeSetSha256!==EDITION.currentNodeSetSha256||m.nodeResponseSha256!==EDITION.nodeHashes[w.nodeKey]||doc.segments?.length!==w.parts)throw Error('Wrong named Nefesh HaChayim edition');
 const rows=doc.segments.map(r=>{
  const k=r.nodeKey,c=r.chapter,p=r.paragraph;
  if(!own(k)||r.book!==titles[k]||k!==w.nodeKey||r.workKey!=='nefesh-hachayim'||!positive(p)||(ancillary(k)?c!==null:!positive(c))||r.ref!==canonical(k,c,p)||r.url!==url(r.ref)||!Object.hasOwn(notes,r.role)||typeof r.subrole!=='string'||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!/^nefesh-[0-9a-f]{20}$/u.test(r.id)||!/^([0-9a-f]{64})$/u.test(r.sourceRawSha256))throw Error('Wrong locator '+r.ref);
  const ownVoice=r.role==='teaching'&&!ancillary(k), speaker=k==='sons-introduction'?"Introduction by the author's son, R. Yitzchak of Volozhin; not the main author’s voice.":k==='itzele-annotation'?"Reb Itzele's Long Annotation: separately attributed annotation, not the main author’s voice.":notes[r.role];
  const sourceSpeaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same exact paragraph. ':'')+speaker;
  const author=ownVoice?EDITION.authorLabel:ancillary(k)?(k==='sons-introduction'?"Author’s son (R. Yitzchak of Volozhin)":"Reb Itzele’s Long Annotation"):(r.role==='quoted'?TITLE+' (quoted or mixed voices)':TITLE+' (source/edition material; speaker unassigned)');
  return {id:r.id,personaIds:[ID],parshaIds:[],keywords:[],kind:'work',author,ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,sourceSpeaker,sourceSpeakerLocale:'en',sourceLanguage:'he',nefeshCorpus:true,nefeshTitle:'nefesh-hachayim',nefeshRole:r.role,nefeshSubrole:r.subrole,nefeshFlags:freeze([...(r.flags||[])]),nodeKey:k,chapter:c,paragraph:p,excerptPart:r.part,excerptParts:r.parts,sourceRawSha256:r.sourceRawSha256,nefeshAncillary:ancillary(k)};
 });
 const parsed=parseLedgerSources({version:1,entries:rows});if(parsed.length!==rows.length)throw Error('Incomplete Nefesh HaChayim corpus');
 return parsed.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)}));
}
export async function readNefeshCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Nefesh HaChayim local edition');
 const rows=freeze((await Promise.all(WORKS.map((w,i)=>ingest(w,raws[i])))).flat()),byRef=new Map(),counts={},ids=new Set();
 for(const r of rows){if(ids.has(r.id))throw Error('Duplicate source ID');ids.add(r.id);if(!byRef.has(r.ref)){byRef.set(r.ref,[]);counts[r.nodeKey]=(counts[r.nodeKey]||0)+1}byRef.get(r.ref).push(r)}
 if(rows.length!==COUNTS.parts||byRef.size!==COUNTS.refs||Object.entries(NODES).some(([k,n])=>(counts[k]||0)!==n))throw Error('Incomplete Nefesh HaChayim canonical scope');
 for(const [ref,items] of byRef){if(items.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==items.length||r.sourceRawSha256!==items[0].sourceRawSha256))throw Error('Incomplete exact source '+ref);freeze(items)}
 approved.set(rows,{rows,byRef});return rows;
}
let cached=null,inflight=null;
export function loadNefeshCorpus(){
 if(cached)return Promise.resolve(cached);
 if(!inflight){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),35000);inflight=(async()=>{try{
  const raws=[];let i=0;const worker=async()=>{while(i<WORKS.length){const j=i++,w=WORKS[j],r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Local edition unavailable');raws[j]=await r.arrayBuffer()}};
  await Promise.all(Array.from({length:Math.min(3,WORKS.length)},worker));cached=await readNefeshCorpus(raws);return cached;
 }catch{return []}finally{clearTimeout(tm);ctl.abort();inflight=null}})()}
 return inflight;
}
export function expandNefeshShelf(seed,corpus){
 if(!approved.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}if(bySeed.has(seed))return bySeed.get(seed);
 const ids=new Set(corpus.map(r=>r.id)),kept=seed.filter(r=>!r.nefeshCorpus&&r.personaIds?.includes(ID)&&[NAME,EDITION.authorLabel].includes(r.author)&&!ids.has(r.id));
 const out=kept.length?freeze([...kept,...corpus]):corpus;approved.set(out,approved.get(corpus));bySeed.set(seed,out);return out;
}
// Source labels are structural addresses, not verse numbers.
const left='(?<![\\p{L}\\p{N}])',right='(?![\\p{L}\\p{N}])';
const rex=(s,flags='gu')=>new RegExp(left+'(?:'+s+')'+right,flags);
const gateLead='(?:gate|puerta|portal|[במלכוה]?(?:שער))';
const nwords={first:1,one:1,second:2,two:2,third:3,three:3,fourth:4,four:4,fifth:5,five:5,six:6,seven:7,eight:8,nine:9,ten:10,primer:1,primero:1,primera:1,uno:1,segundo:2,segunda:2,dos:2,tercer:3,tercero:3,tercera:3,tres:3,cuarto:4,cuarta:4,cuatro:4,ראשון:1,ראשונה:1,הראשון:1,שני:2,השני:2,שלישי:3,השלישי:3,רביעי:4,הרביעי:4};
const hs=new Map();for(let n=1;n<=499;n++){let v=n,t='';for(const [l,k]of Object.entries({ת:400,ש:300,ר:200,ק:100,צ:90,פ:80,ע:70,ס:60,נ:50,מ:40,ל:30,כ:20,י:10,ט:9,ח:8,ז:7,ו:6,ה:5,ד:4,ג:3,ב:2,א:1})){if(v===15||v===16){t+=v===15?'טו':'טז';v=0}while(v>=k){t+=l;v-=k}}hs.set(t,n)}
const validHeb=/^[א-ת](?:[א-ת"'״׳]{0,5})$/u,hstop=new Set('את של מה מי איך פה פה בו לו לה הוא היא אני אם על זה זו כן כך לא רק עם כל שם'.split(' '));
const num=s=>{const w=s?.trim().toLowerCase();if(!w)return null;if(/^\d+$/u.test(w))return Number(w);if(Object.hasOwn(nwords,w))return nwords[w];if(/^(?:i|ii|iii|iv)$/u.test(w))return {i:1,ii:2,iii:3,iv:4}[w];if(validHeb.test(w)){let t=w.replace(/['"״׳]/gu,'');return hs.has(t)&&(!hstop.has(t)||t!==w)?hs.get(t):null}return null};
const nPat='(?:[0-9]+|'+Object.keys(nwords).join('|')+'|[א-ת][א-ת"\'״׳]{0,5})';
const follow=/(?:\b(?:continue|tell me more|go on|explain (?:this|that|it|further|in more detail)|elaborate|go into more detail|dime mas|explica(?:r)?(?:me|lo)? (?:un poco )?mas|profundizar|que significa (?:eso|esto)|continua|sigue|what does (?:it|that|this) mean|what do you mean|how (?:can|do|could|should) i apply (?:it|that|this))\b|^(?:עוד|למה|המשך|תמשיך|תסביר|הסבר|מה זה אומר|מה הכוונה|איך זה|איך .*?את זה)(?: |$)|(?:אפשר להרחיב|תוכל לפרט|אפשר לפרט|תפרט עוד|באותו הקטע))/u;
const reset=/\b(?:reset|in general|new topic|unpin|en general|reinicia|cambia de tema)\b|(?:שנה נושא|נושא חדש|באופן כללי|אפס בחירה)/u;
const next=/\b(?:next (?:page|excerpt|part|fragment)|siguiente (?:parte|pagina|extracto|fragmento)|(?:parte|pagina|extracto|fragmento) siguiente)\b|(?:הקטע הבא|החלק הבא|העמוד הבא)/u;
const prev=/\b(?:previous (?:page|excerpt|part|fragment)|anterior (?:parte|pagina|extracto|fragmento)|(?:parte|pagina|extracto|fragmento) anterior)\b|(?:הקטע הקודם|החלק הקודם|העמוד הקודם)/u;
const sourceTitle=rex('(?:nefesh|nefe[sc]h|nefes) ha ?(?:ch|h|j)ay?im|nefesh ha ?(?:ch|h|j)ai?m|nefesh hachayim|[במלכ]?(?:נפש החיים)');
const knownOther=/\b(?:rashi|rambam|maimonides|ramban|nachmanides|ramchal|sforno|alshich|alshekh|abarbanel|abravanel|malbim|netziv|mesillat yesharim|derekh hashem|tanya|ruach chaim|ruach hayim|ruach hachaim|zohar|sefer yetzirah|genesis|exodus|leviticus|numbers|deuteronomy|genesis|exodo|levitico|numeros|deuteronomio)\b|(?:רש["״]?י|רמב["״]?[םן]|רמח["״]?ל|מסילת ישרים|דרך השם|אלשיך|אברבנאל|מלבי["״]?ם|רוח חיים|ספר יצירה|בראשית|שמות|ויקרא|במדבר|דברים)/u;
const bad=(reason='That exact reference is not present in this named local edition. No other section, work or author was substituted.')=>({mode:'unavailable',reason});
const broad=()=>({mode:'broad'});
const otherComparisons=/\b(?:compare(?:d)? (?:it |this |that )?(?:with|to)|contrast (?:it |this |that )?with|compar(?:ar|a|ado|alo) (?:con|a)|segun (?:el )?(?:libro|obra))\b|(?:[ובל]?(?:השווה|השוה|השוואה|להשוות)\s*(?:עם|ל|אל|את)?|בהשוואה ל|לעומת)/u;
const commands=new Set(norm("please now read show me explain open look at study instead the book of could you can would i want to know see text source his says say what does is in from at on to its specifically exactly this that location which the accordingly in tell about beginning end section name source now verse por favor abre lee leamos leer ahora el la de del en segun explica explicame libro obra texto pasaje capitulo parrafo donde dice que este cambia a las los קרא לי בבקשה עכשיו פתח הסבר תסביר הראה ראה ספר בספר את של מתוך על לפי מה הוא אומר שם עיין למד נלמד עבר לפרק בפסקה באותו קטע מקור לפי פירוש").split(' '));
function scopeFor(q,prior){
 const raw=text(q),s=norm(q);let mark=raw.replace(sourceTitle,' @title ');
 const hasCoord=/\d\s*[:.]\s*\d|\b(?:chapter|paragraph|gate|puerta|capitulo|parrafo|portal|verse|versiculo)\s+|(?:שער|פרק|פסקה|פסוק)\s+/u.test(raw);
 if(otherComparisons.test(raw)||((hasCoord||/\b(?:read|study|show|explain|book|lee|explica|obra)\b|(?:קרא|מתוך|עיין|בספר)/u.test(raw))&&knownOther.test(raw)))return bad('The request names another work or commentator; no one-sided comparison was substituted.');
 if(/\b(?:edition|edicion|version|translation|traduccion)\b|(?:מהדור[הת]|דפוס|תרגום)/u.test(raw)){
  if(!/(?:vilna|vilnius|וילנא|ווילנא|וילנה)/u.test(raw)||!raw.includes('1874')||[...raw.matchAll(/\b(?:1[4-9]\d{2}|20\d{2})\b/gu)].some(m=>m[0]!=='1874'))return bad('Only the Hebrew Vilna 1874 edition is supplied.');
  mark=mark.replace(/(?:in |from |the |de |en |la |segun )*(?:(?:edition|edicion|version)\s+(?:de\s+)?(?:vilna|vilnius)[,\s]+1874|(?:vilna|vilnius)[,\s]+1874(?:\s+(?:edition|edicion|version))?|(?:מ?מהדורת|דפוס)\s+(?:וילנא|ווילנא|וילנה)\s+1874)/gu,' ');
 }
 if(/\b(?:verse|versiculo|verso)\s+(?:\d+|[a-z]+)|(?:פסוק)\s+[\p{L}\p{N}]/u.test(raw))return bad('This work is addressed by gate/chapter/paragraph, not biblical verse numbers.');
 const matches=new Set(), markNode=(p,k)=>{mark=mark.replace(p,()=>{matches.add(k);return ' @node '})};
 markNode(rex("an introduction by the author's son|introduction by (?:the )?author's son|son's introduction|introduccion del hijo del autor|introduccion de(?:l )? hijo|preface by his son|preface by (?:the )?author's son|(?:הקדמת בן המחבר|הקדמת בנו|הקדמה מאת בנו|הקדמת ר[בי] יצחק)"),'sons-introduction');
 markNode(rex("reb itzele's long annotation|(?:reb |rabbi )?itzele(?:'s)? (?:long )?(?:annotation|note)|anotacion(?: extensa)? de (?:rabbi |rabi )?itzele|הגהת ר[בי] יצחק|הגהה ארוכה"),'itzele-annotation');
 markNode(rex('introduction|preface|introduccion|prefacio|[במלכוה]?(?:הקדמה|פתיחה)'),'sons-introduction');
 markNode(rex('chapters|capitulos|(?<![א-ת])הפרקים(?![א-ת])|(?:פרקים בין השערים|פרקי ביניים|פרקים)'),'chapters');
 for(const [a,k] of [['(?:iv|fourth|four|4|cuarto|cuarta|cuatro|ד["״׳\']?|רביעי|הרביעי)','gate-iv'],['(?:iii|third|three|3|tercer|tercero|tercera|tres|ג["״׳\']?|שלישי|השלישי)','gate-iii'],['(?:ii|second|two|2|segundo|segunda|dos|ב["״׳\']?|שני|השני)','gate-ii'],['(?:i|first|one|1|primer|primero|primera|uno|א["״׳\']?|ראשון|הראשון)','gate-i']])
  markNode(rex(gateLead+'\\s+'+a+'|'+a+'\\s+gate'),k);
 if(matches.size>1)return bad('Choose one exact section before comparing; no one-sided result was supplied.');
 const node=[...matches][0],old=prior?.mode==='pinned'?prior:null,fields={};let invalid=false;
 const put=(k,x)=>{const n=num(x);if(n===null)return false;if(Object.hasOwn(fields,k)&&fields[k]!==n)invalid=true;fields[k]=n;return true};
 for(const [k,lab] of Object.entries({c:'chapter|capitulo|[במלכוה]?(?:פרק)',p:'paragraph|parrafo|[במלכוה]?(?:פסקה|סעיף|אות)',page:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|extracto|fragmento|[במלכוה]?(?:קטע|עמוד|חלק)'}))
  mark=mark.replace(rex('(?:'+lab+')\\s+('+nPat+')'),(m,x)=>put(k,x)?' @loc ':m);
 const found=[];mark=mark.replace(rex('('+nPat+')\\s*[:.]\\s*('+nPat+')'),(m,a,b)=>{if(num(a)===null||num(b)===null)return m;found.push([a,b]);return ' @loc '});
 if(found.length>1)invalid=true;
 if(found.length){if(ancillary(node||old?.node))invalid=true;put('c',found[0][0]);put('p',found[0][1])}
 mark=mark.replace(new RegExp('@node\\s*,?\\s*('+nPat+')'+right,'u'),(m,x)=>{if(num(x)===null)return m;put(ancillary(node)?'p':'c',x);return '@node @loc '});
 if(invalid||Object.values(fields).some(n=>!positive(n))||/\d\s*[-–—,]\s*\d|[-−]\s*\d|@loc\s*[:.]\s*[\dא-ת]|(?:chapter|capitulo|פרק|paragraph|parrafo|פסקה)\s+(?:minus|negative|menos|מינוס)/u.test(raw)||/\d\s*[:.]\s*\d\s*[:.]\s*\d/u.test(raw))return bad('Choose one positive chapter and paragraph at a time.');
 const {c,p,page}=fields,loc=c!==undefined||p!==undefined,repeat=follow.test(s)||next.test(s)||prev.test(s)||page!==undefined;
 if(!node&&!loc&&repeat&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!node&&!loc&&!hasCoord&&!/\d/u.test(mark))return broad();
 if(!node&&!loc&&hasCoord)return bad('Name a gate and exact chapter or paragraph.');
 const key=node||old?.node;if(!key)return bad('Name the gate, Chapters, or separately titled introductory/annotator section first; bare numbers are ambiguous.');
 if(ancillary(key)&&c!==undefined)return bad('That named introductory/annotation section has paragraph numbers, not chapters.');
 if(loc||node){
  const chunks=mark.split(/@(?:title|node|loc)/u);
  const safe=w=>norm(w).split(' ').every(x=>!x||commands.has(x));
  if(chunks.slice(0,-1).some(x=>!safe(x)))return bad();
  const tail=chunks.at(-1).trim();
  if(/^[,;:\s]*(?:(?:from|of|in|by|segun|del|de|en|של|לפי|מתוך)\s+(?!(?:my life|our lives|mi vida|la vida|החיים שלי))|(?:and|or|y|o|או|וגם)\s+(?:\d+|chapter|capitulo)|\d|[:.]\s*\d)/u.test(tail))return bad();
 }
 const ch=ancillary(key)?null:c??(!node&&p!==undefined?old?.chapter:null)??null;
 if(!ancillary(key)&&p!==undefined&&!ch)return bad('Name the exact chapter before choosing a paragraph.');
 return {mode:'pinned',node:key,chapter:ch,paragraph:p??null,page};
}
function selectTopics(rows,q){const s=norm(q),choices=TOPICS.filter(t=>t.phrases.some(k=>(' '+s+' ').includes(' '+norm(k)+' '))),ids=new Set(choices.flatMap(t=>t.refs));return rows.filter(r=>ids.has(r.ref)&&r.nefeshRole==='teaching'&&r.nefeshSubrole==='commentary-context'&&!r.nefeshAncillary)}
const bounds=rs=>{const a=[];let n=0;for(const r of rs){if(a.length>=6||n+r.hebrew.length>6500)break;a.push(r);n+=r.hebrew.length}return a};
const detail=rs=>{const r=rs[0],offeredParts=freeze(rs.map(x=>x.excerptPart));return freeze({ref:r.ref,offeredParts,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:offeredParts[0]>1?offeredParts[0]-1:null,nextPart:offeredParts.at(-1)<r.excerptParts?offeredParts.at(-1)+1:null})};
function result(sc,rs=[],reason=null,extra={}){const grouped=new Map();for(const r of rs){if(!grouped.has(r.ref))grouped.set(r.ref,[]);grouped.get(r.ref).push(r)}const pages=freeze([...grouped.values()].map(detail)),scope=freeze({...sc,owner:ID,pages,...extra});scopes.add(scope);const t=freeze({scope,available:!!rs.length,sources:freeze(rs),pages,reason:reason||sc.reason||null,omittedTargets:freeze([])});turns.add(t);return t}
function eligible(sc,r){return (!sc.node||r.nodeKey===sc.node)&&(!sc.chapter||r.chapter===sc.chapter)&&(!sc.paragraph||r.paragraph===sc.paragraph)}
export function selectNefeshTurn(corpus,q,prior=null,_parsha=null){
 if(!scopes.has(prior))prior=null;const sc=scopeFor(typeof q==='string'?q:'',prior),v=approved.get(corpus);
 if(!v||sc.mode==='unavailable')return result(sc,[],sc.reason||'The named local edition could not be verified.');
 const {rows,byRef}=v,s=norm(q),fwd=next.test(s),back=prev.test(s),pin=sc.mode==='pinned',exact=pin&&sc.paragraph&&(ancillary(sc.node)||sc.chapter),ref=exact?canonical(sc.node,sc.chapter,sc.paragraph):null;
 if(ref||sc.page!==undefined||fwd||back){
  if(fwd&&back)return result(bad('Choose one direction.'));
  const target=ref?byRef.get(ref):sc.repeat&&prior?.pages.length===1?byRef.get(prior.pages[0].ref):null;
  if(!target?.length)return result(bad('Name one existing exact paragraph before turning display pages.'));
  const first=target[0],old=prior?.pages.find(p=>p.ref===first.ref),coords={mode:'pinned',node:first.nodeKey,chapter:first.chapter,paragraph:first.paragraph};
  const fail=m=>result(coords,[],m,{pageError:m,pages:old?[old]:[]});
  let rs;
  if(sc.page!==undefined){if(!positive(sc.page)||sc.page>target.length)return fail('This display fragment does not exist.');rs=[target[sc.page-1]]}
  else if(fwd||back){const n=fwd?old?.nextPart:old?.previousPart;if(!n)return fail('No further display fragment in this paragraph.');rs=fwd?bounds(target.slice(n-1)):bounds(target.slice(0,n).reverse()).reverse()}
  else if(sc.repeat&&sc.pageError)return fail(sc.pageError);else if(sc.repeat&&old)rs=target.filter(r=>old.offeredParts.includes(r.excerptPart));else rs=bounds(target);
  return result(coords,rs,first.nefeshRole==='teaching'?null:first.sourceSpeaker);
 }
 const pool=pin?rows.filter(r=>eligible(sc,r)):rows;
 if(pin&&!pool.length)return result(bad(),[]);
 if(sc.repeat&&prior?.pages.length)return result(sc,bounds(prior.pages.flatMap(p=>(byRef.get(p.ref)||[]).filter(r=>eligible(sc,r)&&p.offeredParts.includes(r.excerptPart)))));
 if(pin&&ancillary(sc.node))return result(sc,[],'Name an exact paragraph in the separately attributed introduction or note to inspect its text.');
 let hits=selectTopics(pool,q);
 if(!hits.length&&pin){const seen=new Set();hits=pool.filter(r=>r.nefeshRole==='teaching'&&r.nefeshSubrole==='commentary-context'&&!r.nefeshAncillary&&!seen.has(r.ref)&&(seen.add(r.ref),true))}
 return result(sc,bounds(hits),hits.length?null:'Continue warmly as reflection without inventing a source or claiming it is his quoted teaching.');
}
export function wrapNefeshTurn({grounding='',message,turn}){
 if(!turns.has(turn))return null;let base={};const j=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(j)try{base=JSON.parse(j)}catch{return null}
 const info={author:EDITION.authorLabel,work:TITLE,edition:EDITION.version,language:'he',license:'Public Domain',scope:turn.scope,pages:turn.pages,available:turn.available,reason:turn.reason,source_rule:"Keep the ordinary conversation warm and direct. This local Hebrew Vilna 1874 edition includes the main work plus clearly separately authored son's introduction and Reb Itzele's annotations; never attribute their words, printed interpolations, quotations, questions or objections as the main author's own teaching. Distinguish a paraphrase from the original Hebrew, and a reflection or practical application from a quoted historical fact. Chapter/paragraph coordinates are NOT biblical verse numbers. Cite only the supplied opaque local fragments; if none, respond helpfully without inventing a citation, quote, or claimed historical personal memory. Use Hashem."};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
