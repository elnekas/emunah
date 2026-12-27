import {isReviewedYaakovComment} from './yaakov-boundary.mjs';
import {isReviewedAharonComment,isReviewedHillel} from './aharon-boundary.mjs';
import {isReviewedNoachComment} from './noach-boundary.mjs';
import {isReviewedYehudahComment} from './yehudah-boundary.mjs';
import {isReviewedYehoshuaComment} from './yehoshua-boundary.mjs';
// Offline integration reference: only the reviewed additive character overlays.
// Never replace native seeds or original chat execution; no network request.
const allowedRights=new Set(['Public Domain','CC0']);
// Canonical Masoretic ordering. No fuzzy title/chapter parsing; a well-formed key
// is not authority: it must also occur in the independently pinned scope asset.
const bookIndex=new Map(['Genesis','Exodus','Leviticus','Numbers','Deuteronomy'].map((b,i)=>[b,i]));
const validRef=/^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy) ([1-9][0-9]{0,2}):([1-9][0-9]{0,2})$/u;
const parse=ref=>{
 if(typeof ref!=='string')return null;
 const m=validRef.exec(ref);
 return m&&m[0]===ref?bookIndex.get(m[1])*1_000_000+Number(m[2])*1000+Number(m[3]):null;
};
const clean=s=>typeof s==='string'&&s.trim()&&!/<\/?[A-Za-z][^>]*>/u.test(s);
const coord=s=>String(s).normalize('NFC').replace(/\s+/gu,' ').trim();
const freezeCopy=value=>{if(value&&typeof value==='object'){const out=Array.isArray(value)?value.map(freezeCopy):Object.fromEntries(Object.entries(value).map(([k,v])=>[k,freezeCopy(v)]));return Object.freeze(out);}return value;};
const BUNDLE_PAIRS=[['yitzchak','Rashi on Genesis 22:8:1','Rashi on Genesis 22:8:2'],['rachel','Or HaChaim on Genesis 30:22:1','Or HaChaim on Genesis 30:22:2']];
export function createVerseAwareOverlay({scope,overlays}){
 const ranges=new Map();
 for(const {stage,start,end} of scope.stageRanges){
  const a=parse(start),b=parse(end);
  if(!Number.isInteger(stage)||stage<1||ranges.has(stage)||a===null||b===null||a>b||
      Math.floor(a/1_000_000)!==Math.floor(b/1_000_000))throw Error('Invalid canonical stage range');
  ranges.set(stage,[a,b]);
 }
 const known=new Set(scope.knownCanonicalCursors);
 if(known.size!==scope.knownCanonicalCursors.length||[...known].some(x=>parse(x)===null))throw Error('Invalid canonical cursor list');
 const perPersonaKnown=new Map(Object.entries(scope.personaAdditionalCursors||{}).map(([id,refs])=>{
  if(!Array.isArray(refs)||refs.some(v=>parse(v)===null||known.has(v)))throw Error('Invalid persona cursor extension');
  return [id,new Set(refs)];
 }));
 const knownFor=(id,ref)=>known.has(ref)||perPersonaKnown.get(id)?.has(ref)===true;
 const generationEndBefore=new Map(Object.entries(scope.generationEndBefore||{}).map(([id,ref])=>{if(!known.has(ref))throw Error("Invalid generation cutoff");return [id,parse(ref)];}));
 const personaWindows=new Map(Object.entries(scope.personaCursorWindows||{}).map(([id,windows])=>[id,windows.map(r=>{
  const start=parse(r.start),end=parse(r.end),range=ranges.get(r.stage);
  // The newly verified Genesis 30:19 is granted to Leah only.
  if(!range||!knownFor(id,r.start)||!knownFor(id,r.end)||start===null||end===null||start>end||start<range[0]||end>range[1])throw Error('Invalid reviewed episode window');
  return {stage:r.stage,start,end};
 })]));
 const sameStageOnly=new Set(scope.sameStageOnly||[]);
 const records=new Map(),byPersona=new Map();
 // The host must verify file and original-source hashes before calling. Reject malformed/schema-crossed input.
 for(const {personaId,entries,relatedReadings=[]} of overlays){
  if(typeof personaId!=='string'||byPersona.has(personaId)||!Array.isArray(entries))throw Error('Duplicate or invalid overlay');
  const rows=[];byPersona.set(personaId,rows);
  for(const e of entries){
   if(!clean(e.id)||records.has(e.id)||e.personaIds?.length!==1||e.personaIds[0]!==personaId||
    e.kind!=='commentary'||e.evidenceRole!=='attributed-interpretation'||!allowedRights.has(e.license)||
    !clean(e.hebrew)||[...e.hebrew].length>3600||!clean(e.voiceBoundary)||
    !clean(e.authorId)||!clean(e.author)||!clean(e.version)||!clean(e.versionSource)||!clean(e.canonicalRef)||
    !(personaId==='aharon'?isReviewedAharonComment(e):personaId==='yehoshua'?isReviewedYehoshuaComment(e):personaId==='yehudah'?isReviewedYehudahComment(e):personaId==='noach'?isReviewedNoachComment(e):personaId==='yaakov'?isReviewedYaakovComment(e):e.candidatePolicy?.includes('requires-verse-aware-scope'))||
    !['source-panel-only','display-and-attributed-context'].includes(e.usePolicy)||
    !knownFor(personaId,e.verseRef)||!knownFor(personaId,e.earliestVerseRef)||
    parse(e.earliestVerseRef)<parse(e.verseRef)||
    !Number.isInteger(e.excerptPart)||!Number.isInteger(e.excerptParts)||e.excerptPart<1||e.excerptPart>e.excerptParts||
    !/^https:\/\/www\.sefaria\.org\//.test(e.url)||!e.origin?.id||!e.origin?.textSha256)
      throw Error('Unsafe or malformed reviewed overlay');
   const stage=e.parshaIds?.length===1&&e.parshaIds[0],r=ranges.get(stage);
   const sourceAt=parse(e.verseRef),availableAt=parse(e.earliestVerseRef);
   // Miriam's retrospectively associated rows outside her native Torah episode
   // windows are browse-only. Never relax stage/earliest bounds for such rows.
   if(!r||!personaWindows.has(personaId)||sourceAt<r[0]||sourceAt>r[1]||availableAt>r[1]||
      (e.browseOnlyWholeLife===true
        ? (!['miriam','aharon','yehoshua','yehudah','noach','yaakov'].includes(personaId)||e.usePolicy!=='source-panel-only')
        : !personaWindows.get(personaId).some(w=>w.stage===stage&&sourceAt>=w.start&&sourceAt<=w.end&&availableAt<=w.end)))
     throw Error('Wrong verse/stage or unreviewed character episode');
   if((e.crossIdentification||e.sourceSpeaker&&e.sourceSpeaker!==personaId)&&e.usePolicy!=='source-panel-only')throw Error('Indirect identification or other speaker cannot enter generation');

   // Only current known overlays: recipient-specific source cannot spill into another persona.
   if(e.sourceRecipient&&e.sourceRecipient!==personaId&&e.usePolicy!=='source-panel-only')throw Error('Wrong source recipient for generation');
   if(generationEndBefore.has(personaId)&&parse(e.earliestVerseRef)>=generationEndBefore.get(personaId)&&e.usePolicy!=='source-panel-only')throw Error('Posthumous source cannot be generation context');
   const stored=freezeCopy(e);
   rows.push(stored);records.set(stored.id,stored);
  }
  // These two new profile shelves contain paired retrospective readings. Do
  // not expose an incomplete source asset as if only a single view survived.
  if(sameStageOnly.has(personaId))for(const row of rows){
   for(const field of ['alternativeTo','relatedDisagreement'])if(row[field]!==undefined){
    const refs=row[field];
    if(row.usePolicy!=='source-panel-only'||!Array.isArray(refs)||!refs.length||
     refs.some(ref=>ref===row.canonicalRef||!rows.some(other=>other.canonicalRef===ref&&other.usePolicy==='source-panel-only'&&
       other.verseRef===row.verseRef&&other.earliestVerseRef===row.earliestVerseRef&&other[field]?.includes(row.canonicalRef))))
      throw Error('Incomplete reviewed alternative pair');
   }
  }
  if(!Array.isArray(relatedReadings)||relatedReadings.length>(personaId==='aharon'?1:0))throw Error('Invalid topical reading count');
  for(const row of relatedReadings) {
    if(records.has(row.id)||!isReviewedHillel(row,rows))throw Error('Invalid thematic source');
    const stored=freezeCopy(row); rows.push(stored); records.set(stored.id,stored);
  }
  // Verify the complete edition excerpt windows, not arbitrary partial segments.
  const groups=new Map();
  for(const e of rows){const k=e.canonicalRef+'|'+e.authorId+'|'+e.version;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e);}
  for(const g of groups.values()){
   const expected=g[0].excerptParts;
   if(g.length!==expected||new Set(g.map(x=>x.excerptPart)).size!==expected||g.some(x=>x.excerptParts!==expected))throw Error('Incomplete reviewed source windows');
  }
 }
 function cursorValue(stage,cursor,personaId){
  const r=ranges.get(stage),v=parse(cursor);return r&&v!==null&&knownFor(personaId,cursor)&&v>=r[0]&&v<=r[1]?v:null;
 }
 // No automatic whole-life generation. In source panel, an explicit full-life request may
 // browse retrospective quotations as commentary. A missing/invalid in-scene cursor supplies no new facts.
 function select({mode,id,stage,cursor,purpose='generation',wholeLife=false}={}){
  if(mode!=='character'||!byPersona.has(id)||!['generation','panel'].includes(purpose))return [];
  // The captured native reader has no verified old-shelf identification
  // companion. Hold any crossIdentification, even from retrospective browse:
  // Exodus 2:4 itself says “his sister”, and the selected Netziv does not name her.
  const rows=byPersona.get(id).filter(e=>!e.crossIdentification);
  if(purpose==='panel'&&wholeLife===true)return [...rows];
  const v=cursorValue(stage,cursor,id);
  if(v===null||!personaWindows.get(id)?.some(w=>w.stage===stage&&v>=w.start&&v<=w.end))return [];
  // A death verse may still be browsed as an attributed source, but cannot
  // supply newly reviewed in-scene voice context at or after that cutoff.
  if(purpose==='generation'&&generationEndBefore.has(id)&&v>=generationEndBefore.get(id))return [];
  return rows.filter(e=>!e.browseOnlyWholeLife&&(!['aharon','yehoshua','yehudah','noach','yaakov'].includes(id)||e.verseRef===cursor)&&(sameStageOnly.has(id)?e.parshaIds[0]===stage:e.parshaIds[0]<=stage)&&parse(e.earliestVerseRef)<=v&&
   (purpose==='panel'||e.usePolicy==='display-and-attributed-context'));
 }
 function offer(params,rankedIds,{maxEntries=6,maxChars=6500}={}){
  if(!Array.isArray(rankedIds)||!Number.isInteger(maxEntries)||!Number.isInteger(maxChars)||maxEntries<1||maxEntries>6||maxChars<1||maxChars>6500)return [];
  const allowed=new Map(select({...params,purpose:'generation',wholeLife:false}).map(e=>[e.id,e]));
  // Supply every excerpt window for a selected canonical source. Some adjacent Rashi comments require
  // atomic paired delivery; if not eligible together or no budget, skip both.
  const refs=e=> {
   const p=BUNDLE_PAIRS.find(x=>x[0]===params.id&&x.slice(1).includes(e.canonicalRef));
   return p?p.slice(1):[e.canonicalRef];
  };
  const out=new Map();let chars=0;
  for(const id of rankedIds){
   const row=allowed.get(id);if(!row||out.has(id))continue;
   const namedRefs=refs(row);
   const group=[...allowed.values()].filter(e=>e.authorId===row.authorId&&e.version===row.version&&namedRefs.includes(e.canonicalRef));
   const needed=group.filter(e=>!out.has(e.id));
   if(!namedRefs.every(r=>group.some(e=>e.canonicalRef===r))||
    group.some(e=>group.filter(x=>x.canonicalRef===e.canonicalRef).length!==e.excerptParts)||
    needed.length+out.size>maxEntries||chars+needed.reduce((n,e)=>n+[...e.hebrew].length,0)>maxChars)continue;
   for(const e of needed.sort((a,b)=>parse(a.verseRef)-parse(b.verseRef)||a.canonicalRef.localeCompare(b.canonicalRef)||a.excerptPart-b.excerptPart)){out.set(e.id,e);chars+=[...e.hebrew].length;}
  }
  return [...out.values()];
 }
 // Stateful turn binding for the host bridge. Every role/cursor change revokes previous citation IDs.
 let current=null,currentTurn=null,offered=new Map(),issued=false;
 function enter(params){
  current=Object.freeze({mode:params?.mode,id:params?.id,stage:params?.stage,cursor:params?.cursor});
  currentTurn=null;offered.clear();issued=false;return current;
 }
 function beginTurn(scopeToken){
  if(scopeToken!==current||!scopeToken)return null;
  currentTurn=Object.freeze({scope:current});offered.clear();issued=false;return currentTurn;
 }
 function offerTurn(token,rankedIds,budget){
  if(!token||token!==currentTurn||token.scope!==current||issued)return [];
  issued=true;offered=new Map(offer(token.scope,rankedIds,budget).map(e=>[e.id,e]));
  return [...offered.values()];
 }
 // Exact quote only from this actual offer, not recomputed ranking, requested IDs, or panel-only records.
 function citation(token,sourceId,quote){
  if(!token||token!==currentTurn||token.scope!==current)return null;
  const e=offered.get(sourceId),q=coord(quote??'');
  if(!e||q.length<4||!/[א-ת]/u.test(q)||!coord(e.hebrew).includes(q))return null;
  return {...e,quoted:q};
 }
 function panel(scopeToken,{wholeLife=false}={}){
  return scopeToken===current&&scopeToken?select({...scopeToken,purpose:'panel',wholeLife}):[];
 }
 return {select,offer,enter,beginTurn,offerTurn,citation,panel,cursorValue};
}

// Usage: expected digests must come from a trusted build-time manifest, never from a
// visitor or the artifact being checked. SHA-256 check includes exact asset bytes.
export async function createVerifiedVerseAwareOverlay({scopeBytes,scopeSha256,shelves,subtle=globalThis.crypto?.subtle}){
 if(!subtle)throw Error('Cryptographic verification unavailable');
 const decode=async (buf,expected)=>{
  if(!(buf instanceof Uint8Array)||!buf.byteLength||!(/^[a-f0-9]{64}$/).test(expected))throw Error('Unpinned overlay asset');
  const bytes=buf.slice(),actual=Array.from(new Uint8Array(await subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(actual!==expected)throw Error('Reviewed source asset digest mismatch');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 };
 const scope=await decode(scopeBytes,scopeSha256), overlays=[];
 for(const sh of shelves){
  const d=await decode(sh.overlayBytes,sh.overlaySha256);
  if(d.version!==1||!Array.isArray(d.entries))throw Error('Unexpected reviewed overlay artifact');
  overlays.push({personaId:sh.personaId,entries:d.entries,relatedReadings:d.relatedReadings});
 }
 return createVerseAwareOverlay({scope,overlays});
}
