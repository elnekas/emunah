// Private, offline study-source adapter. No networking, UI injection, prompt generation or storage.
const P = 'rabbi-tzadok', A = 'tzadok-hakohen-of-lublin', W = 'resisei-layla';
const S = 'c9aa25ee94ce6c215e9e33cb1a99502a64524466ba8262f3964b9252a976f16e';
const E = 'a8d8845f066f63749d4da1b3e05a92bd169104e8913c4455e6dd401c57d1bf0a';
const normTitle = s => typeof s === 'string' ? s.trim().toLowerCase().replace(/\s+/gu, ' ') : '';
const titles = new Set([W,'resisei layla','רסיסי לילה']);
const freeze = Object.freeze;
const meta = freeze({work:'Resisei Layla',workHe:'רסיסי לילה',author:'Tzadok HaKohen of Lublin',personaId:P,authorId:A,version:"R' Zadok -- Resisei Layla",language:'he',license:'Public Domain',versionSource:'https://www.nli.org.il/he/books/NNL_ALEPH002015186',caution:'This wording occurs in the work. Passages may cite Scripture, the Sages, or another speaker; an exact match does not verify an interpretation or a personal recollection.'});
const number = v => Number.isSafeInteger(v) && v > 0 ? v : typeof v === 'string' && /^[1-9][0-9]{0,2}$/u.test(v) ? Number(v) : null;
const hash = async b => Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const slices = text => {
 const tokens=[...text.matchAll(/\S+/gu)];
 const windows=[];
 for(let start=0;start<tokens.length;){
  const from=tokens[start].index;let stop=start;
  while(stop<tokens.length&&stop-start<58&&tokens[stop].index+tokens[stop][0].length-from<=550)stop++;
  if(stop===start)throw Error('Oversized indivisible token');
  if(stop<tokens.length){
   // Prefer a sentence ending; where a dense section lacks one, retain enough words
   // after the break for context. We neither rewrite nor re-order any source words.
   if(tokens.length-stop<8)stop=Math.max(start+1,tokens.length-8);
   for(let alt=stop;alt>=start+30;alt--){
    if(/[.!?׃]$/u.test(tokens[alt-1][0])){stop=alt;break;}
   }
  }
  const to=tokens[stop-1].index+tokens[stop-1][0].length;
  windows.push(freeze({text:text.slice(from,to),start:from,end:to}));start=stop;
 }
 return freeze(windows);
};
async function parsePinned(bytes,digest){
 // Copy the bytes before the asynchronous hash: caller cannot mutate them between verify and parse.
 const copy=new Uint8Array(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes));
 if(await hash(copy)!==digest)throw Error('Wrong source or edition bytes');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(copy));
}
export async function readEdition(sourceBytes, editionBytes){
 const [source,edition]=await Promise.all([parsePinned(sourceBytes,S),parsePinned(editionBytes,E)]);
 if(edition.authorId!==A||edition.personaId!==P||edition.editionTitle!==meta.version||edition.license!==meta.license||edition.work!==meta.work||
    edition.paragraphsByChapter.length!==58||source.length!==149)throw Error('Edition mismatch');
 const records=new Map(),byChapter=[];
 for(let c=1,idx=0;c<=58;c++){
  const chapter=[];
  for(let p=1;p<=edition.paragraphsByChapter[c-1];p++,idx++){
   const row=source[idx],ref=meta.work+' '+c+':'+p,key=P+':'+W+':he-pd:'+c+':'+p;
   if(row.ref!==ref||row.key!==key||row.chapter!==c||row.paragraph!==p||row.url!=='https://www.sefaria.org/Resisei_Layla.'+c+'.'+p)throw Error('Inconsistent address');
   // All markup belongs to the exact pinned edition; drop *only* its two styling tags.
   // Rendering must go through a text node/textContent, not innerHTML.
   const text=row.he.replace(/<\/?(?:b|small)>/gu,'');
   if(/<[^<>]+>/u.test(text)||!/[א-ת]/u.test(text))throw Error('Unexpected markup or missing text');
   const windows=slices(text);
   records.set(ref,freeze({ref,key,chapter:c,paragraph:p,text,windows,url:row.url}));
   chapter.push(freeze({ref,chapter:c,paragraph:p,windows:windows.length}));
  }
  byChapter.push(freeze(chapter));
 }
 if(records.size!==149)throw Error('Missing rows');
 // Each mounted view owns its own scope and valid turn. No shared mutable history.
 return freeze({
  meta,
  newSession(){
   let active=false,current=null,receipt=null,viewer=null,generation=0;
   const erase=()=>{current=null;receipt=null;++generation};
   const enter=(input)=>{
    const {mode,persona,account,session}=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
    erase();active=mode==='mefaresh'&&persona===P&&typeof account==='string'&&!!account.trim()&&typeof session==='string'&&!!session.trim();
    viewer=active?freeze({}):null;return viewer;
   };
   const scope=(ticket,request={})=>{
    if(!active||!ticket||ticket!==viewer)return freeze({status:'unavailable'});
    erase();
    if(!request||typeof request!=='object'||Array.isArray(request))return freeze({status:'invalid-reference'});
    if(request.author!==A||!titles.has(normTitle(request.work)))return freeze({status:'choose-work'});
    if(request.chapter==null&&request.paragraph==null)return freeze({status:'choose-chapter',count:byChapter.length});
    const c=number(request.chapter);
    if(c==null||c>58)return freeze({status:'invalid-reference'});
    if(request.paragraph==null)return freeze({status:'choose-paragraph',options:byChapter[c-1]});
    const p=number(request.paragraph),row=records.get(meta.work+' '+c+':'+p);
    if(!p||!row)return freeze({status:'invalid-reference'});
    const n=request.window===undefined?1:number(request.window);
    if(!n||n>row.windows.length)return freeze({status:'invalid-window'});
    const w=row.windows[n-1],studyEligible=/(?:^|(?<=\s))(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+(?=\s|$)/u.test(w.text);
    current=freeze({studyEligible,id:row.key+':w'+n,ref:row.ref,chapter:c,paragraph:p,window:n,windowCount:row.windows.length,url:row.url,...w,meta});
    return freeze({status:'reading',reading:current});
   };
   const submit=(ticket,reading,userAction)=>{
    if(!active||!ticket||ticket!==viewer||!current||current!==reading||!current.studyEligible||userAction!=='explicit-study-submit')return null;
    // No chat message is constructed or sent here. The owner must make the separate study request.
    receipt=freeze({generation,offer:current});return receipt;
   };
   const verify=(ticket,turn,id,phrase)=>{
    if(!active||!ticket||ticket!==viewer||!receipt||turn!==receipt||id!==current?.id||typeof phrase!=='string'||phrase.length>550)return null;
    const words=phrase.split(/\s+/u);
    if(phrase.trim()!==phrase||words.length<3||words.length>16||!words.every(w=>/[א-ת]/u.test(w))||/[<>\r\n]/u.test(phrase))return null;
    const body=current.text;
    let at=body.indexOf(phrase);
    while(at>=0){
     const before=at===0||/\s/u.test(body[at-1]);
     const end=at+phrase.length,after=end===body.length||/\s/u.test(body[end]);
     if(before&&after)return freeze({id,ref:current.ref,url:current.url,quote:body.slice(at,end),begin:current.start+at,end:current.start+end,meta});
     at=body.indexOf(phrase,at+1);
    }
    return null;
   };
   return freeze({enter,select:scope,submit,verify,leave(){erase();active=false;viewer=null;}});
  }
 });
}
