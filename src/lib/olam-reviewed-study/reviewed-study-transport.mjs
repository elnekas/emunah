// A separate ephemeral native-agent conversation for a deliberately selected commentary.
// No SDK calls during render, browse, entering the study view or preset selection.
export function createStudyTransport({scope,epoch,accountId,api,grounding,identity,wrap,onState}){
  if(epoch?.kind!=='study-passage'||!accountId||!identity||identity.id!==epoch.identity.id||!scope||typeof onState!=='function')throw Error('Invalid study scope');
  const allowedWork=identity.id==='rabbi-tzadok'&&epoch.selection.work==='resisei-layla'||
    identity.id==='nefesh-hachaim'&&epoch.selection.work==='nefesh-hachayim'&&['Gate I','Gate II','Gate III','Chapters','Gate IV'].includes(epoch.selection.section);
  const sage=epoch.identity.mode==='mefaresh'&&allowedWork&&epoch.identity.accountId===accountId&&Number.isSafeInteger(epoch.selection.window)&&epoch.selection.window>0;
  if(epoch.identity.mode!=='character'&&!sage)throw Error('Invalid study owner');
  const scopeMeta=sage?{mode:'mefaresh',reading_mode:'sage-work-study',study_work:epoch.selection.work,...(identity.id==='nefesh-hachaim'?{study_section:epoch.selection.section}:{}),study_window:epoch.selection.window,study_source_id:epoch.selection.sourceId}:{mode:'character',reading_mode:'reviewed-study'};
  let live=true,conv=null,stop=null,pending=false,sending=false,failedAfterSend=false,messages=[],submitted=[],revision=0;
  const notify=(patch={})=>{if(live)onState({messages,sending,pending,failedAfterSend,...patch});};
  const close=()=>{if(!live)return;live=false;scope.close(epoch);if(typeof stop==='function')stop();stop=null;conv=null;submitted=[];messages=[];};
  const account=async r=>{const me=await api.auth.me();if(!live||!scope.current(r))return false;if(me?.id!==accountId){notify({invalid:true,messages:[],pending:false,sending:false});close();return false}return true;};
  const validConv=x=>x&&typeof x.id==='string'&&x.id&&x.agent_name==='olam_katan_dialogue'&&x.created_by_id===accountId&&Object.entries(scopeMeta).every(([k,v])=>x.metadata?.[k]===v)&&x.metadata?.figure_id===identity.id&&x.metadata?.study_ref===epoch.selection.ref&&x.metadata?.parsha_id===epoch.selection.stage&&x.metadata?.ephemeral===true&&Array.isArray(x.messages);
  function snapshot(blob){
    if(!live||!conv||!validConv(blob)||blob.id!==conv.id)return false;
    // Accept only messages belonging to this session's exact committed outgoing turns.
    // Reject out-of-order, foreign, truncated user-history, and rolled-back stream snapshots.
    let k=0;
    const next=blob.messages.filter(x=>!x?.hidden&&(x?.role==='user'||(x?.role==='assistant'&&typeof x.content==='string')));
    if(next.some(x=>typeof x.id!=='string'||!x.id)||new Set(next.map(x=>x.id)).size!==next.length)return false;
    for(const msg of next){
      if(typeof msg.content!=='string')return false;
      if(msg.role==='user'){if(submitted[k++]!==msg.content)return false;}
      else if(!k)return false;
    }
    if(k!==submitted.length||next.length<messages.length)return false;
    for(let i=0;i<messages.length;i++){
      const old=messages[i],fresh=next[i];if(old.id!==fresh.id||old.role!==fresh.role)return false;
      if(old.updated_date&&fresh.updated_date&&old.updated_date>fresh.updated_date)return false;
      if(old.content!==fresh.content&&(old.role!=='assistant'||i!==messages.length-1||!fresh.content.startsWith(old.content)))return false;
    }
    const annotated=scope.annotate(epoch,conv.id,next,[]);if(!annotated)return false;
    messages=next;const last=next.at(-1),rawLast=blob.messages.at(-1);
    // SDK exposes no universal final flag. Allow follow-ups only with explicit finish
    // evidence and no unresolved tools/reasoning. Other snapshots are display only.
    const hasEnd=['stop','length'].includes(last?.additional_message_params?.finish_reason);
    const openTools=last?.tool_calls?.some(c=>!['success','error','stopped'].includes(c.status));
    pending=last?.role!=='assistant'||last.id!==rawLast?.id||!last.content.trim()||!hasEnd||!!openTools||!!(last.reasoning&&!last.reasoning.end_date);
    if(!pending)failedAfterSend=false;
    revision++;notify({messages:annotated,error:null});return true;
  }
  // Always return annotated (never machine-annotated raw protocol) rows to the renderer.
  const rows=()=>conv?scope.annotate(epoch,conv.id,messages,[])||[]:[];
  async function send(text){
    const clean=typeof text==='string'?text.trim():'';
    if(!live||sending||pending||failedAfterSend||!clean)return false;
    const r=scope.begin(epoch);if(!r)return false;
    let committed=false;sending=true;notify({messages:rows(),error:null});
    try{
      if(!await account(r))return false;
      if(!conv){
        const fresh=await api.agents.createConversation({agent_name:'olam_katan_dialogue',metadata:{name:identity.name+' · '+epoch.selection.ref,...scopeMeta,figure_id:identity.id,parsha_id:epoch.selection.stage,ephemeral:true,study_ref:epoch.selection.ref}});
        if(!live||!scope.current(r))return false;
        if(!validConv(fresh)||fresh.messages.length||!scope.bind(r,fresh.id))throw Error('unavailable');
        conv=fresh;
        const id=fresh.id;
        stop=api.agents.subscribeToConversation(id,data=>{if(live&&conv?.id===id&&scope.subscription(epoch,id))snapshot(data)});
      }else if(!scope.bind(r,conv.id))return false;
      if(!await account(r))return false;
      // Only reviewed passages chosen in this separate reading session, not a guessed scene
      // or old narrator ranges, enter its citation protocol. Ordinary chat uses its old shelf.
      const args={grounding:submitted.length?'':grounding,message:clean,sources:[]};
      const p=scope.prepare(r,args,wrap(args)??clean);
      if(p?.status!=='reviewed-additions'||!p.added.some(x=>x.id===epoch.selection.sourceId))throw Error('unavailable');
      if(!scope.commit(r,conv.id,p))return false;
      committed=true;submitted.push(p.payload);pending=true;notify({messages:rows(),question:clean,error:null});
      await api.agents.addMessage(conv,{role:'user',content:p.payload});
      if(!live||!scope.current(r))return false;
      const ticket=scope.beginRead(r,conv.id),v=revision;
      const data=await api.agents.getConversation(conv.id);
      if(scope.acceptRead(ticket)&&v===revision)snapshot(data);
      return true;
    }catch(err){
      if(!live||!scope.current(r))return false;
      if([401,403].includes(err?.status)){notify({messages:[],invalid:true});close();return false;}
      if(committed&&pending)failedAfterSend=true;
      notify({messages:rows(),error:committed&&pending?'uncertain':committed?null:'unavailable'});return false;
    }finally{
      if(live&&scope.finish(r)){sending=false;notify({messages:rows()});}
    }
  }
  async function refresh(){
    if(!live||sending||!conv)return false;
    const r=scope.begin(epoch);if(!r)return false;
    const id=conv.id;
    try{
      if(!scope.bind(r,id)||!await account(r))return false;
      const ticket=scope.beginRead(r,id),v=revision;
      const data=await api.agents.getConversation(id);
      return scope.acceptRead(ticket)&&revision===v&&snapshot(data);
    }catch(err){
      if(live&&scope.current(r)&&[401,403].includes(err?.status)){notify({invalid:true,messages:[]});close();}
      return false;
    }finally{scope.finish(r);}
  }
  return {send,refresh,close};
}
