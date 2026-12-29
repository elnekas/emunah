// Complete named Piotrkow 1883 source for the ordinary chat only; independent reader remains untouched.
import {parseLedgerSources,wrapLedgerCitationTurn} from '../olam-katan-ledger-citations.js';
import {wrapFirstUserMessage} from '../olam-katan-dialogue.js';
import {EDITION,WORKS,COUNTS,NODES,TOPICS} from './bnei-yissaschar-ordinary-contract.mjs';
export {EDITION,WORKS,COUNTS,NODES,TOPICS};
const ID='bnei-yissaschar',NAME='Bnei Yissaschar',TITLE='Bnei Yissaschar',freeze=Object.freeze;
export const isBneiYissascharOrdinary=(mode,f)=>mode==='mefaresh'&&f?.id===ID&&f.name===NAME;
const own=k=>Object.hasOwn(NODES,k),positive=x=>Number.isSafeInteger(x)&&x>0;
const approved=new WeakMap(),expanded=new WeakMap(),scopes=new WeakSet(),turns=new WeakSet();
const text=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/gu,"'").replace(/[־]/gu,' ');
const norm=s=>text(s).replace(/['"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/ +/gu,' ');
const heb=s=>String(s).replace(/[\u0591-\u05c7]/gu,'');
function canonical(k,e,f,p){return NODES[k].stem+' '+(e===null?'':e+':'+f+':')+p}
function url(ref){return 'https://www.sefaria.org/'+ref.slice(0,ref.lastIndexOf(' ')).replaceAll(' ','_').replaceAll("'","%27")+'.'+ref.split(' ').at(-1).replaceAll(':','.')}
const notes={
 teaching:'Positively reviewed authorial exposition in this named text. Separate biblical and rabbinic quotations or illustrative propositions from his own teaching.',
 context:'Unreviewed authorial context; the exact source is preserved but its voice and conclusions have not been independently attributed.',
 quoted:'Quoted, reported, mixed voices or text under discussion; not automatically the main author’s conclusions.',
 editorial:'Printed small type, note or editorial material, not established as the author’s own teaching.',
 preface:'Introduction or prefatory material with distinct or uncertain authorship; not the main author’s ordinary voice.',
 ancillary:'Ancillary printed work, attribution of its statements remains separate or unverified.',
 structure:'Heading, cited lemma, question or structure; not a settled teaching.',
 missing:'The source marks missing material; no reconstruction.'
};
const digest=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');
async function ingest(w,raw){
 const b=raw instanceof Uint8Array?raw:new Uint8Array(raw);
 if(b.byteLength!==w.bytes||await digest(b)!==w.sha256)throw Error('Unverified Bnei Yissaschar source file');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),m=doc.metadata;
 if(doc.schemaVersion!==1||m?.personaId!==ID||m.work!==TITLE||m.workKey!=='bnei-yissaschar'||m.version!==EDITION.version||m.versionSource!==EDITION.versionSource||m.language!=='he'||m.license!=='Public Domain'||m.authorIds?.join(',')!==EDITION.authorId||m.exportSha256!==EDITION.exportSha256||m.schemaSha256!==EDITION.schemaSha256||m.textBasis!==EDITION.textBasis||doc.segments?.length!==w.parts)throw Error('Wrong named Bnei Yissaschar edition');
 const rows=doc.segments.map(r=>{
  const k=r.nodeKey,p=r.paragraph,e=r.essay,f=r.seif,n=NODES[k];
  if(!own(k)||r.book!==n.book||r.node!==n.node||JSON.stringify(r.pathParts)!==JSON.stringify(n.pathParts)||!w.nodeKeys.includes(k)||r.workKey!=='bnei-yissaschar'||!positive(p)||r.chapter!==null||n.depth===1&&(e!==null||f!==null)||n.depth===3&&(!positive(e)||!positive(f))||JSON.stringify(r.coordinates)!==JSON.stringify(e===null?[p]:[e,f,p])||!n.availableCoordinates.some(v=>JSON.stringify(v)===JSON.stringify(r.coordinates))||r.ref!==canonical(k,e,f,p)||r.url!==url(r.ref)||!Object.hasOwn(notes,r.role)||typeof r.subrole!=='string'||typeof r.sourceVoice!=='string'||r.role==='teaching'&&(r.sourceVoice!=='reviewed-authorial-interpretation'||r.subrole!=='commentary-context'||n.ancillary===true)||!positive(r.part)||!positive(r.parts)||r.part>r.parts||!/^bnei-yissaschar-[0-9a-f]{20}$/u.test(r.id)||!/^([0-9a-f]{64})$/u.test(r.sourceRawSha256))throw Error('Wrong Bnei Yissaschar locator '+r.ref);
  const ancillary=n.ancillary===true,ownVoice=r.role==='teaching'&&!ancillary, separate=n.node==='Introduction'?'Separate introductory material; exact attribution depends on the source and is not assumed to be Rabbi Tzvi Elimelech Shapira’s own ordinary teaching.':ancillary?'Separately shown ancillary material; main-author attribution not established.':null;
  const sourceSpeaker=(r.parts>1?'Excerpt '+r.part+'/'+r.parts+' of the same canonical paragraph. ':'')+(separate||notes[r.role])+(e!==null?' The coordinate is essay '+e+', seif '+f+', paragraph '+p+' in the actual named section, not a calendar date or biblical verse.':'')+(['Tamuz and Av','Kislev and Tevet'].includes(n.node)?' This is the named combined-month section; no separate month or date is inferred from its ordinal.':'')+(r.flags?.includes('named-edition-variant')||r.flags?.includes('variant-not-spliced')?' The exact pinned coherent bulk reading differs from a sampled current named witness; not silently corrected or spliced.':'')+(r.subrole==='mixed-main-prose-and-small-type-note'?' Both main prose and small-type gloss are preserved in this exact printed paragraph; their voices are not merged.':r.subrole==='small-type-note-authorship-unverified'?' This is a small-type note whose authorship has not been verified.':r.subrole==='marked-hagahah-context'?' This is explicitly marked hagahah/editorial context; do not assume the speaker.':r.subrole==='transmitted-or-reported-authority'?' Reported or transmitted authority, not automatically the sage’s originating speech.':'');
  const author=ownVoice?EDITION.authorLabel:ancillary?TITLE+' (separate source/edition material)':r.role==='quoted'?TITLE+' (quoted or mixed voices)':TITLE+' (source/edition material; speaker not assigned)';
  return {id:r.id,personaIds:[ID],parshaIds:n.parshaId?[n.parshaId]:[],keywords:[],kind:'work',author,ref:r.ref,canonicalRef:r.ref,hebrew:r.hebrew,url:r.url,version:m.version,versionSource:m.versionSource,license:m.license,licenseUrl:null,sourceSpeaker,sourceSpeakerLocale:'en',sourceLanguage:'he',bneiYissascharCorpus:true,bneiYissascharTitle:'bnei-yissaschar',bneiYissascharRole:r.role,bneiYissascharSubrole:r.subrole,bneiYissascharVoice:r.sourceVoice,bneiYissascharFlags:freeze([...(r.flags||[])]),nodeKey:k,nodePath:freeze(n.pathParts),chapter:null,essay:e,seif:f,paragraph:p,excerptPart:r.part,excerptParts:r.parts,sourceRawSha256:r.sourceRawSha256,bneiYissascharAncillary:ancillary};
 });
 const parsed=parseLedgerSources({version:1,entries:rows});if(parsed.length!==rows.length)throw Error('Incomplete Bnei Yissaschar corpus');
 return parsed.map(r=>freeze({...r,keywords:freeze(r.keywords),parshaIds:freeze(r.parshaIds),personaIds:freeze(r.personaIds)}));
}
export async function readBneiYissascharCorpus(raws){
 if(!Array.isArray(raws)||raws.length!==WORKS.length)throw Error('Incomplete Bnei Yissaschar local edition');
 const rows=freeze((await Promise.all(WORKS.map((w,i)=>ingest(w,raws[i])))).flat()),byRef=new Map(),counts={},essayCounts={},groupCounts={},ids=new Set();
 for(const r of rows){if(ids.has(r.id))throw Error('Duplicate source ID');ids.add(r.id);if(!byRef.has(r.ref)){byRef.set(r.ref,[]);counts[r.nodeKey]=(counts[r.nodeKey]||0)+1;if(r.essay!==null){const ek=r.nodeKey+':'+r.essay,gk=ek+':'+r.seif;essayCounts[ek]=(essayCounts[ek]||0)+1;groupCounts[gk]=(groupCounts[gk]||0)+1}}byRef.get(r.ref).push(r)}
 if(rows.length!==COUNTS.parts||byRef.size!==COUNTS.refs||Object.entries(NODES).some(([k,n])=>(counts[k]||0)!==n.refs||Object.entries(n.essayRefs).some(([e,num])=>(essayCounts[k+':'+e]||0)!==num)||Object.entries(n.essaySeifRefs).some(([g,num])=>(groupCounts[k+':'+g]||0)!==num))||Object.keys(essayCounts).length!==COUNTS.essayCount||Object.keys(groupCounts).length!==COUNTS.essaySeifCount)throw Error('Incomplete Bnei Yissaschar canonical scope');
 for(const [ref,items] of byRef){if(items.some((r,i)=>r.excerptPart!==i+1||r.excerptParts!==items.length||r.sourceRawSha256!==items[0].sourceRawSha256))throw Error('Incomplete exact source '+ref);freeze(items)}
 approved.set(rows,{rows,byRef});return rows;
}
let cached=null,inflight=null;
export function loadBneiYissascharCorpus(){
 if(cached)return Promise.resolve(cached);
 if(!inflight){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),35000);inflight=(async()=>{try{
  const raws=[];let i=0;const worker=async()=>{while(i<WORKS.length){const j=i++,w=WORKS[j],r=await fetch(w.path,{signal:ctl.signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});if(!r.ok||r.redirected||Number(r.headers.get('content-length'))>w.bytes)throw Error('Local edition unavailable');raws[j]=await r.arrayBuffer()}};
  await Promise.all(Array.from({length:Math.min(3,WORKS.length)},worker));cached=await readBneiYissascharCorpus(raws);return cached;
 }catch{return []}finally{clearTimeout(tm);ctl.abort();inflight=null}})()}
 return inflight;
}
export function expandBneiYissascharShelf(seed,corpus){
 if(!approved.has(corpus))return seed;if(!Array.isArray(seed)||!seed.length)return corpus;
 let bySeed=expanded.get(corpus);if(!bySeed){bySeed=new WeakMap();expanded.set(corpus,bySeed)}if(bySeed.has(seed))return bySeed.get(seed);
 const ids=new Set(corpus.map(r=>r.id)),kept=seed.filter(r=>!r.bneiYissascharCorpus&&r.personaIds?.includes(ID)&&[NAME,EDITION.authorLabel].includes(r.author)&&!ids.has(r.id));
 const out=kept.length?freeze([...kept,...corpus]):corpus;approved.set(out,approved.get(corpus));bySeed.set(seed,out);return out;
}
// Introduction alone uses named paragraph; all 12 other named sections use essay:seif:paragraph, never inferred dates.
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
const titleRE=rx('bnei yissaschar|bnei yisaschar|bnei yissachar|bnei yisachar|benei yissaschar|bnei isasjar|bnei isajar|בני יששכר|בבני יששכר|לבני יששכר|מבני יששכר');
const foreign=/\b(?:rashi on|rashi|ramban|nachmanides|rambam|maimonides|ramchal|sforno|alshich|alshekh|abarbanel|abravanel|malbim|netziv|mesillat yesharim|derekh hashem|tanya|nefesh hachayim|nefesh hachaim|kedushat levi|maor vashemesh|degel machaneh ephraim|sfat emet|shem mishmuel|kli yakar|meor einayim|mei hashiloach|ohr hachaim|or hachaim|baal haturim|rabbi tzadok|tzadok|haamek davar|rabeinu bachya|likutei halachot|zohar|sefer yetzirah)\b|(?:רש[״"]?י|רמב[״"]?[םן]|רמח[״"]?ל|מסילת ישרים|דרך השם|אלשיך|אברבנאל|מלבי[״"]?ם|נפש החיים|קדושת לוי|מאור ושמש|דגל מחנה אפרים|שפת אמת|שם משמואל|כלי יקר|מאור עינים|מאור עיניים|מי השילוח|אור החיים|בעל הטורים|צדוק הכהן|העמק דבר|רבינו בחיי|ליקוטי הלכות|ספר יצירה)/u;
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
 const requested=explicit||/\b(?:read|study|show|lee|leer|leamos|abre|busca|muestra|paragraph|comment|parrafo|comentario|essay|ensayo|seif|seccion|chapter|capitulo|maamar)\b|(?:קרא|עיין|מתוך|פסקה|מאמר|סעיף|פרק)/u.test(s);
 if(comparison.test(raw)||((requested||/\d/u.test(raw))&&foreign.test(raw)))return bad('Name one local work and its passage; an unrelated source or one-sided comparison was not substituted.');
 let clean=raw;
 if(/\b(?:adar (?:ii|bet|beth|sheni|second)|second adar)\b|(?:אדר (?:שני|השני|ב[׳"])(?!\s*[:.]))/u.test(raw))return bad('The named local source has one Adar section, not a separately indexed Adar II. Use its essay:seif:paragraph coordinate.');
 if(/\b(?:editions?|edicion(?:es)?|version(?:s|es)?|translations?|traduccion(?:es)?)\b|(?:מהדור(?:ה|ת|ות)|דפוס(?:ים)?|תרגו(?:ם|מים|מי))/u.test(raw)){
  const normalized=norm(raw);
  if(!/(?:piotrkow|piotrkov|pietrkov|pietrikov|פיוטרקוב|פיעטרקוב|פיטרקוב)/u.test(normalized)||!normalized.includes('1883')||[...raw.matchAll(/(?<![0-9])(?:1[4-9][0-9]{2}|20[0-9]{2})(?![0-9])/gu)].some(m=>m[0]!=='1883'))return bad('Only the named Hebrew Piotrkow 1883 edition is supplied.');
  clean=clean.replace(/(?:in |from |the |de |en |la |segun )*(?:(?:(?:hebrew|hebrea|hebreo) )?(?:edition|edicion|version) (?:de )?(?:(?:hebrew|hebrea|hebreo) )?(?:(?:bnei yissaschar|bnei yisaschar)[, ]+)?(?:piotrkow|piotrkov|pietrkov|pietrikov)\s*,?\s*1883|(?:piotrkow|piotrkov|pietrkov|pietrikov)\s*,?\s*1883(?: (?:(?:hebrew|hebrea|hebreo) )?(?:edition|edicion|version))?|(?:ממהדורת|מהדורת|דפוס) (?:עברית )?(?:פיוטרקוב|פיעטרקוב|פיטרקוב) 1883)/gu,' ');
  if(/\b(?:editions?|edicion(?:es)?|version(?:s|es)?|translations?|traduccion(?:es)?)\b|(?:מהדור(?:ה|ת|ות)|דפוס(?:ים)?|תרגו(?:ם|מים|מי))/u.test(clean)||/(?<![0-9])(?:1[4-9][0-9]{2}|20[0-9]{2})(?![0-9])/u.test(clean))return bad('Only the exact named Hebrew edition is supplied; a second edition, translation or date was not substituted.');
 }
 if(/\d\s*[-–—,]\s*\d|[-−]\s*\d|\b(?:verse|versiculo|verso|year|ano|chapter|capitulo)\s+(?:\d+|[a-z]+)|(?:פסוק|שנת|פרק)\s+[\p{L}\p{N}]|\b(?:festival day|day|dia)\s+(?:\d+|one|two|three|four|five|six|seven|first|second|third|fourth|fifth|sixth|seventh|uno|dos|tres|cuatro|cinco|seis|siete|primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa])\b|(?:יום|ביום) (?:[1-9][0-9]*|[אבגדהוז][׳״'"]|ראשון|שני|שלישי|רביעי|חמישי|שישי|שביעי)/u.test(clean))return bad('These are named work essay, seif and paragraph coordinates, not biblical verses, chapters, calendar days or years.');
 let fields={},invalid=false;
 const put=(k,x)=>{const n=num(x);if(n===null)return false;if(Object.hasOwn(fields,k)&&fields[k]!==n)invalid=true;fields[k]=n;return true};
 // Preserve numeric or explicitly Hebrew essay:seif(:paragraph) before
 // punctuation normalization. A single stated number remains an essay except Introduction.
 const coordPat=/(?<![\p{L}\p{N}])([0-9]+|[א-ת]{1,5}[׳״'"]?)\s*[:.]\s*([0-9]+|[א-ת]{1,5}[׳״'"]?)(?:\s*[:.]\s*([0-9]+|[א-ת]{1,5}[׳״'"]?))?(?![\p{L}\p{N}])/gu;
 const coords=[...clean.matchAll(coordPat)].filter(x=>num(norm(x[1]))!==null&&num(norm(x[2]))!==null&&(!x[3]||num(norm(x[3]))!==null)&&(/^[0-9]+$/.test(x[1])&&/^[0-9]+$/.test(x[2])||x[0].includes(':')&&(requested||prior?.mode==='pinned'||findNodes(s).length>0)));
 if(coords.length>1)return bad('Choose one essay, one seif and one paragraph.');
 let pair=false;
 if(coords.length){const m=coords[0];put('essay',norm(m[1]));put('seif',norm(m[2]));if(m[3])put('paragraph',norm(m[3]));pair=true;clean=clean.slice(0,m.index)+' zzzexactcoordinatezzz '+clean.slice(m.index+m[0].length);}
 if(/\d\s*[:.]\s*\d|:\s*[\p{N}]/u.test(clean))return bad('Choose one valid essay, seif and paragraph coordinate.');
 let mark=norm(clean).replace(titleRE,' @title ');titleRE.lastIndex=0;mark=mark.replace(/zzzexactcoordinatezzz/gu,' @loc ');
 for(const [k,label] of Object.entries({essay:'essay|maamar|ma amar|discourse|ensayo|discurso|(?:ה?מאמר)',seif:'seif|se if|seccion|section|(?:ה?סעיף)',paragraph:'paragraph|comment|parrafo|comentario|(?:ה?פסקה|פסקא)',page:'(?:display )?(?:part|page|excerpt|fragment)|parte|pagina|extracto|fragmento|(?:ה?קטע|עמוד|חלק)'}))
  mark=mark.replace(rx('(?:'+label+') (?:number |numero |מספר )?('+nPat+')'),(m,x)=>put(k,x)?' @loc ':m);
 mark=mark.replace(/ +/gu,' ').trim();const hits=findNodes(mark);let node=null;
 const nodeOnly=hits.length===1&&mark===hits[0].a,nodeLocator=hits.some(h=>{const m=new RegExp('^\\s+('+nPat+')'+end,'u').exec(mark.slice(h.hi));return m&&positive(num(m[1]))}),hasExactRequest=requested||nodeOnly||nodeLocator||fields.paragraph!==undefined||fields.essay!==undefined||fields.seif!==undefined;
 if(hits.length&&hasExactRequest){
  if(hits.length>1)return bad('Choose one named section at a time; no one-sided result was supplied.');
  const hit=hits[0];if(hit.keys.size!==1)return bad('Specify the complete exact named section.');
  node=[...hit.keys][0];mark=mark.slice(0,hit.lo)+' @node '+mark.slice(hit.hi);mark=mark.replace(/ +/gu,' ').trim();
  mark=mark.replace(new RegExp('@node\\s+('+nPat+')'+end,'u'),(m,x)=>put(NODES[node].depth===3?'essay':'paragraph',x)?'@node @loc ':m);
 }
 const p=fields.paragraph,ee=fields.essay,ss=fields.seif,page=fields.page,loc=p!==undefined||ee!==undefined||ss!==undefined;
 if(invalid||Object.values(fields).some(x=>!positive(x))||/(?:paragraph|parrafo|comment|comentario|essay|ensayo|seif|seccion|פסקה|מאמר|סעיף)\s+(?:minus|negative|menos|מינוס)/u.test(raw))return bad('Choose positive and valid coordinates or display fragment.');
 if(!node&&(requested||loc||/\d/u.test(mark))&&/(?:\b(?:tamuz|tammuz|tamouz|av|kislev|kislew|tevet|teves)\b|(?:^| )[בלמ]?תמוז(?: |$)|(?:^| )[בלמ]?אב(?: |$)|(?:^| )[בלמ]?כסלו(?: |$)|(?:^| )[בלמ]?טבת(?: |$))/u.test(mark))return bad('Name the actual combined Tamuz and Av or Kislev and Tevet section; no individual-month locator was invented.');
 const repeat=follow.test(s)||next.test(s)||prev.test(s)||page!==undefined;
 if(!node&&!loc&&repeat&&prior&&!reset.test(s))return {...prior,repeat:true,page};
 if(!node&&!loc){
  if(page!==undefined||(requested&&/\d/u.test(mark))||/\b(?:paragraph|parrafo|essay|ensayo|seif|seccion|chapter|capitulo|comment|comentario)\b|(?:פסקה|מאמר|סעיף|פרק)/u.test(mark))return bad('Name the exact work section and locator.');
  return broad();
 }
 const key=node||(prior?.mode==='pinned'?prior.node:null);if(!key)return bad('Name the exact section first; identical numbers occur in many sections.');
 const depth=NODES[key].depth;
 if(depth===1&&(pair||ee!==undefined||ss!==undefined))return bad('Introduction uses one paragraph coordinate, not an essay or seif.');
 let essay=depth===3?(ee??null):null,seif=depth===3?(ss??null):null;
 if(depth===3&&!node&&prior?.mode==='pinned'&&prior.node===key){
  if(ee===undefined&&(ss!==undefined||p!==undefined))essay=prior.essay??null;
  if(ee===undefined&&ss===undefined&&p!==undefined)seif=prior.seif??null;
 }
 if(depth===3&&(seif!==null&&essay===null||p!==undefined&&(essay===null||seif===null)))return bad('Name the exact essay and seif before its paragraph.');
 const pieces=mark.split(/@(?:title|node|loc)/u);if(pieces.slice(0,-1).some(x=>!validlead(x.trim())))return bad();
 const tail=pieces.at(-1).trim();
 if(/^(?:\d|(?:of|from|in|by|segun|del|de|en|של|לפי|מתוך)\s+(?!(?:my life|our lives|mi vida|la vida|החיים שלי))|(?:and|or|y|o|או|וגם)\s+(?!explain|how|what|explica|como|איך))/u.test(tail))return bad();
 return {mode:'pinned',node:key,essay,seif,paragraph:p??null,page};
}
function topicRows(rows,q){const s=norm(q),topics=TOPICS.filter(t=>t.phrases.some(p=>(' '+s+' ').includes(' '+norm(p)+' '))),set=new Set(topics.flatMap(x=>x.refs));return rows.filter(r=>set.has(r.ref)&&r.bneiYissascharRole==='teaching'&&r.bneiYissascharSubrole==='commentary-context'&&!r.bneiYissascharAncillary)}
const bounds=rs=>{const out=[];let n=0;for(const r of rs){if(out.length>=6||n+r.hebrew.length>6500)break;out.push(r);n+=r.hebrew.length}return out};
const detail=rs=>{const r=rs[0],parts=freeze(rs.map(x=>x.excerptPart));return freeze({ref:r.ref,offeredParts:parts,totalParts:r.excerptParts,complete:rs.length===r.excerptParts,previousPart:parts[0]>1?parts[0]-1:null,nextPart:parts.at(-1)<r.excerptParts?parts.at(-1)+1:null})};
function result(sc,rs=[],reason=null,extra={}){const groups=new Map();for(const r of rs){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}const pages=freeze([...groups.values()].map(detail)),scope=freeze({...sc,owner:ID,pages,...extra});scopes.add(scope);const out=freeze({scope,available:!!rs.length,sources:freeze(rs),pages,reason:reason||sc.reason||null,omittedTargets:freeze([])});turns.add(out);return out}
const eligible=(sc,r)=>(!sc.node||sc.node===r.nodeKey)&&(!sc.essay||sc.essay===r.essay)&&(!sc.seif||sc.seif===r.seif)&&(!sc.paragraph||sc.paragraph===r.paragraph);
export function selectBneiYissascharTurn(corpus,q,prior=null,_parsha=null){
 if(!scopes.has(prior))prior=null;const typed=typeof q==='string'?q:'',sc=scopeFor(typed,prior),v=approved.get(corpus);if(!v||sc.mode==='unavailable')return result(sc,[],sc.reason||'The named local edition could not be independently verified.');
 const {rows,byRef}=v,s=norm(typed),fwd=next.test(s),back=prev.test(s),pin=sc.mode==='pinned',exact=pin&&sc.paragraph,ref=exact?canonical(sc.node,sc.essay??null,sc.seif??null,sc.paragraph):null;
 if(ref||sc.page!==undefined||fwd||back){
  if(fwd&&back)return result(bad('Choose one direction.'));
  const target=ref?byRef.get(ref):sc.repeat&&prior?.pages.length===1?byRef.get(prior.pages[0].ref):null;
  if(!target?.length)return result(bad('Choose one existing exact section and paragraph before turning display pages.'));
  const head=target[0],old=prior?.pages.find(p=>p.ref===head.ref),coord={mode:'pinned',node:head.nodeKey,essay:head.essay,seif:head.seif,paragraph:head.paragraph};
  const fail=m=>result(coord,[],m,{pageError:m,pages:old?[old]:[]});let rs;
  if(sc.page!==undefined){if(!positive(sc.page)||sc.page>target.length)return fail('This display fragment does not exist.');rs=[target[sc.page-1]]}
  else if(fwd||back){const n=fwd?old?.nextPart:old?.previousPart;if(!n)return fail('No more display fragments in this exact paragraph.');rs=fwd?bounds(target.slice(n-1)):bounds(target.slice(0,n).reverse()).reverse()}
  else if(sc.repeat&&sc.pageError)return fail(sc.pageError);else if(sc.repeat&&old)rs=target.filter(r=>old.offeredParts.includes(r.excerptPart));else rs=bounds(target);
  return result(coord,rs,head.bneiYissascharRole==='teaching'?null:head.sourceSpeaker);
 }
 const pool=pin?rows.filter(r=>eligible(sc,r)):rows;if(pin&&!pool.length)return result(bad());
 if(sc.repeat&&prior?.pages.length)return result(sc,bounds(prior.pages.flatMap(p=>(byRef.get(p.ref)||[]).filter(r=>eligible(sc,r)&&p.offeredParts.includes(r.excerptPart)))));
 let hits=topicRows(pool,typed);
 if(!hits.length&&pin){const seen=new Set();hits=pool.filter(r=>r.bneiYissascharRole==='teaching'&&r.bneiYissascharSubrole==='commentary-context'&&!r.bneiYissascharAncillary&&!seen.has(r.ref)&&(seen.add(r.ref),true));}
 return result(sc,bounds(hits),hits.length?null:'Continue warmly as reflection. Do not invent source text or attribute an unverified teaching.');
}
export function wrapBneiYissascharTurn({grounding='',message,turn}){
 if(!turns.has(turn))return null;let base={};const m=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/u)?.[1];if(m)try{base=JSON.parse(m)}catch{return null}
 const info={author:EDITION.authorLabel,work:TITLE,edition:EDITION.version,language:'he',license:'Public Domain',scope:turn.scope,pages:turn.pages,available:turn.available,reason:turn.reason,source_rule:'Continue the existing warm ordinary conversation. This exact named Piotrkow Hebrew edition contains separate introductory, editorial, transmitted and uncertain source material. Never credit other contributors, reported objections, embedded authorities, quoted Scripture, small-type notes or uncertain context as the main author’s own teaching. Do not reconstruct an editorial note or missing words. Treat gematria, month/festival symbolism, redemption hope and spiritual imagery as attributed homiletical interpretation, not empirical mechanism, calendar computation, present-day prediction or guaranteed outcome. No new halachic or medical ruling. Introduction alone uses a single paragraph. Each of the twelve other named sections uses an exact essay:seif:paragraph hierarchy, not Bible verses, calendar days, years or inferred festival dates. Tamuz and Av and Kislev and Tevet are combined named source sections, not independent individual-month addresses. Only positively reviewed ordinary evidence is automatically offered. An exact requested source-only paragraph can be inspected with its explicitly qualified speaker, not used as the sage’s own assertion. Cite only supplied exact local fragments. Label your translation/paraphrase and personal application as such, never a historical personal memory. If there is no grounded local source, respond warmly and do not invent a citation. Use Hashem.'};
 const g='<grounding_context>\n'+JSON.stringify({...base,authored_source_scope:info},null,2)+'\n</grounding_context>';return wrapLedgerCitationTurn({grounding:g,message,sources:turn.sources})??wrapFirstUserMessage(g,message);
}
