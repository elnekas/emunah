// Reference ONLY. The caller is a single mounted native DialogueChat, not URL/event/prompt input.
export function createNativeDialogueScope({overlay,nativeWrap,wire,offeredIds,readReply,annotateNative}){
 let epoch=null,hostKey=null,signature='',scopeToken=null,active=null,conversation=null,revision=0,serial=0,offers=new Map(),prepared=null,dispatched=false;
 const same=e=>!!e&&e===epoch;
 const current=r=>!!r&&r===active&&r.epoch===epoch;
 const identityOf=x=>Object.freeze({mode:x.mode,id:x.id,lang:x.lang,parshaId:x.parshaId??null,individual:x.individual===true,explicitSelection:x.explicitSelection===true});
 const supported=e=>e?.identity.mode==='character'&&e.identity.individual&&e.identity.explicitSelection;
 const freezeCopy=v=>v&&typeof v==='object'?Object.freeze(Array.isArray(v)?v.map(freezeCopy):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,freezeCopy(x)]))):v;
 function reset(identity,kind,selection=null){
  epoch=Object.freeze({number:++serial,identity,kind,selection:selection&&Object.freeze({...selection})});
  scopeToken=overlay.enter({mode:identity.mode,id:identity.id,stage:selection?.stage??null,cursor:selection?.cursor??null});
  active=null;conversation=null;revision=0;offers=new Map();prepared=null;dispatched=false;return epoch;
 }
 function enterHost(key,raw){
  if(!key||typeof key!=='object'||!raw||!['character','mefaresh'].includes(raw.mode)||!['en','es','he'].includes(raw.lang)||typeof raw.id!=='string'||!raw.id){close(epoch);return null}
  const identity=identityOf(raw),sig=JSON.stringify(identity);
  if(epoch&&key===hostKey&&sig===signature)return epoch;
  hostKey=key;signature=sig;return reset(identity,'native');
 }
 function browseLife(e){return same(e)&&supported(e)?overlay.panel(scopeToken,{wholeLife:true}):[]}
 function chooseStudy(e,sourceId){
  if(!same(e)||!supported(e))return null;
  const selected=browseLife(e).find(s=>s.id===sourceId&&s.usePolicy==='display-and-attributed-context');if(!selected)return null;
  const stage=selected.parshaIds[0],cursor=selected.earliestVerseRef;
  if(!overlay.select({mode:'character',id:e.identity.id,stage,cursor}).some(s=>s.id===selected.id))return null;
  return reset(e.identity,'study-passage',{stage,cursor,sourceId:selected.id,ref:selected.canonicalRef});
 }
 function returnNative(e){if(!same(e))return null;return e.kind==='native'?e:reset(e.identity,'native')}
 function begin(e){if(!same(e)||active)return null;active=Object.freeze({epoch:e,request:++serial});prepared=null;dispatched=false;return active}
 function bind(r,id){if(!current(r)||typeof id!=='string'||!id||conversation&&conversation!==id)return false;conversation=id;return true}
 function prepare(r,args,legacyPayload,ranked=[]){
  if(!current(r)||!conversation||prepared||typeof legacyPayload!=='string')return null;
  const fallback={payload:legacyPayload,sources:args.sources,added:[],status:'native-seed-only'};let result=fallback;
  if(r.epoch.kind==='study-passage'&&supported(r.epoch)){
   const {stage,cursor,sourceId,ref}=r.epoch.selection;
   const ids=[sourceId]; // exact explicit anchor; V2 bundles required companions atomically
   let g={};if(args.grounding){const m=args.grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/);try{g=m?JSON.parse(m[1]):null}catch{g=null}}
   if(g&&typeof g==='object'&&!Array.isArray(g)){
    const enriched={...args,grounding:'<grounding_context>\n'+JSON.stringify({...g,reviewed_study_focus:{kind:'explicit-study-passage',stage,verse:cursor,reference:ref,request:r.request,instruction:'The reader chose this reviewed passage for study, not an assertion of the current narrative scene. Speak warmly in the existing persona. Do not present commentary as firsthand memory or infer facts beyond the sources.'}})+'\n</grounding_context>'};
    const turn=overlay.beginTurn(scopeToken);
    const candidate=wire({nativeWrap,nativeArgs:enriched,overlay,token:turn,rankedIds:ids,mode:'character',personaId:r.epoch.identity.id});
    if(candidate.status==='reviewed-additions'&&candidate.added.some(s=>s.id===sourceId))result=candidate;
    else if(candidate.status==='stale-or-used-turn')return null;
   }
  }
  if(!current(r))return null;prepared=Object.freeze({...result,sources:freezeCopy(result.sources||[]),added:freezeCopy(result.added||[])});return prepared;
 }
 function commit(r,id,p){
  if(!p||!current(r)||conversation!==id||prepared!==p||dispatched||typeof p.payload!=='string')return false;
  dispatched=true;if(p.status==='reviewed-additions'){
   const got=offeredIds(p.payload),ids=p.sources.map(s=>s.id);
   if(JSON.stringify(got)!==JSON.stringify(ids)){dispatched=false;return false}offers.set(p.payload,p.sources);
  }return true;
 }
 function subscription(e,id){if(!same(e)||conversation!==id)return false;revision++;return true}
 function beginRead(r,id){return current(r)&&conversation===id?Object.freeze({r,id,revision}):null}
 function acceptRead(ticket){return !!ticket&&current(ticket.r)&&conversation===ticket.id&&revision===ticket.revision}
 function finish(r){if(!current(r))return false;active=null;prepared=null;dispatched=false;return true}
 function annotate(e,id,messages,nativeSources){
  if(!same(e)||conversation!==id)return null;
  if(!offers.size)return annotateNative(messages,nativeSources);
  const seed=new Map(nativeSources.map(s=>[s.id,s]));let allowed=[];
  return messages.map(msg=>{
   if(msg.role==='user'){
    const known=offers.get(msg.content);allowed=known?[...known]:offeredIds(msg.content).flatMap(id=>seed.has(id)?[seed.get(id)]:[]);
    return {...msg,ledgerSources:[]};
   }
   const result=readReply(msg.content,allowed);return {...msg,content:result.text,ledgerSources:result.sources};
  });
 }
 function close(e){
  if(!same(e))return false;overlay.enter({mode:'closed',id:null,stage:null,cursor:null});epoch=null;hostKey=null;signature='';scopeToken=null;active=null;conversation=null;offers.clear();prepared=null;dispatched=false;revision=0;return true;
 }
 return {enterHost,browseLife,chooseStudy,returnNative,begin,bind,prepare,commit,subscription,beginRead,acceptRead,finish,annotate,close,current};
}
