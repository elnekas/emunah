// An explicitly selected authored edition. All references and Hebrew bytes are pinned.
const P='nefesh-hachaim', A='chaim-of-volozhin', W='nefesh-hachayim';
const S='28e0193fe845411745d6a79d58cc184b39c0aea2f35ce230f5344c0eab069e1c', E='c4813a1f0e3bbacea19210440f2306a07805855b21a69a7f6edda1080b1268ce';
const freeze=Object.freeze;
const meta=freeze({work:'Nefesh HaChayim',workHe:'נפש החיים',author:'Rabbi Chaim of Volozhin',personaId:P,authorId:A,version:'Vilna, 1874',language:'he',license:'Public Domain',versionSource:'http://www.toratemetfreeware.com/index.html?downloads',caution:'Original Hebrew edition; a statement quoted inside the work is not necessarily the author speaking.'});
const titles=new Set([W,'nefesh hachayim','nefesh hachaim','נפש החיים']);
const sections=freeze(['Gate I','Gate II','Gate III','Chapters','Gate IV']);
const number=v=>Number.isSafeInteger(v)&&v>0?v:typeof v==='string'&&/^[1-9][0-9]{0,2}$/u.test(v)?Number(v):null;
const hash=async b=>[...new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function parsePinned(bytes,digest){
 const copy=new Uint8Array(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes));
 if(await hash(copy)!==digest)throw Error('Wrong source or edition bytes');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(copy));
}
export function sliceOriginal(text){
 const tokens=[...text.matchAll(/\S+/gu)],windows=[];
 for(let start=0;start<tokens.length;){
  const from=tokens[start].index;let stop=start;
  while(stop<tokens.length&&stop-start<58&&tokens[stop].index+tokens[stop][0].length-from<=550)stop++;
  if(stop===start)throw Error('Indivisible oversized token');
  if(stop<tokens.length){
   if(tokens.length-stop<8)stop=Math.max(start+1,tokens.length-8);
   for(let alt=stop;alt>=start+30;alt--)if(/[.!?׃]$/u.test(tokens[alt-1][0])){stop=alt;break;}
  }
  const to=tokens[stop-1].index+tokens[stop-1][0].length;
  windows.push(freeze({text:text.slice(from,to),start:from,end:to}));start=stop;
 }
 return freeze(windows);
}
export async function readEdition(sourceBytes,editionBytes){
 const [source,edition]=await Promise.all([parsePinned(sourceBytes,S),parsePinned(editionBytes,E)]);
 if(edition.personaId!==P||edition.authorId!==A||edition.work!==meta.work||edition.editionTitle!==meta.version||edition.license!==meta.license||edition.editionSource!==meta.versionSource||
     !Array.isArray(source)||source.length!==825)throw Error('Edition mismatch');
 const index=new Map(),links=new Set(),ids=new Set(),records=new Map();
 for(const row of source){
  const {section,chapter,paragraph,he,ref,url,id}=row,idx=sections.indexOf(section);
  const key=idx+':'+chapter+':'+paragraph;
  if(idx<0||!Number.isInteger(chapter)||chapter<1||!Number.isInteger(paragraph)||paragraph<1||ref!==meta.work+', '+section+' '+chapter+':'+paragraph||
     typeof id!=='string'||!id||ids.has(id)||records.has(key)||links.has(url)||
     url!=='https://www.sefaria.org/Nefesh_HaChayim,_'+section.replaceAll(' ','_')+'.'+chapter+'.'+paragraph||
     typeof he!=='string'||!/[א-ת]/u.test(he)||/<[^<>]+>/u.test(he))throw Error('Inconsistent exact address or text');
  const windows=sliceOriginal(he);if(!windows.length)throw Error('Missing text');
  records.set(key,freeze({ref,key,section,sectionIndex:idx,chapter,paragraph,text:he,windows,url,id}));
  ids.add(id);links.add(url);
  if(!index.has(idx))index.set(idx,new Map());
  const group=index.get(idx);if(!group.has(chapter))group.set(chapter,[]);
  group.get(chapter).push(paragraph);
 }
 if(index.size!==sections.length)throw Error('Missing reviewed section');
 const knownSections=freeze(sections.map((key,idx)=>freeze({key,idx,chapters:freeze([...index.get(idx).keys()].sort((a,b)=>a-b))})));
 return freeze({meta,sections:knownSections,newSession(){
  let active=false,current=null,receipt=null,viewer=null,generation=0;
  const erase=()=>{current=null;receipt=null;++generation};
  const enter=input=>{
   const {mode,persona,account,session}=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
   erase();active=mode==='mefaresh'&&persona===P&&typeof account==='string'&&!!account.trim()&&typeof session==='string'&&!!session.trim();
   viewer=active?freeze({}):null;return viewer;
  };
  const select=(ticket,request={})=>{
   if(!active||!ticket||ticket!==viewer)return freeze({status:'unavailable'});
   erase();if(!request||typeof request!=='object'||Array.isArray(request))return freeze({status:'invalid-reference'});
   if(request.author!==A||typeof request.work!=='string'||!titles.has(request.work.trim().toLowerCase().replace(/\s+/gu,' ')))return freeze({status:'choose-work'});
   const idx=sections.indexOf(request.section);if(idx<0){
    return request.section==null&&request.chapter==null&&request.paragraph==null?freeze({status:'choose-section',sections:knownSections}):freeze({status:'invalid-reference'});
   }
   const group=index.get(idx),chapters=knownSections[idx].chapters;
   if(request.chapter==null&&request.paragraph==null)return freeze({status:'choose-chapter',chapters});
   const c=number(request.chapter);if(!c||!group.has(c))return freeze({status:'invalid-reference'});
   const paragraphs=freeze([...group.get(c)].sort((a,b)=>a-b));
   if(request.paragraph==null)return freeze({status:'choose-paragraph',options:paragraphs});
   const p=number(request.paragraph),row=records.get(idx+':'+c+':'+p);if(!row)return freeze({status:'invalid-reference'});
   const n=request.window===undefined?1:number(request.window);if(!n||n>row.windows.length)return freeze({status:'invalid-window'});
   const w=row.windows[n-1],studyEligible=row.id!=='work-0de0e69bb405b1299f20'&&/(?:^|(?<=\s))(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+(?=\s|$)/u.test(w.text);
   current=freeze({studyEligible,id:P+':'+W+':he-pd:'+idx+':'+c+':'+p+':w'+n,ref:row.ref,section:row.section,sectionIndex:idx,chapter:c,paragraph:p,window:n,windowCount:row.windows.length,url:row.url,...w,meta});
   return freeze({status:'reading',reading:current,chapters,paragraphs});
  };
  const submit=(ticket,reading,userAction)=>{
   if(!active||!ticket||ticket!==viewer||!current||current!==reading||!current.studyEligible||userAction!=='explicit-study-submit')return null;
   return receipt=freeze({generation,offer:current});
  };
  const verify=(ticket,turn,id,phrase)=>{
   if(!active||!ticket||ticket!==viewer||!receipt||turn!==receipt||id!==current?.id||typeof phrase!=='string'||phrase.length>550)return null;
   const words=phrase.split(/\s+/u);if(phrase.trim()!==phrase||words.length<3||words.length>16||!words.every(w=>/[א-ת]/u.test(w))||/[<>\r\n]/u.test(phrase))return null;
   const body=current.text;
   let at=body.indexOf(phrase);
   while(at>=0){
    const before=at===0||/\s/u.test(body[at-1]),end=at+phrase.length,after=end===body.length||/\s/u.test(body[end]);
    if(before&&after)return freeze({id,ref:current.ref,url:current.url,quote:body.slice(at,end),begin:current.start+at,end:current.start+end,meta});
    at=body.indexOf(phrase,at+1);
   }return null;
  };
  return freeze({enter,select,submit,verify,leave(){erase();active=false;viewer=null;}});
 }});
}
