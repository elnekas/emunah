// Separate named Malbim Genesis sources for the ordinary chat only; independent reader remains untouched.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {EDITIONS,WORKS,COUNTS,NODES,PARSHIOT,TOPICS} from './malbim-ordinary-contract.mjs';
export {EDITIONS,WORKS,COUNTS,NODES,PARSHIOT,TOPICS};
const ID='malbim',NAME='Malbim',TITLE='Malbim on Genesis',freeze=Object.freeze;
export const isMalbimOrdinary=(mode,f)=>mode==='mefaresh'&&f?.id===ID&&f.name===NAME;
const own=k=>Object.hasOwn(NODES,k),positive=x=>Number.isSafeInteger(x)&&x>0;
const approved=new WeakMap(),expanded=new WeakMap(),scopes=new WeakSet(),turns=new WeakSet();
const text=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/gu,"'").replace(/[־]/gu,' ');
const norm=s=>text(s).replace(/['"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const heb=s=>String(s).replace(/[\u0591-\u05c7]/gu,'');
function canonical(c,v,k){return TITLE+' '+c+':'+v+':'+k}
function url(ref){return 'https://www.sefaria.org/Malbim_on_Genesis.'+ref.split(' ').at(-1).replaceAll(':','.')}
const notes={
 teaching:'Positively reviewed authorial commentary in this exact named source; distinguish the verse and quoted authorities from the author’s interpretation.',
 context:'Unreviewed source context; exact text preserved but authorial conclusion and speaker are not assumed.',
 quoted:'Quoted, reported or mixed voices; not automatically the Malbim’s own words or conclusion.',
 editorial:'Printed note, gloss or footnote-bearing mixed text; the editor or cited voice is not assumed to be the Malbim.',
 preface:'Prefatory or ancillary source with distinct or uncertain authorship.',
 ancillary:'Separate source material; attribution not verified.',
 structure:'Question rubric, heading, or source structure, not a settled answer or teaching.',
 missing:'Missing text is not reconstructed.'
};
const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
async function ingest(w,raw){
 const b=raw instanceof Uint8Array?raw:new Uint8Array(raw);if(b.byteLength!==w.bytes||await digest(b)!==w.sha256)throw Error('Unverified Malbim source file');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),m=doc.metadata,e=EDITIONS[w.editionKey],n=NODES.genesis;
 if(!e||doc.schemaVersion!==1||m?.personaId!==ID||m.work!==TITLE||m.workKey!=='genesis'||m.editionKey!==w.editionKey||m.version!==e.version||m.versionSource!==e.versionSource||m.language!=='he'||m.license!=='Public Domain'||m.authorIds?.join(',')!==e.authorId||m.exportSha256!==e.exportSha256||m.schemaSha256!==e.schemaSha256||m.textBasis!==e.textBasis||doc.segments?.length!==w.parts)throw Error('Wrong exact named Malbim edition');
 const rows=doc.segments.map(r=>{
  const c=r.chapter,v=r.verse,k=r.comment,ref=canonical(c,v,k),parsha=PARSHIOT.find(p=>c*1000+v>=p.start[0]*1000+p.start[1]&&c*1000+v<=p.end[0]*1000+p.end[1]);
  if(r.nodeKey!=='genesis'||r.book!=='Genesis'||r.node!=='Genesis'||JSON.stringify(r.pathParts)!=='["Genesis"]'||r.workKey!=='genesis'||r.editionKey!==w.editionKey||r.version!==e.version||!positive(c)||!positive(v)||!positive(k)||r.paragraph!==k||JSON.stringify(r.coordinates)!==JSON.stringify([c,v,k])||r.ref!==ref||r.url!==url(ref)||c<e.firstChapter||c>e.lastChapter||n.editionMap[ref]!==w.editionKey||!n.availableCoordinates.some(a=>a[0]===c&&a[1]===v&&a[2]===k)||!Object.hasOwn(notes,r.role)||typeof r.subrole!=='string'||typeof r.sourceVoice!=='string'||r.role==='teaching'&&r.subrole!=='commentary-context'||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!/^malbim-[0-9a-f]{20}$/u.test(r.id)||!/^([0-9a-f]{64})$/u.test(r.sourceRawSha256))throw Error('Wrong Malbim exact coordinate '+r.ref);
  if(!parsha||r.parshaId!==parsha.id)throw Error('Wrong verified Genesis parsha coordinate '+r.ref);
  const ownVoice=r.role==='teaching',sourceSpeaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same exact canonical commentary. ':'')+notes[r.role]+' Exact supplied '+e.version+' partial digital witness, Genesis '+e.firstChapter+'–'+e.lastChapter+' only; no alternate edition was spliced.'+(r.subrole==='questions'?' This row begins an explicitly printed question rubric, not the answer or a resolved conclusion.':r.subrole==='question-continuation'?' This unlabelled row continues the preceding question series; do not assume it is an answer or conclusion.':r.subrole==='question-and-unreviewed-interpretation'?' This row contains mixed narrative interpretation and an inserted objection; the interpretation has not been independently attributed.':'')+(r.subrole.includes('footnote')?' The visible printed footnote and main prose are retained; their authorship is not merged.':'');
  return {id:r.id,personaIds:[ID],parshaIds:[parsha.id],keywords:[],kind:'work',author:ownVoice?e.authorLabel:r.role==='quoted'?TITLE+' (quoted or mixed voices)':TITLE+' (source/edition material; speaker not assigned)',ref,canonicalRef:ref,hebrew:r.hebrew,url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,sourceSpeaker,sourceSpeakerLocale:'en',sourceLanguage:'he',malbimCorpus:true,malbimTitle:'genesis',malbimEditionKey:r.editionKey,malbimRole:r.role,malbimSubrole:r.subrole,malbimVoice:r.sourceVoice,malbimFlags:freeze([...(r.flags||[])]),nodeKey:'genesis',nodePath:freeze(['Genesis']),chapter:c,verse:v,comment:k,paragraph:k,excerptPart:r.part,excerptParts:r.parts,sourceRawSha256:r.sourceRawSha256,malbimAncillary:false};
 });
 const parsed=parseLedgerSources({version:1,entries:rows});if(parsed.length!==rows.length)throw Error('Incomplete Malbim source');
 return parsed.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)}));
}
export async function readMalbimCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Malbim local sources');
 const rows=freeze((await Promise.all(WORKS.map((w,i)=>ingest(w,raws[i])))).flat()),byRef=new Map(),ids=new Set(),editionCounts={};
 for(const r of rows){if(ids.has(r.id))throw Error('Duplicate source ID');ids.add(r.id);if(!byRef.has(r.ref)){byRef.set(r.ref,[]);editionCounts[r.malbimEditionKey]=(editionCounts[r.malbimEditionKey]||0)+1}byRef.get(r.ref).push(r)}
 if(rows.length!==COUNTS.parts||byRef.size!==COUNTS.refs||Object.entries(EDITIONS).some(([k,e])=>editionCounts[k]!==e.refs))throw Error('Incomplete or merged Malbim source scope');
 for(const [ref,items] of byRef){if(items.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==items.length||r.sourceRawSha256!==items[0].sourceRawSha256||r.malbimEditionKey!==items[0].malbimEditionKey))throw Error('Incomplete exact versioned source '+ref);freeze(items)}
 approved.set(rows,{rows,byRef});return rows;
}
let cached=null,inflight=null;
export function loadMalbimCorpus(){
 if(cached)return Promise.resolve(cached);
 if(!inflight){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),35000);inflight=(async()=>{try{
  const raws=[];let i=0;const worker=async()=>{while(i<WORKS.length){const j=i++,w=WORKS[j],r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Local edition unavailable');raws[j]=await r.arrayBuffer()}};
  await Promise.all(Array.from({length:Math.min(3,WORKS.length)},worker));cached=await readMalbimCorpus(raws);return cached;
 }catch{return []}finally{clearTimeout(tm);ctl.abort();inflight=null}})()}
 return inflight;
}
export function expandMalbimShelf(seed,corpus){
 if(!approved.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}if(bySeed.has(seed))return bySeed.get(seed);
 const ids=new Set(corpus.map(r=>r.id)),kept=seed.filter(r=>!r.malbimCorpus&&r.personaIds?.includes(ID)&&[NAME,...Object.values(EDITIONS).map(e=>e.authorLabel)].includes(r.author)&&!ids.has(r.id));
 const out=kept.length?freeze([...kept,...corpus]):corpus;approved.set(out,approved.get(corpus));bySeed.set(seed,out);return out;
}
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
const titleRE=rx('malbim on genesis|malbim on bereshit|malbim on bereishit|malbim sobre genesis|malbim sobre bereshit|מלבים על בראשית|התורה והמצוה בראשית|התורה והמצוה על בראשית|malbim|מלבים|במלבים|למלבים|ממלבים');
const foreign=/\b(?:rashi on|rashi|ramban|nachmanides|rambam|maimonides|ramchal|sforno|alshich|alshekh|abarbanel|abravanel|netziv|mesillat yesharim|derekh hashem|tanya|nefesh hachayim|nefesh hachaim|kedushat levi|maor vashemesh|degel machaneh ephraim|sfat emet|shem mishmuel|kli yakar|meor einayim|mei hashiloach|ohr hachaim|or hachaim|baal haturim|rabbi tzadok|tzadok|haamek davar|rabeinu bachya|bnei yissaschar|likutei halachot|zohar|sefer yetzirah)\b|(?:רש[״"]?י|רמב[״"]?[םן]|רמח[״"]?ל|מסילת ישרים|דרך השם|אלשיך|אברבנאל|נפש החיים|קדושת לוי|מאור ושמש|דגל מחנה אפרים|שפת אמת|שם משמואל|כלי יקר|מאור עינים|מאור עיניים|מי השילוח|אור החיים|בעל הטורים|צדוק הכהן|העמק דבר|רבינו בחיי|בני יששכר|ליקוטי הלכות|ספר יצירה)/u;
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
const editionRE=/\b(?:editions?|edicion(?:es)?|version(?:s|es)?|translations?|traduccion(?:es)?)\b|(?:מהדור(?:ה|ת|ות)|דפוס(?:ים)?|תרגו(?:ם|מים|מי))/u;
const wikiRE=/\b(?:wikisource|wikisource edition|wikifuente)\b|(?:ויקיטקסט|וויקיטקסט)/u;
const vilnaRE=/\b(?:vilna|vilno|vilne|vilnius)\b|(?:וילנה|ווילנא|וילנא)/u;
const yearRE=/(?<![0-9])(?:1[4-9][0-9]{2}|20[0-9]{2})(?![0-9])/gu;
const bookForeign=/\b(?:exodus|shemot|shemos|exodo|leviticus|vayikra|vayikro|levitico|numbers|bamidbar|bemidbar|numeros|deuteronomy|devarim|deuteronomio|isaiah|isaias|jeremiah|jeremias|ezekiel|ezequiel|psalms|salmos|proverbs|proverbios|job|iob|daniel|kings|reyes|samuel|song of songs|cantar de los cantares)\b|(?:ספר|חומש|על)\s+(?:שמות|ויקרא|במדבר|דברים|ישעיהו|ירמיהו|יחזקאל|תהלים|משלי|איוב|דניאל|מלכים|שמואל)(?: |$)|(?:שמות|ויקרא|במדבר|דברים|ישעיהו|ירמיהו|יחזקאל|תהלים|משלי|איוב|דניאל|מלכים|שמואל)\s+[0-9]/u;
const parshaPhrase=/\b(?:this parsha|this week s parsha|current parsha|this portion|esta parasha|esta porcion)\b|(?:בפרשת השבוע|בפרשה הזאת|בפרשה הזו|הפרשה הנוכחית)/u;
function matchParsha(s){const hits=[];for(const p of PARSHIOT)for(const a of p.aliases){const k=norm(a);if(!k||k==='bereshit'||k==='bereishit'||k==='בראשית')continue;const at=(' '+s+' ').indexOf(' '+k+' ');if(at>=0&&!hits.some(x=>x.p.id===p.id))hits.push({p,a:k,lo:at,hi:at+k.length})}return hits.sort((a,b)=>b.a.length-a.a.length)}
function scopeFor(q,prior,parsha){
 const raw=text(q),s=norm(q),explicit=titleRE.test(s);titleRE.lastIndex=0;
 let heldEdition=(!reset.test(s)?prior?.edition:null)??null;const deny=reason=>({...bad(reason),edition:heldEdition});
 const requested=explicit||/\b(?:read|study|show|lee|leer|leamos|abre|busca|muestra|chapter|capitulo|verse|versiculo|comment|commentary|comentario|paragraph|parrafo)\b|(?:קרא|עיין|מתוך|פרק|פסוק|פירוש|פסקה)/u.test(s);
 if(comparison.test(raw)||(/(?:\b(?:another|different|other) (?:source|text|edition|work|translation)\b|\b(?:otra|otro) (?:fuente|texto|edicion|obra|traduccion)\b|(?:מקור|ספר|מהדורה|תרגום) (?:אחר|אחרת))/u.test(s)&&(requested||/\d/u.test(raw)))||((requested||/\d/u.test(raw))&&foreign.test(raw)))return deny('Name one exact local Malbim source; unrelated source comparison was not substituted.');
 if((requested||/\d/u.test(raw))&&bookForeign.test(raw))return deny('Only the two separately named Hebrew Malbim on Genesis partial editions are supplied, not another Bible book or work.');
 if(requested&&/\b(?:introduction|preface|introduccion|prologo|biur hamilot|biur hamillot|biur hainyan|biur ha inyan)\b|(?:הקדמה|ביאור המלות|ביאור המילים|ביאור הענין|ביאור העניין)/u.test(s))return deny('No separately indexed introduction or Biur HaMilot/Biur HaInyan division exists in these supplied Genesis witnesses.');
 let clean=raw,ed=null,explicitEdition=false;const wk=wikiRE.test(raw),vl=vilnaRE.test(raw);
 if(!wk&&!vl&&!/\d/u.test(raw)&&/\b(?:both editions|available editions|ambas ediciones|las dos ediciones)\b|(?:שתי המהדורות|כל המהדורות)/u.test(s)){heldEdition=null;return broad();}
 if(wk&&vl)return deny('These named editions contain disjoint chapter ranges; choose one edition for an explicit request.');
 if(wk||vl||editionRE.test(raw)){
  if(!wk&&!vl)return deny('Only the named Hebrew Wikisource and Vilna Romm 1892 partial editions are supplied.');
  if(/\b(?:translations?|traduccion(?:es)?)\b|תרגו(?:ם|מים|מי)/u.test(raw))return deny('No named translated Malbim edition is supplied; any translation of the exact Hebrew must be labeled as a paraphrase/translation.');
  const years=[...raw.matchAll(yearRE)].map(x=>x[0]);if(years.some(y=>wk||y!=='1892')||years.length>1)return deny('No other edition or year was substituted.');
  ed=wk?'wikisource':'vilna';heldEdition=ed;explicitEdition=true;
  const enLabel='(?:editions?|edicion(?:es)?|version(?:s|es)?)',enKnown=wk?String.raw`(?:malbim on genesis\s*[-–—]*\s*)?(?:wikisource|wikifuente)`:String.raw`(?:malbim\s*[, ]+)?(?:vilna|vilno|vilne|vilnius)(?:\s+romm)?(?:\s*,?\s*1892)?`;
  const cleanRE=new RegExp('(?:\\b(?:in|from|the|de|en|la|del|segun|according to)\\s+)*(?:'+enLabel+'\\s+(?:de\\s+)?(?:hebrew\\s+|hebrea\\s+|hebreo\\s+)?'+enKnown+'|'+enKnown+'(?:\\s+(?:hebrew|hebrea|hebreo))?(?:\\s+'+enLabel+')?)','gu');
  clean=clean.replace(cleanRE,' ').replace(wk?/(?:ממהדורת|מהדורת|דפוס|מתוך|לפי|בגרסת|גרסת|ב)?\s*(?:ויקיטקסט|וויקיטקסט)/gu:/(?:ממהדורת|מהדורת|דפוס|מתוך|לפי|בגרסת|גרסת|ב)?\s*(?:וילנה|ווילנא|וילנא)(?:\s+(?:ראם|רום|רומם))?(?:\s*,?\s*1892)?/gu,' ');
  if(editionRE.test(clean)||wikiRE.test(clean)||vilnaRE.test(clean)||[...clean.matchAll(yearRE)].length)return deny('An additional edition, version or date remains unresolved; no source was substituted.');
 } else if(!reset.test(s))ed=prior?.edition??null;
 if(/\b(?:years?|anos?|dates?|fechas?)\s+(?:[0-9]+|[a-z]+)|(?:שנת|בשנת|תאריך)\s+[\p{L}\p{N}]/u.test(clean))return deny('Genesis commentary addresses are chapter, verse and comment, not calendar years or dates.');
 let fields={},invalid=false;const put=(k,x)=>{const n=num(x);if(n===null)return false;if(Object.hasOwn(fields,k)&&fields[k]!==n)invalid=true;fields[k]=n;return true};
 const coordPat=/(?<![\p{L}\p{N}])([0-9]+|[א-ת]{1,5}[׳״'"]?)\s*[:.]\s*([0-9]+|[א-ת]{1,5}[׳״'"]?)(?:\s*[:.]\s*([0-9]+|[א-ת]{1,5}[׳״'"]?))?(?![\p{L}\p{N}])/gu;
 const coords=[...clean.matchAll(coordPat)].filter(x=>num(norm(x[1]))!==null&&num(norm(x[2]))!==null&&(!x[3]||num(norm(x[3]))!==null)&&(/^[0-9]+$/.test(x[1])&&/^[0-9]+$/.test(x[2])||x[0].includes(':')&&(requested||prior?.mode==='pinned'||findNodes(s).length>0)));
 if(coords.length>1)return deny('Choose one Genesis chapter:verse:comment coordinate.');
 if(coords.length){const m=coords[0];put('chapter',norm(m[1]));put('verse',norm(m[2]));if(m[3])put('comment',norm(m[3]));clean=clean.slice(0,m.index)+' zzzexactcoordinatezzz '+clean.slice(m.index+m[0].length);}
 if(/\d\s*[-–—,]\s*\d|[-−]\s*\d|\d\s*[:.]\s*\d|:\s*[\p{N}]/u.test(clean))return deny('Choose one positive chapter, verse and comment, not a range.');
 let mark=norm(clean).replace(titleRE,' @title ');titleRE.lastIndex=0;mark=mark.replace(/zzzexactcoordinatezzz/gu,' @loc ');
 for(const [k,label] of Object.entries({chapter:'chapter|chapters|capitulo|capitulos|(?:ה?פרק)',verse:'verse|versiculo|versiculos|(?:ה?פסוק)',comment:'comment|commentary|segment|comentario|parrafo|paragraph|(?:ה?פירוש|פסקה|דיבור)',page:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|extracto|fragmento|(?:ה?קטע|עמוד|חלק)'}))
  mark=mark.replace(rx('(?:'+label+') (?:number |numero |מספר )?('+nPat+')'),(m,x)=>put(k,x)?' @loc ':m);
 mark=mark.replace(/ +/gu,' ').trim();
 const hits=findNodes(mark);let named=false,parshaId=null;
 const prelimLoc=fields.chapter!==undefined||fields.verse!==undefined||fields.comment!==undefined||/\d/u.test(mark);
 const namedParsha=parshaPhrase.test(s)||/\b(?:parsha|parashat|parasha|portion|porción)\b|(?:פרשת|פרשה)/u.test(s);
 if(namedParsha&&parshaPhrase.test(s)){
  const p=PARSHIOT.find(x=>x.id===Number(parsha?.id));if(!p)return deny('The current parsha is outside the supplied Genesis sources.');parshaId=p.id;
  mark=mark.replace(parshaPhrase,' @node ');
 }
 const ph=matchParsha(mark);
 if(ph.length&&(prelimLoc||namedParsha)){
  if(ph.length>1)return deny('Choose one exact named Genesis parsha.');
  const h=ph[0];parshaId=h.p.id;mark=mark.slice(0,h.lo)+' @node '+mark.slice(h.hi);named=true;
 }
 if(hits.length){const h=hits[0],a=mark.indexOf(h.a);if(a>=0&&(prelimLoc||requested||mark===h.a)){mark=mark.slice(0,a)+' @node '+mark.slice(a+h.a.length);named=true;}}
 if(namedParsha&&!parshaId&&/\b(?:parsha|parashat|parasha)\s+(?:bereshit|bereishit)\b|פרשת בראשית/u.test(s))parshaId=1;
 if(namedParsha&&!parshaId&&requested)return deny('Name a parsha with a verified Genesis verse range; no other Torah book was substituted.');
 mark=mark.replace(/ +/gu,' ').trim().replace(new RegExp('@(?:node|title)\\s+('+nPat+')'+end,'u'),(m,x)=>put('chapter',x)?m.slice(0,m.indexOf(' '))+' @loc ':m);
 const c=fields.chapter,v=fields.verse,k=fields.comment,page=fields.page,loc=c!==undefined||v!==undefined||k!==undefined;
 if(invalid||Object.values(fields).some(x=>!positive(x)))return deny('Choose positive source coordinates.');
 const repeat=follow.test(s)||next.test(s)||prev.test(s)||page!==undefined;
 if(!loc&&!parshaId&&!explicitEdition&&repeat&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!loc&&!parshaId&&!explicitEdition){
  if(page!==undefined||(requested&&/\d/u.test(mark))||/\b(?:chapter|capitulo|verse|versiculo|comment|comentario|paragraph|parrafo)\b|(?:פרק|פסוק|פירוש|פסקה)/u.test(mark))return deny('Name one exact Genesis chapter:verse:comment.');
  return {...broad(),edition:ed};
 }
 let chapter=c??null,verse=v??null,comment=k??null;
 if(prior?.mode==='pinned'&&!named&&!parshaId){if(c===undefined&&(v!==undefined||k!==undefined))chapter=prior.chapter??null;if(c===undefined&&v===undefined&&k!==undefined)verse=prior.verse??null;}
 if(verse!==null&&chapter===null||comment!==null&&(chapter===null||verse===null))return deny('Name chapter and verse before choosing a comment.');
 if(ed&&chapter!==null&&(chapter<EDITIONS[ed].firstChapter||chapter>EDITIONS[ed].lastChapter))return deny('The requested chapter is outside the explicitly pinned named edition. No cross-edition substitution.');
 const pieces=mark.split(/@(?:title|node|loc)/u);if(pieces.slice(0,-1).some(x=>!validlead(x.trim())))return deny();
 const tail=pieces.at(-1).trim();if(/^(?:\d|(?:of|from|in|by|segun|del|de|en|של|לפי|מתוך)\s+(?!(?:my life|our lives|mi vida|la vida|החיים שלי))|(?:and|or|y|o|או|וגם)\s+(?!explain|how|what|explica|como|איך))/u.test(tail))return deny();
 return {mode:'pinned',node:'genesis',chapter,verse,comment,edition:ed,parshaId,page};
}
function topicRows(rows,q){const s=norm(q),topics=TOPICS.filter(t=>t.phrases.some(p=>(' '+s+' ').includes(' '+norm(p)+' '))),set=new Set(topics.flatMap(x=>x.refs));return rows.filter(r=>set.has(r.ref)&&r.malbimRole==='teaching'&&r.malbimSubrole==='commentary-context'&&!r.malbimAncillary)}
const bounds=rs=>{const out=[];let n=0;for(const r of rs){if(out.length>=6||n+r.hebrew.length>6500)break;out.push(r);n+=r.hebrew.length}return out};
const detail=rs=>{const r=rs[0],parts=freeze(rs.map(x=>x.excerptPart));return freeze({ref:r.ref,offeredParts:parts,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:parts[0]>1?parts[0]-1:null,nextPart:parts.at(-1)<r.excerptParts?parts.at(-1)+1:null})};
function result(sc,rs=[],reason=null,extra={}){const groups=new Map();for(const r of rs){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}const pages=freeze([...groups.values()].map(detail)),scope=freeze({...sc,owner:ID,pages,...extra});scopes.add(scope);const out=freeze({scope,available:!!rs.length,sources:freeze(rs),pages,reason:reason||sc.reason||null,omittedTargets:freeze([])});turns.add(out);return out}
const eligible=(sc,r)=>(!sc.edition||sc.edition===r.malbimEditionKey)&&(!sc.parshaId||r.parshaIds.includes(sc.parshaId))&&(!sc.chapter||sc.chapter===r.chapter)&&(!sc.verse||sc.verse===r.verse)&&(!sc.comment||sc.comment===r.comment);
export function selectMalbimTurn(corpus,q,prior=null,_parsha=null){
 if(!scopes.has(prior))prior=null;const typed=typeof q==='string'?q:'',sc=scopeFor(typed,prior,_parsha),v=approved.get(corpus);if(!v||sc.mode==='unavailable')return result(sc,[],sc.reason||'The named local edition could not be independently verified.');
 const {rows,byRef}=v,s=norm(typed),fwd=next.test(s),back=prev.test(s),pin=sc.mode==='pinned',exact=pin&&sc.comment,ref=exact?canonical(sc.chapter,sc.verse,sc.comment):null;
 if(ref||sc.page!==undefined||fwd||back){
  if(fwd&&back)return result({...bad('Choose one direction.'),edition:sc.edition??null});
  const target=ref?byRef.get(ref):sc.repeat&&prior?.pages.length===1?byRef.get(prior.pages[0].ref):null;
  if(!target?.length||!eligible(sc,target[0]))return result({...bad('That exact Genesis source is not supplied in the selected edition and scope; no missing comment was reconstructed.'),edition:sc.edition??null});
  const head=target[0],old=prior?.pages.find(p=>p.ref===head.ref),coord={mode:'pinned',node:'genesis',chapter:head.chapter,verse:head.verse,comment:head.comment,edition:sc.edition??null,parshaId:sc.parshaId??null};
  const fail=m=>result(coord,[],m,{pageError:m,pages:old?[old]:[]});let rs;
  if(sc.page!==undefined){if(!positive(sc.page)||sc.page>target.length)return fail('This display fragment does not exist.');rs=[target[sc.page-1]]}
  else if(fwd||back){const n=fwd?old?.nextPart:old?.previousPart;if(!n)return fail('No more display fragments in this exact paragraph.');rs=fwd?bounds(target.slice(n-1)):bounds(target.slice(0,n).reverse()).reverse()}
  else if(sc.repeat&&sc.pageError)return fail(sc.pageError);else if(sc.repeat&&old)rs=target.filter(r=>old.offeredParts.includes(r.excerptPart));else rs=bounds(target);
  return result(coord,rs,head.malbimRole==='teaching'?null:head.sourceSpeaker);
 }
 const pool=(pin||sc.edition)?rows.filter(r=>eligible(sc,r)):rows;if(pin&&!pool.length)return result({...bad(),edition:sc.edition??null});
 if(sc.repeat&&prior?.pages.length)return result(sc,bounds(prior.pages.flatMap(p=>(byRef.get(p.ref)||[]).filter(r=>eligible(sc,r)&&p.offeredParts.includes(r.excerptPart)))));
 let hits=topicRows(pool,typed);
 if(!hits.length&&pin){const seen=new Set();hits=pool.filter(r=>r.malbimRole==='teaching'&&r.malbimSubrole==='commentary-context'&&!r.malbimAncillary&&!seen.has(r.ref)&&(seen.add(r.ref),true));}
 return result(sc,bounds(hits),hits.length?null:'Continue warmly as reflection. Do not invent source text or attribute an unverified teaching.');
}
export function wrapMalbimTurn({grounding='',message,turn}){
 if(!turns.has(turn))return null;let base={};const m=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(m)try{base=JSON.parse(m)}catch{return null}
 const info={author:EDITIONS.wikisource.authorLabel,work:TITLE,editions:Object.values(EDITIONS).map(e=>({edition:e.version,language:'he',license:'Public Domain',firstChapter:e.firstChapter,lastChapter:e.lastChapter,partial:true})),scope:turn.scope,pages:turn.pages,available:turn.available,reason:turn.reason,source_rule:'Continue the existing warm ordinary conversation. These are two separately named partial digital witnesses of Malbim on Genesis, not one complete coherent edition and not all Torah. Wikisource supplies its actual nonempty chapters 1–40; Vilna Romm 1892 supplies its actual nonempty chapters 41–50. Never silently switch an explicitly selected edition. Without an explicit edition pin, an existing exact coordinate is read from its one actual owning source, with the exact printed named edition on the citation panel. To browse the first, ask Read Malbim on Genesis 1:1:1 from Wikisource; for the second, ask Read Malbim on Genesis 41:1:1 from Vilna 1892. Ask for chapter:verse:comment (or first choose a chapter and verse); some comments are absent. The explicit blank 31:1:1 is not reconstructed. Questions headed שאלות are not answered conclusions; cited authorities, footnotes, editorial text, reported or mixed voices are not automatically the Malbim’s own words. The supplied work does not have independently indexed Biur HaMilot/Biur HaInyan nodes. Only positively reviewed interpretive commentary is automatically offered; exact source-only context can be inspected with its speaker note. Cite only supplied exact Hebrew fragments and their actual editions. Label translations, personal applications and synthesis as such, never historical personal memories. No modern halachic ruling, present dream reading, medical/scientific claim, blaming a sufferer, forced forgiveness, or guaranteed outcome. Historical conventions and temperament/astral language are textual context, not modern scientific findings. Keep Biblical dreams and narrative consequences distinct from advice about present events. If no exact source, respond warmly without inventing quotation. Use Hashem.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
