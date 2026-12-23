// Private reference; integrates the existing native wrapper by dependency,
// never creates an agent, changes navigation, or calls an external service.
const CAP=6,CHARS=6500;
const count=s=>s.hebrew.length; // current native validator uses UTF-16 length
const safeId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{3,59}$/.test(id);
const exact=s=>JSON.stringify([s.ref,s.version,s.hebrew]);
const parseGrounding=s=>{
 if(!s)return {};
 const m=s.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/);
 if(!m)return null;
 try{const v=JSON.parse(m[1]);return v&&typeof v==='object'&&!Array.isArray(v)?v:null;}catch{return null;}
};
export function prepareNativeReviewedTurn({nativeWrap,nativeArgs,overlay,token,rankedIds,mode,personaId}){
 if(typeof nativeWrap!=='function')throw Error('Native wrapper required');
 const fallback=()=>({payload:nativeWrap(nativeArgs),sources:nativeArgs.sources,added:[],status:'native-seed-only'});
 const grounding=parseGrounding(nativeArgs.grounding);
 // Current app only passes parsha id, no true verse. An exact trusted cursor
 // must come from the actual host before token issuance. Absent/invalid cursor
 // (including direct query-string inference) does not activate this bridge.
 if(mode!=='character'||token?.scope?.mode!==mode||token.scope.id!==personaId||!grounding||!overlay?.offer||!overlay?.offerTurn)return fallback();
 // Native seed ranking remains the trusted baseline. Keep up to four native
 // entries, reserve up to two additions; all share native hard caps.
 const seeds=[],seenIds=new Set(),seenText=new Set();let used=0;
 for(const s of nativeArgs.sources){
  if(!safeId(s?.id)||typeof s.hebrew!=='string'||seenIds.has(s.id)||seenText.has(exact(s))||used+count(s)>CHARS||seeds.length===4)continue;
  seeds.push(s);seenIds.add(s.id);seenText.add(exact(s));used+=count(s);
 }
 const maxEntries=Math.min(2,CAP-seeds.length),maxChars=CHARS-used;
 if(maxEntries<1||maxChars<1)return fallback();
 // Preflight is pure. Only after the existing wrapper succeeds is the
 // offer issued. One irreversible offer per logical turn. An actual call must use this
 // token only; on retry the host must create a new turn token.
 const filtered=Array.isArray(rankedIds)?rankedIds:[];
 const offered=overlay.offer(token.scope,filtered,{maxEntries,maxChars});
 if(!offered.length)return fallback();
 // No role union between equal texts. If any offered bundle would collide
 // with a native source, keep the original native payload; never split it.
 if(offered.some(s=>seenIds.has(s.id)||seenText.has(exact(s))))return fallback();
 if(used+offered.reduce((n,s)=>n+count(s),0)>CHARS)return fallback();
 const sources=[...seeds,...offered];
 const boundaries=Object.fromEntries(offered.map(s=>[s.id,{
  role:'attributed-interpretation',
  author:s.author,
  source_recipient:s.sourceRecipient||null,
  exact_verse:s.verseRef,
  earliest_reviewed_verse:s.earliestVerseRef,
  guidance:s.voiceBoundary,
  interpretation_summary:s.reviewedClaim,
  alternate_readings:s.alternativeTo||[]
 }]));
 // Actual native wrapper serializes existing grounding then its exact shelf.
 // Keep source IDs/format unchanged, source attributions out of character
 // bubble, explicit caveat that the persona is an interpretive simulation.
 const reviewGrounding={...grounding,reviewed_source_boundaries:boundaries,
  reviewed_source_instruction:'These are attributed commentary, not the biblical character’s memories or verbatim words. Use the existing voice, distinguish a sourced fact from imagined reflection, and attach an optional existing source marker only if the point is supported. Never invent a source or use this as grounds to refuse a normal question.'};
 const payload=nativeWrap({...nativeArgs,grounding:'<grounding_context>\n'+JSON.stringify(reviewGrounding)+'\n</grounding_context>',sources});
 if(typeof payload!=='string')return fallback();
 const issued=overlay.offerTurn(token,filtered,{maxEntries,maxChars});
 if(issued.length!==offered.length||issued.some((s,i)=>s.id!==offered[i].id))return {payload:null,sources:[],added:[],status:'stale-or-used-turn'};
 return {payload,sources,added:issued,status:'reviewed-additions'};
}
