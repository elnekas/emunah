// Complete named Korets 1810 source for the ordinary chat only; independent reader remains untouched.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {EDITION,WORKS,COUNTS,NODES,TOPICS} from './degel-machaneh-ephraim-ordinary-contract.mjs';
export {EDITION,WORKS,COUNTS,NODES,TOPICS};
const ID='degel-machaneh-ephraim',NAME='Degel Machaneh Ephraim',TITLE='Degel Machaneh Ephraim',freeze=Object.freeze;
export const isDegelMachanehEphraimOrdinary=(mode,f)=>mode==='mefaresh'&&f?.id===ID&&f.name===NAME;
const own=k=>Object.hasOwn(NODES,k),positive=x=>Number.isSafeInteger(x)&&x>0;
const approved=new WeakMap(),expanded=new WeakMap(),scopes=new WeakSet(),turns=new WeakSet();
const text=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/gu,"'").replace(/[־]/gu,' ');
const norm=s=>text(s).replace(/['"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const heb=s=>String(s).replace(/[\u0591-\u05c7]/gu,'');
function canonical(k,c,p){return NODES[k].stem+' '+(c===null?'':c+':')+p}
function url(ref){return 'https://www.sefaria.org/'+ref.slice(0,ref.lastIndexOf(' ')).replaceAll(' ','_').replaceAll("'","%27")+'.'+ref.split(' ').at(-1).replaceAll(':','.')}
const notes={
 teaching:'Positively reviewed authorial exposition in this named text. Separate biblical and rabbinic quotations or illustrative propositions from his own teaching.',
 context:'Unreviewed authorial context; the exact source is preserved but its voice and conclusions have not been independently attributed.',
 quoted:'Quoted, reported, mixed voices or text under discussion; not automatically the main author’s conclusions. Any teaching attributed to his grandfather, the Baal Shem Tov, remains that transmitted attribution, not the author’s own direct speech.',
 editorial:'Printed small type, note or editorial material, not established as the author’s own teaching.',
 preface:'Introduction or prefatory material with distinct or uncertain authorship; not the main author’s ordinary voice.',
 ancillary:'Ancillary printed work, attribution of its statements remains separate or unverified.',
 structure:'Heading, cited lemma, question or structure; not a settled teaching.',
 missing:'The source marks missing material; no reconstruction.'
};
const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
async function ingest(w,raw){
 const b=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(b.byteLength!==w.bytes||await digest(b)!==w.sha256)throw Error('Unverified Degel Machaneh Ephraim source file');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),m=doc.metadata;
 if(doc.schemaVersion!==1||m?.personaId!==ID||m.work!==TITLE||m.workKey!=='degel-machaneh-ephraim'||m.version!==EDITION.version||m.versionSource!==EDITION.versionSource||m.stableVersionSource!==EDITION.stableVersionSource||m.language!=='he'||m.license!=='Public Domain'||m.authorIds?.join(',')!==EDITION.authorId||m.exportSha256!==EDITION.exportSha256||m.schemaSha256!==EDITION.schemaSha256||m.textBasis!==EDITION.textBasis||doc.segments?.length!==w.parts)throw Error('Wrong named Degel Machaneh Ephraim edition');
 const rows=doc.segments.map(r=>{
  const k=r.nodeKey,p=r.paragraph,c=r.chapter,n=NODES[k];
  if(!own(k)||r.book!==n.book||r.node!==n.node||JSON.stringify(r.pathParts)!==JSON.stringify(n.pathParts)||!w.nodeKeys.includes(k)||r.workKey!=='degel-machaneh-ephraim'||!positive(p)||n.depth===1&&c!==null||n.depth===2&&!positive(c)||JSON.stringify(r.coordinates)!==JSON.stringify(c===null?[p]:[c,p])||!n.availableCoordinates.some(v=>JSON.stringify(v)===JSON.stringify(r.coordinates))||r.ref!==canonical(k,c,p)||r.url!==url(r.ref)||!Object.hasOwn(notes,r.role)||typeof r.subrole!=='string'||typeof r.sourceVoice!=='string'||r.role==='teaching'&&(r.sourceVoice!=='reviewed-authorial-interpretation'||r.subrole!=='commentary-context'||n.ancillary===true)||n.node==='Approbations'&&r.sourceVoice!=='approbation-contributor-'+c||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!/^degel-machaneh-ephraim-[0-9a-f]{20}$/u.test(r.id)||!/^([0-9a-f]{64})$/u.test(r.sourceRawSha256))throw Error('Wrong Degel Machaneh Ephraim locator '+r.ref);
  const ancillary=n.ancillary===true,ownVoice=r.role==='teaching'&&!ancillary, separate=n.node==='Approbations'?'Approbation by separate contributor '+c+'; printed signature at Approbations '+c+':3, not Rabbi Moshe Chaim Ephraim’s own speech.':ancillary?'Separately shown ancillary or editorial material; main-author attribution not established.':null;
  const sourceSpeaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same canonical paragraph. ':'')+(separate||notes[r.role])+(n.pathParts[0]==='Addenda on Torah'?' This separate Addenda on Torah location is not the main parsha text.':'')+(r.ref==='Degel Machaneh Ephraim, Yitro 10'?' The linked original includes two diagrams; this display retains verified text only. Do not reconstruct or infer missing visual content.':'')+(n.node==='Addenda'&&p>=67&&p<=80?' This Addenda group contains transmitted or reported material, including teachings identified with his grandfather or other contributors; individual attribution must follow the exact text, not a single speaker.':n.node==='Addenda'&&p>=81&&p<=98?' This Addenda group preserves reported dream or vision notebook material; do not turn it into ordinary authored instruction or authorize present-day predictions.':'')+(r.flags?.includes('variant-not-spliced')?' The pinned coherent bulk Hebrew differs by one letter from both the archived and current named witness; the exact supplied bulk form is preserved, not silently corrected.':'')+(r.flags?.includes('explicit-baal-shem-tov-name')||r.flags?.includes('grandfather-or-ancestral-marker')?' The text explicitly signals an ancestral or Baal Shem Tov attribution; distinguish the quoted source’s voice from the recording compiler.':'')+(r.subrole==='heard-or-reported-teaching'?' This is heard or reported material; the main author is not assumed to be its originating speaker.':'');
  const author=ownVoice?EDITION.authorLabel:ancillary?TITLE+' (separate source/edition material)':r.role==='quoted'?TITLE+' (quoted or mixed voices)':TITLE+' (source/edition material; speaker not assigned)';
  return {id:r.id,personaIds:[ID],parshaIds:n.parshaId?[n.parshaId]:[],keywords:[],kind:'work',author,ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,url:r.url,version:m.version,versionSource:m.versionSource.trim(),versionSourceRaw:m.versionSource,license:m.license,licenseUrl:null,sourceSpeaker,sourceSpeakerLocale:'en',sourceLanguage:'he',degelMachanehEphraimCorpus:true,degelMachanehEphraimTitle:'degel-machaneh-ephraim',degelMachanehEphraimRole:r.role,degelMachanehEphraimSubrole:r.subrole,degelMachanehEphraimVoice:r.sourceVoice,degelMachanehEphraimFlags:freeze([...(r.flags||[])]),nodeKey:k,nodePath:freeze(n.pathParts),chapter:c,paragraph:p,excerptPart:r.part,excerptParts:r.parts,sourceRawSha256:r.sourceRawSha256,degelMachanehEphraimAncillary:ancillary};
 });
 const parsed=parseLedgerSources({version:1,entries:rows});if(parsed.length!==rows.length)throw Error('Incomplete Degel Machaneh Ephraim corpus');
 return parsed.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)}));
}
export async function readDegelMachanehEphraimCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Degel Machaneh Ephraim local edition');
 const rows=freeze((await Promise.all(WORKS.map((w,i)=>ingest(w,raws[i])))).flat()),byRef=new Map(),counts={},chapterCounts={},ids=new Set();
 for(const r of rows){if(ids.has(r.id))throw Error('Duplicate source ID');ids.add(r.id);if(!byRef.has(r.ref)){byRef.set(r.ref,[]);counts[r.nodeKey]=(counts[r.nodeKey]||0)+1;if(r.chapter!==null){const key=r.nodeKey+':'+r.chapter;chapterCounts[key]=(chapterCounts[key]||0)+1}}byRef.get(r.ref).push(r)}
 if(rows.length!==COUNTS.parts||byRef.size!==COUNTS.refs||Object.entries(NODES).some(([k,n])=>(counts[k]||0)!==n.refs||n.depth===2&&Object.entries(n.chapterRefs).some(([c,num])=>(chapterCounts[k+':'+c]||0)!==num)))throw Error('Incomplete Degel Machaneh Ephraim canonical scope');
 for(const [ref,items] of byRef){if(items.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==items.length||r.sourceRawSha256!==items[0].sourceRawSha256))throw Error('Incomplete exact source '+ref);freeze(items)}
 approved.set(rows,{rows,byRef});return rows;
}
let cached=null,inflight=null;
export function loadDegelMachanehEphraimCorpus(){
 if(cached)return Promise.resolve(cached);
 if(!inflight){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),35000);inflight=(async()=>{try{
  const raws=[];let i=0;const worker=async()=>{while(i<WORKS.length){const j=i++,w=WORKS[j],r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Local edition unavailable');raws[j]=await r.arrayBuffer()}};
  await Promise.all(Array.from({length:Math.min(3,WORKS.length)},worker));cached=await readDegelMachanehEphraimCorpus(raws);return cached;
 }catch{return []}finally{clearTimeout(tm);ctl.abort();inflight=null}})()}
 return inflight;
}
export function expandDegelMachanehEphraimShelf(seed,corpus){
 if(!approved.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}if(bySeed.has(seed))return bySeed.get(seed);
 const ids=new Set(corpus.map(r=>r.id)),kept=seed.filter(r=>!r.degelMachanehEphraimCorpus&&r.personaIds?.includes(ID)&&[NAME,EDITION.authorLabel].includes(r.author)&&!ids.has(r.id));
 const out=kept.length?freeze([...kept,...corpus]):corpus;approved.set(out,approved.get(corpus));bySeed.set(seed,out);return out;
}
// Most addresses use named leaf + paragraph. Approbations alone have chapter/paragraph. Addenda leaf coordinates retain their parent hierarchy.
const aliasMap=new Map();
for(const [k,n] of Object.entries(NODES))for(const a of n.aliases){const phrase=norm(a);if(!phrase)continue;if(!aliasMap.has(phrase))aliasMap.set(phrase,new Set());aliasMap.get(phrase).add(k)}
const aliases=[...aliasMap].sort((a,b)=>b[0].length-a[0].length);
const ord={first:1,one:1,second:2,two:2,third:3,three:3,fourth:4,four:4,fifth:5,five:5,six:6,seven:7,eight:8,nine:9,ten:10,primer:1,primero:1,primera:1,uno:1,segundo:2,segunda:2,dos:2,tercer:3,tercero:3,tres:3,cuarto:4,cuatro:4,quinto:5,ראשון:1,הראשון:1,שני:2,השני:2,שלישי:3,השלישי:3,רביעי:4,הרביעי:4};
const hs=new Map();for(let n=1;n<=499;n++){let v=n,t='';for(const [l,k]of Object.entries({ת:400,ש:300,ר:200,ק:100,צ:90,פ:80,ע:70,ס:60,נ:50,מ:40,ל:30,כ:20,י:10,ט:9,ח:8,ז:7,ו:6,ה:5,ד:4,ג:3,ב:2,א:1})){if(v===15||v===16){t+=v===15?'טו':'טז';v=0}while(v>=k){t+=l;v-=k}}hs.set(t,n)}
const stop=new Set('את של מה מי איך פה בו לו לה הוא היא אני אם על זה זו כן כך לא רק עם כל שם'.split(' '));const num=x=>/^\d+$/u.test(x||'')?Number(x):Object.hasOwn(ord,x||'')?ord[x]:hs.has(x)&&!stop.has(x)?hs.get(x):null;
const nPat='(?:[0-9]+|'+Object.keys(ord).join('|')+'|[א-ת]{1,6})',edge='(?<![\\p{L}\\p{N}])',end='(?![\\p{L}\\p{N}])';
const rx=s=>new RegExp(edge+'(?:'+s+')'+end,'gu');
const follow=/(?:\b(?:continue|tell me more|go on|explain (?:this|that|it|further|in more detail)|elaborate|go into more detail|dime mas|explica(?:r)?(?:me|lo)? (?:un poco )?mas|profundizar|que significa (?:eso|esto)|continua|sigue|what does (?:it|that|this) mean|what do you mean|how (?:can|do|could|should) i apply (?:it|that|this))\b|^(?:עוד|למה|המשך|תמשיך|תסביר|הסבר|מה זה אומר|מה הכוונה|איך זה|איך .*?את זה)(?: |$)|(?:אפשר להרחיב|תוכל לפרט|אפשר לפרט|תפרט עוד|באותו הקטע))/u;
const reset=/\b(?:reset|in general|new topic|unpin|en general|reinicia|cambia de tema)\b|(?:שנה נושא|נושא חדש|באופן כללי|אפס בחירה)/u;
const next=/\b(?:next (?:page|excerpt|part|fragment)|siguiente (?:parte|pagina|extracto|fragmento)|(?:parte|pagina|extracto|fragmento) siguiente)\b|(?:הקטע הבא|החלק הבא|העמוד הבא)/u;
const prev=/\b(?:previous (?:page|excerpt|part|fragment)|anterior (?:parte|pagina|extracto|fragmento)|(?:parte|pagina|extracto|fragmento) anterior)\b|(?:הקטע הקודם|החלק הקודם|העמוד הקודם)/u;
const titleRE=rx('degel machaneh ephraim|degel machane ephraim|degel machane efraim|degel machane efrayim|degel mahane ephraim|degel majane efraim|דגל מחנה אפרים|בדגל מחנה אפרים|לדגל מחנה אפרים|מדגל מחנה אפרים');
const foreign=/\b(?:rashi on|rashi|ramban|nachmanides|rambam|maimonides|ramchal|sforno|alshich|alshekh|abarbanel|abravanel|malbim|netziv|mesillat yesharim|derekh hashem|tanya|nefesh hachayim|nefesh hachaim|kedushat levi|maor vashemesh|sfat emet|shem mishmuel|kli yakar|meor einayim|mei hashiloach|ohr hachaim|or hachaim|baal haturim|rabbi tzadok|tzadok|haamek davar|rabeinu bachya|bnei yissaschar|likutei halachot|zohar|sefer yetzirah)\b|(?:רש[״"]?י|רמב[״"]?[םן]|רמח[״"]?ל|מסילת ישרים|דרך השם|אלשיך|אברבנאל|מלבי[״"]?ם|נפש החיים|קדושת לוי|מאור ושמש|שפת אמת|שם משמואל|כלי יקר|מאור עינים|מאור עיניים|מי השילוח|אור החיים|בעל הטורים|צדוק הכהן|העמק דבר|רבינו בחיי|בני יששכר|ליקוטי הלכות|ספר יצירה)/u;
const comparison=/\b(?:compare(?:d)? (?:it |this |that |the passage )?(?:with|to)|contrast (?:it |this |that )?with|compar(?:ar|a|ado|alo) (?:con|a)|segun (?:el |la )?(?:libro|obra))\b|(?:[ובל]?(?:השווה|השוה|השוואה|להשוות)\s*(?:עם|ל|אל|את)?|בהשוואה ל|לעומת)/u;
const bad=(reason='That exact paragraph or named section is unavailable in this local edition. No other section or work was substituted.')=>({mode:'unavailable',reason});
const broad=()=>({mode:'broad'});
const allowed=new Set(norm("please now read show me explain open look at study instead the book of could you can would i want to know see text source his says say what does is in from at on to its specifically exactly this that location which the accordingly tell about beginning end section name portion parsha parashah parasha selection por favor abre lee leamos leer ahora el la de del en segun explica explicame libro obra texto pasaje donde dice que este cambia a las los parasha paraша parashá קרא לי בבקשה עכשיו פתח הסבר תסביר הראה ראה ספר בספר את של מתוך על לפי מה הוא אומר שם עיין למד נלמד עבר בפסקה באותו קטע מקור לפי פירוש פרשת פרשה בפרשת בפרשה").split(' '));
const validlead=s=>s.split(' ').every(x=>!x||x.startsWith('@')||allowed.has(x));
function findNodes(s){
 const padded=' '+s+' ', hits=[];
 for(const [a,keys]of aliases){let at=-1;while((at=padded.indexOf(' '+a+' ',at+1))>=0){const lo=at,hi=at+a.length;if(hits.some(x=>lo<x.hi&&hi>x.lo))continue;hits.push({a,keys,lo,hi});}}
 return hits.sort((a,b)=>a.lo-b.lo);
}
function scopeFor(q,prior){
 const raw=text(q),s=norm(q),explicit=titleRE.test(s);titleRE.lastIndex=0;
 const requested=explicit||/\b(?:read|study|show|lee|leer|leamos|abre|busca|muestra|paragraph|comment|parrafo|comentario|parsha|parasha|portion|chapter|capitulo)\b|(?:קרא|עיין|מתוך|פסקה|פרשת|פרשה|פרק)/u.test(s);
 if(comparison.test(raw)||((requested||/\d/u.test(raw))&&foreign.test(raw)))return bad('Name one local work and its passage; an unrelated source or one-sided comparison was not substituted.');
 let clean=raw;
 if(/\b(?:edition|edicion|version|translation|traduccion)\b|(?:מהדור[הת]|דפוס|תרגום)/u.test(raw)){
  if(!/(?:korets|koretz|koritz|korec|קוריץ|קארעץ|קאריץ)/u.test(raw)||!raw.includes('1810')||[...raw.matchAll(/\b(?:1[4-9]\d{2}|20\d{2})\b/gu)].some(m=>m[0]!=='1810'))return bad('Only the named Hebrew Korets 1810 edition is supplied.');
  clean=clean.replace(/(?:in |from |the |de |en |la |segun )*(?:(?:edition|edicion|version) (?:de )?(?:(?:degel machaneh ephraim|degel machane ephraim)[, ]+)?(?:korets|koretz|koritz|korec)\s*,?\s*1810|(?:korets|koretz|koritz|korec)\s*,?\s*1810(?: (?:edition|edicion|version))?|(?:ממהדורת|מהדורת|דפוס) (?:קוריץ|קארעץ|קאריץ) 1810)/gu,' ');
 }
 if(/\d\s*[-–—,]\s*\d|[-−]\s*\d|\b(?:verse|versiculo|verso|year|ano)\s+(?:\d+|[a-z]+)|(?:פסוק|שנת)\s+[\p{L}\p{N}]|\b(?:festival day|day|dia)\s+(?:\d+|one|two|three|four|five|six|seven|first|second|third|fourth|fifth|sixth|seventh|uno|dos|tres|cuatro|cinco|seis|siete|primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa])\b|(?:יום|ביום) (?:[1-9][0-9]*|[אבגדהוז][׳״'"]|ראשון|שני|שלישי|רביעי|חמישי|שישי|שביעי)/u.test(clean))return bad('These are named sections and paragraph coordinates, not biblical verses or years.');
 let fields={},invalid=false;
 const put=(k,x)=>{const n=num(x);if(n===null)return false;if(Object.hasOwn(fields,k)&&fields[k]!==n)invalid=true;fields[k]=n;return true};
 // Reserve a numeric chapter:paragraph pair before punctuation normalization.
 // It will be accepted only in the verified depth-two Approbations node.
 const pairPat=/(?<![\p{L}\p{N}])([0-9]+|[א-ת]{1,5}[׳״'"]?)[\s]*[:.]\s*([0-9]+|[א-ת]{1,5}[׳״'"]?)(?![\p{L}\p{N}])/gu;
 const pairs=[...clean.matchAll(pairPat)].filter(x=>num(norm(x[1]))!==null&&num(norm(x[2]))!==null&&(/^[0-9]+$/.test(x[1])&&/^[0-9]+$/.test(x[2])||x[0].includes(':')&&(requested||prior?.mode==='pinned')));
 if(pairs.length>1)return bad('Choose one chapter and one paragraph.');
 let pair=false;
 if(pairs.length){const m=pairs[0];put('chapter',norm(m[1]));put('paragraph',norm(m[2]));pair=true;clean=clean.slice(0,m.index)+' zzzexactcoordinatezzz '+clean.slice(m.index+m[0].length);}
 if(/\d\s*[:.]\s*\d/u.test(clean))return bad('Choose one valid chapter and paragraph coordinate.');
 let mark=norm(clean).replace(titleRE,' @title ');titleRE.lastIndex=0;mark=mark.replace(/zzzexactcoordinatezzz/gu,' @loc ');
 for(const [k,label] of Object.entries({chapter:'chapter|capitulo|(?:ה?פרק)',paragraph:'paragraph|comment|parrafo|comentario|(?:ה?פסקה|סעיף|אות)',page:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|extracto|fragmento|(?:ה?קטע|עמוד|חלק)'}))
  mark=mark.replace(rx('(?:'+label+') (?:number |numero |מספר )?('+nPat+')'),(m,x)=>put(k,x)?' @loc ':m);
 mark=mark.replace(/ +/gu,' ').trim();const hits=findNodes(mark);let node=null;
 const nodeOnly=hits.length===1&&mark===hits[0].a,nodeLocator=hits.some(h=>new RegExp('^\\s+('+nPat+')'+end,'u').test(mark.slice(h.hi))),hasExactRequest=requested||nodeOnly||nodeLocator||fields.paragraph!==undefined||fields.chapter!==undefined;
 const wantsAddenda=/\b(?:addenda on torah|addenda to torah|appendix to torah|appendix on torah|adiciones a la tora|apendice de la tora|addenda de la tora|suplemento de la tora)\b|(?:הוספות על התורה|לקוטים על התורה|ליקוטים על התורה|הוספות לתורה)/u.test(mark);
 if(hits.length&&hasExactRequest){
  if(hits.length>1)return bad('Choose one named section at a time; no one-sided result was supplied.');
  const hit=hits[0];if(hit.keys.size!==1)return bad('Specify the complete exact named section.');
  node=[...hit.keys][0];if(wantsAddenda&&NODES[node].pathParts[0]!=='Addenda on Torah')return bad('Name the exact Addenda on Torah leaf; no main-parsha source was substituted.');mark=mark.slice(0,hit.lo)+' @node '+mark.slice(hit.hi);mark=mark.replace(/ +/gu,' ').trim();
  mark=mark.replace(new RegExp('@node\\s+('+nPat+')'+end,'u'),(m,x)=>put(NODES[node].depth===2?'chapter':'paragraph',x)?'@node @loc ':m);
 }
 const p=fields.paragraph,c=fields.chapter,page=fields.page,loc=p!==undefined||c!==undefined;
 if(invalid||Object.values(fields).some(x=>!positive(x))||/(?:paragraph|parrafo|comment|comentario|chapter|capitulo|פסקה|פרק)\s+(?:minus|negative|menos|מינוס)/u.test(raw))return bad('Choose positive and valid coordinates or display fragment.');
 const repeat=follow.test(s)||next.test(s)||prev.test(s)||page!==undefined;
 if(!node&&!loc&&repeat&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!node&&!loc){
  if(wantsAddenda&&requested)return bad('Name the exact Addenda on Torah leaf and its paragraph.');
  if(page!==undefined||(requested&&/\d/u.test(mark))||/\b(?:paragraph|parrafo|chapter|capitulo|comment|comentario)\b|(?:פסקה|סעיף|פרק)/u.test(mark))return bad('Name the exact work section and locator.');
  return broad();
 }
 const key=node||(prior?.mode==='pinned'?prior.node:null);if(!key)return bad('Name the exact section first; identical numbers occur in many sections.');
 const depth=NODES[key].depth,chapter=depth===2?(c??(!node&&p!==undefined?prior?.chapter:null)??null):null;
 if(depth===1&&(pair||c!==undefined))return bad('This named section uses a single paragraph coordinate, not chapter:paragraph.');
 if(depth===2&&p!==undefined&&!chapter)return bad('Name the chapter and paragraph in this two-level section.');
 const pieces=mark.split(/@(?:title|node|loc)/u);if(pieces.slice(0,-1).some(x=>!validlead(x.trim())))return bad();
 const tail=pieces.at(-1).trim();
 if(/^(?:\d|(?:of|from|in|by|segun|del|de|en|של|לפי|מתוך)\s+(?!(?:my life|our lives|mi vida|la vida|החיים שלי))|(?:and|or|y|o|או|וגם)\s+(?!explain|how|what|explica|como|איך))/u.test(tail))return bad();
 return {mode:'pinned',node:key,chapter,paragraph:p??null,page};
}
function topicRows(rows,q){const s=norm(q),topics=TOPICS.filter(t=>t.phrases.some(p=>(' '+s+' ').includes(' '+norm(p)+' '))),set=new Set(topics.flatMap(x=>x.refs));return rows.filter(r=>set.has(r.ref)&&r.degelMachanehEphraimRole==='teaching'&&r.degelMachanehEphraimSubrole==='commentary-context'&&!r.degelMachanehEphraimAncillary)}
const bounds=rs=>{const out=[];let n=0;for(const r of rs){if(out.length>=6||n+r.hebrew.length>6500)break;out.push(r);n+=r.hebrew.length}return out};
const detail=rs=>{const r=rs[0],parts=freeze(rs.map(x=>x.excerptPart));return freeze({ref:r.ref,offeredParts:parts,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:parts[0]>1?parts[0]-1:null,nextPart:parts.at(-1)<r.excerptParts?parts.at(-1)+1:null})};
function result(sc,rs=[],reason=null,extra={}){const groups=new Map();for(const r of rs){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}const pages=freeze([...groups.values()].map(detail)),scope=freeze({...sc,owner:ID,pages,...extra});scopes.add(scope);const out=freeze({scope,available:!!rs.length,sources:freeze(rs),pages,reason:reason||sc.reason||null,omittedTargets:freeze([])});turns.add(out);return out}
const eligible=(sc,r)=>(!sc.node||sc.node===r.nodeKey)&&(!sc.chapter||sc.chapter===r.chapter)&&(!sc.paragraph||sc.paragraph===r.paragraph);
export function selectDegelMachanehEphraimTurn(corpus,q,prior=null,_parsha=null){
 if(!scopes.has(prior))prior=null;const typed=typeof q==='string'?q:'',sc=scopeFor(typed,prior),v=approved.get(corpus);if(!v||sc.mode==='unavailable')return result(sc,[],sc.reason||'The named local edition could not be independently verified.');
 const {rows,byRef}=v,s=norm(typed),fwd=next.test(s),back=prev.test(s),pin=sc.mode==='pinned',exact=pin&&sc.paragraph,ref=exact?canonical(sc.node,sc.chapter??null,sc.paragraph):null;
 if(ref||sc.page!==undefined||fwd||back){
  if(fwd&&back)return result(bad('Choose one direction.'));
  const target=ref?byRef.get(ref):sc.repeat&&prior?.pages.length===1?byRef.get(prior.pages[0].ref):null;
  if(!target?.length)return result(bad('Choose one existing exact section and paragraph before turning display pages.'));
  const head=target[0],old=prior?.pages.find(p=>p.ref===head.ref),coord={mode:'pinned',node:head.nodeKey,chapter:head.chapter,paragraph:head.paragraph};
  const fail=m=>result(coord,[],m,{pageError:m,pages:old?[old]:[]});let rs;
  if(sc.page!==undefined){if(!positive(sc.page)||sc.page>target.length)return fail('This display fragment does not exist.');rs=[target[sc.page-1]]}
  else if(fwd||back){const n=fwd?old?.nextPart:old?.previousPart;if(!n)return fail('No more display fragments in this exact paragraph.');rs=fwd?bounds(target.slice(n-1)):bounds(target.slice(0,n).reverse()).reverse()}
  else if(sc.repeat&&sc.pageError)return fail(sc.pageError);else if(sc.repeat&&old)rs=target.filter(r=>old.offeredParts.includes(r.excerptPart));else rs=bounds(target);
  return result(coord,rs,head.degelMachanehEphraimRole==='teaching'?null:head.sourceSpeaker);
 }
 const pool=pin?rows.filter(r=>eligible(sc,r)):rows;if(pin&&!pool.length)return result(bad());
 if(sc.repeat&&prior?.pages.length)return result(sc,bounds(prior.pages.flatMap(p=>(byRef.get(p.ref)||[]).filter(r=>eligible(sc,r)&&p.offeredParts.includes(r.excerptPart)))));
 let hits=topicRows(pool,typed);
 if(!hits.length&&pin){const seen=new Set();hits=pool.filter(r=>r.degelMachanehEphraimRole==='teaching'&&r.degelMachanehEphraimSubrole==='commentary-context'&&!r.degelMachanehEphraimAncillary&&!seen.has(r.ref)&&(seen.add(r.ref),true));}
 return result(sc,bounds(hits),hits.length?null:'Continue warmly as reflection. Do not invent source text or attribute an unverified teaching.');
}
export function wrapDegelMachanehEphraimTurn({grounding='',message,turn}){
 if(!turns.has(turn))return null;let base={};const m=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(m)try{base=JSON.parse(m)}catch{return null}
 const info={author:EDITION.authorLabel,work:TITLE,edition:EDITION.version,language:'he',license:'Public Domain',scope:turn.scope,pages:turn.pages,available:turn.available,reason:turn.reason,source_rule:'Continue the existing warm ordinary conversation. This exact named Korets Hebrew edition contains separately authored approbations, prefatory and ancillary materials. Never credit those sources, reported objections, teachings transmitted in the name of his grandfather the Baal Shem Tov, embedded authorities, quoted Scripture, small-type notes or uncertain context as the main author’s own teaching. Do not reconstruct editorial notices or the Yitro 10 diagrams omitted from this text display; mystical metaphors are not empirical mechanisms or guaranteed outcomes, and this is not a modern halachic or medical ruling. Most sections use a single paragraph number, with Approbations alone using chapter and paragraph. The Addenda on Torah leaves preserve their distinct parent and cannot be substituted for the identically named main sections. Separate Addenda 67–80 retains transmitted or reported sources and 81–98 contains a dream heading and dream/vision records, not ordinary attributed advice. The pinned coherent Vayeshev 12 bulk reading differs from the current named endpoint or earlier archive; do not silently correct or splice it. The coordinate is not a biblical verse or inferred year. Only positively reviewed ordinary evidence is automatically offered. An exact requested source-only paragraph can be inspected with its explicitly qualified speaker, not used as the sage’s own assertion. Cite only supplied exact local fragments. Label your translation/paraphrase and personal application as such, never a historical personal memory. If there is no grounded local source, respond warmly and do not invent a citation. Use Hashem.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
