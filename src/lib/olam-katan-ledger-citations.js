const ID = /^[a-z0-9][a-z0-9-]{3,59}$/;
const SAFE_LICENSES = new Set(['Public Domain','CC0','CC-BY-SA']);
const KINDS = new Set(['torah','commentary','work']);
const LEDGER_PATHS=[
  '/olam-katan/ledger-source-citations.json',
  '/olam-katan/ledger-source-citations-ancestral.json',
  '/olam-katan/ledger-source-citations-moshe.json',
  '/olam-katan/ledger-source-citations-teachers.json',
];
const CAP=6;
const MAX_HEBREW_CHARS_PER_TURN=6500;
let ledgerPromise = null;

function safeSefaria(url) {
  try {
    const u=new URL(url);
    return u.protocol==='https:' && ['www.sefaria.org','sefaria.org'].includes(u.hostname) &&
      !u.username && !u.password && !u.port && u.pathname!=='/' && !u.search && !u.hash;
  } catch { return false; }
}
export function parseLedgerSources(doc) {
  if(doc?.version!==1 || !Array.isArray(doc.entries)) return [];
  const used=new Set();
  const out=[];
  for(const s of doc.entries) {
    if(!s || !ID.test(s.id??'') || used.has(s.id) || !Array.isArray(s.personaIds) || !s.personaIds.length ||
      s.personaIds.some(id=>typeof id!=='string'||!ID.test(id)) || !Array.isArray(s.parshaIds) ||
      s.parshaIds.some(id=>!Number.isInteger(id)||id<1||id>54) || !KINDS.has(s.kind) ||
      (s.kind!=='torah' && (typeof s.author!=='string'||!s.author.trim())) ||
      !SAFE_LICENSES.has(s.license) || typeof s.version!=='string' || !s.version.trim() ||
      typeof s.ref!=='string'||!s.ref.trim()|| !safeSefaria(s.url) || typeof s.hebrew!=='string' ||
      !/[\u05d0-\u05ea]/u.test(s.hebrew) || s.hebrew.length>3600 || /<[^>]*>/u.test(s.hebrew)) continue;
    used.add(s.id);
    const keywords=Array.isArray(s.keywords)?s.keywords.filter(k=>typeof k==='string'&&k.length<=120).slice(0,40):[];
    out.push({...s,keywords});
  }
  return out;
}
export function mergeLedgerSources(documents) {
  // Stable IDs from earlier shelves win so existing chat annotations stay valid.
  const byId=new Map();
  const byExact=new Map();
  for(const document of documents) for(const s of parseLedgerSources(document)) {
    if(byId.has(s.id)) continue;
    const key=JSON.stringify([s.ref,s.version,s.hebrew]);
    const old=byExact.get(key);
    if(old) {
      old.personaIds=[...new Set([...old.personaIds,...s.personaIds])];
      old.parshaIds=[...new Set([...old.parshaIds,...s.parshaIds])];
      old.keywords=[...new Set([...(old.keywords??[]),...(s.keywords??[])])];
      byId.set(s.id,old);
      continue;
    }
    const row={...s};
    byId.set(s.id,row);
    byExact.set(key,row);
  }
  return [...byExact.values()];
}

async function readShelf(path) {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),1800);
  try {
    const r=await fetch(path,{signal:controller.signal});
    return r.ok?await r.json():null;
  } catch { return null; }
  finally { clearTimeout(timer); }
}
export function loadLedgerSources() {
  if(!ledgerPromise) {
    ledgerPromise=Promise.all(LEDGER_PATHS.map(readShelf)).then(documents=>{
      const shelf=mergeLedgerSources(documents);
      if(!shelf.length)ledgerPromise=null;
      return shelf;
    });
  }
  return ledgerPromise;
}

const normalize=(t='')=>String(t).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[’'"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const LIFE=/\b(greatest|biggest|proudest|achievement|accomplishment|regret|your life|looking back|whole life|how did you grow|mayor logro|arrepentimiento|vida entera)\b|הישג|חרטה|בחייך|במבט לאחור/iu;
const SCENE=/\b(so far|by now|at this stage|in this parsha|here in the story|without spoilers|en esta parasha|hasta ahora)\b|בפרשה הזאת|בשלב הזה|בלי ספוילרים/u;
const tokens=t=>new Set(t.split(' ').filter(x=>x.length>2));
const intersects=(a,b)=>[...a].filter(x=>b.has(x)).length;
export function ledgerForPersona(entries, {figure,mode}) {
  const id=figure?.id;
  if(typeof id!=='string') return [];
  return entries.filter(s=>s.personaIds.includes(id) &&
    (mode==='character'||(mode==='mefaresh'&&normalize(s.author??'')===normalize(figure.name??id))));
}
export function selectLedgerSources(entries, {figure,mode,parsha,question}) {
  const q=normalize(question)
    .replace(/מיד (?:אחרי|לאחר)/gu,'$& immediately after')
    .replace(/(?:גילה|חשף) את זהותו/gu,'$& revelation')
    .replace(/(?:^| )ה(רמבן|רשי|ספורנו)(?= |$)/gu,' $1').trim();
  const all=ledgerForPersona(entries,{figure,mode});
  const expand=mode==='character'&& LIFE.test(q) && !SCENE.test(q);
  const active=Number(parsha?.id)||null;
  const scope=all.filter(s=>mode!=='character'||!active||expand||s.parshaIds.some(id=>id<=active));
  const words=tokens(q);

  const ranked=scope.map((s,i)=>{
    const original=normalize(s.hebrew);
    let score=intersects(words,tokens(original))*3;
    if(q.length>=5 && original.includes(q)) score+=15;
    for(const k of s.keywords??[]) {
      const key=normalize(k);
      if(key.length<3) continue;
      if((' '+q+' ').includes(' '+key+' ')) score+=9;
      else score+=intersects(words,tokens(key))*2;
    }
    const ref=normalize(s.ref.replace(/[:.]/g,' '));
    if(ref && (' '+q+' ').includes(' '+ref+' ')) score+=16;
    if(!expand && active && s.parshaIds.includes(active)) score+=3;
    return {s,score,i};
  }).sort((x,y)=>y.score-x.score||x.i-y.i);
  const chosen=[];
  let running=0;
  for(const {s} of ranked) {
    if(chosen.length===CAP) break;
    if(running+s.hebrew.length>MAX_HEBREW_CHARS_PER_TURN) continue;
    chosen.push(s);
    running+=s.hebrew.length;
  }
  return chosen;
}
const OFFER = '<ok_ledger_offer>';
const END = '</ok_ledger_offer>';
const markerInstructions='Read the actual words of the passages for this question. Explain a specific textual detail in character and append [[OK_SRC:its-source-id]] immediately after each supported point using only IDs from this turn’s shelf. The panel shows the source. A keyword match alone is not support. Separate interpretation or application from text. If none fits, seek relevant evidence and state any remaining gap rather than inventing a citation. For personal reflection or practical advice, answer normally in your existing voice, distinguishing interpretation from documented fact. Do not add invented references or pretend unsupported words are historical quotations.';
export function wrapLedgerCitationTurn({grounding='',message,sources}) {
  if(!sources.length) return null;
  const json=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];
  let existing={};
  if(json) {
    try { existing=JSON.parse(json); } catch { return null; }
  }
  const ids=sources.map(s=>s.id);
  const base={...existing,approved_source_shelf:sources.map(({id,ref,hebrew,kind,author,sourceSpeaker})=>({id,ref,hebrew,kind,author,...(sourceSpeaker?{sourceSpeaker}: {})}))};
  // Only public author/ref/text from the checked shelf enters grounding. The actual question remains unchanged.
  return '<grounding_context>\n'+JSON.stringify(base,null,2)+'\n</grounding_context>\n\n'+
    '<ok_citation_protocol>\n'+markerInstructions+'\n</ok_citation_protocol>\n'+OFFER+JSON.stringify(ids)+END+
    '\n\n<user_message>\n'+message+'\n</user_message>';
}

export function offeredLedgerIds(content) {
  if(typeof content!=='string'||!content.startsWith('<grounding_context>')) return [];
  const before=content.split('<user_message>',1)[0];
  const start=before.indexOf(OFFER), end=before.indexOf(END,start+OFFER.length);
  if(start<0||end<0) return [];
  try {
    const ids=JSON.parse(before.slice(start+OFFER.length,end));
    return Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&ID.test(id)).slice(0,CAP):[];
  } catch { return []; }
}
export function readLedgerCitationReply(content, allowedSources=[]) {
  if(typeof content!=='string') return {text:'',sources:[]};
  const allowed=new Map(allowedSources.map(s=>[s.id,s]));
  const ids=new Set();
  let body=content.replace(/\[\[OK_SRC\s*:\s*([^\]\r\n]*?)(?:\]\]|\](?=$)|$)/gimu,(match,id)=>{
    const clean=id.trim();
    if(match.endsWith(']]') && ID.test(clean) && allowed.has(clean)) ids.add(clean);
    return '';
  });
  // Suppress partially streamed notation too; the finished reply will restore any actual Markdown.
  const marker='[[OK_SRC:';
  for(let i=marker.length;i>=1;i--) {
    if(body.toUpperCase().endsWith(marker.slice(0,i))){body=body.slice(0,-i);break;}
  }
  body=body.replace(/<ok_(?:citation_protocol|ledger_offer)>[\s\S]*?(?:<\/ok_(?:citation_protocol|ledger_offer)>|$)/gimu,'');
  return {text:body.trim(),sources:[...ids].slice(0,CAP).map(id=>allowed.get(id))};
}

export function annotateLedgerMessages(messages, personaSources) {
  let allowed=[];
  const lookup=new Map(personaSources.map(s=>[s.id,s]));
  return messages.map(msg=>{
    if(msg.role==='user') {
      allowed=offeredLedgerIds(msg.content).flatMap(id=>lookup.has(id)?[lookup.get(id)]:[]);
      return {...msg,ledgerSources:[]};
    }
    const reply=readLedgerCitationReply(msg.content,allowed);
    return {...msg,content:reply.text,ledgerSources:reply.sources};
  });
}