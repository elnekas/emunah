import {createClientFromRequest} from 'npm:@base44/sdk@0.8.76';
import {naturalVoiceProse} from '../../shared/naturalVoiceProse.ts';
import {naturalVoicePolicy as p,parseNaturalRequest,currentOwnedReply,sha256,voicePayload,parseCreditUnits,boundedBytes,isWav} from '../../shared/naturalVoicePolicy.ts';

const noStore={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'};
const fail=(error,status=400)=>Response.json({error},{status,headers:noStore});
const audioOK=bytes=>new Response(bytes,{status:200,headers:{...noStore,'Content-Type':'audio/wav'}});
const validUserIds=x=>typeof x==='string'&&x.length>0&&x.length<256;
async function verifiedReply(client,userId,payload){
 const conv=await client.agents.getConversation(payload.conversationId);
 const v=currentOwnedReply(conv,userId,payload,naturalVoiceProse);
 if(!v||await sha256(v.text)!==payload.digest)return null;
 return v;
}
function requestSignal(request,timeout){
 // A disconnected/closed viewer has no reason to start a new paid request.
 return AbortSignal.any([request.signal,AbortSignal.timeout(timeout)]);
}
async function gateway(client,request,payload,text,dry){
 const c=client.asServiceRole.aiGateway.connection({provider:'openai'});
 if(!c?.baseURL||!c.token)throw new Error('gateway');
 const headers=new Headers(c.headers);
 headers.set('Authorization','Bearer '+c.token);headers.set('Content-Type','application/json');
 return fetch(c.baseURL.replace(/\/$/,'')+'/audio/speech',{
   method:'POST',headers,body:JSON.stringify(voicePayload(payload.profileId,text,dry)),
   signal:requestSignal(request,dry?15000:90000),redirect:'error'
 });
}

export default async function(req){
 if(req.method==='GET'){
  try{
   const client=createClientFromRequest(req),user=await client.auth.me().catch(e=>[401,403].includes(e?.status||e?.response?.status)?null:Promise.reject(e));
   if(!validUserIds(user?.id))return fail('auth',401);
   const status=await client.asServiceRole.actors.NaturalVoiceBudget(p.room).status({});
   return Response.json({available:status?.available===true},{headers:noStore});
  }catch{return fail('unavailable',503);}
 }
 if(req.method!=='POST')return fail('request',405);
 let payload,base44,user,first,budget;
 try{
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return fail('request',415);
  const bytes=await boundedBytes(req.body,p.maxRequestBytes,req.headers.get('content-length'));
  payload=parseNaturalRequest(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
  if(!payload)return fail('request');
 }catch{return fail('request');}
 try{
  base44=createClientFromRequest(req);
  user=await base44.auth.me().catch(e=>[401,403].includes(e?.status||e?.response?.status)?null:Promise.reject(e));
  if(!validUserIds(user?.id))return fail('auth',401);
  first=await verifiedReply(base44,user.id,payload);
  if(!first)return fail('stale_or_unsupported',409);
  // The first validation is user-scoped. Only the trusted configured quota
  // room uses service identity; callers cannot choose or reset this room.
  budget=base44.asServiceRole.actors.NaturalVoiceBudget(p.room);
 }catch{return fail('unavailable',503);}
 const leaseId=crypto.randomUUID();
 const userHash=await sha256('user:'+user.id);
 const nonceHash=await sha256('nonce:'+user.id+':'+payload.nonce);
 const replyHash=await sha256(JSON.stringify(['reply',user.id,payload.conversationId,payload.messageId,payload.profileId,payload.digest]));
 let admitted;
 try{admitted=await budget.reserve({leaseId,userHash,nonceHash,replyHash,chars:first.chars});}
 catch{return fail('budget_paused',429);}
 if(admitted?.ok!==true)return fail(['voice_busy','voice_rate','voice_already_requested'].includes(admitted?.reason)?admitted.reason:'budget_paused',429);

 // A reservation is durable and exactly one global request may be in flight.
 // No automatic provider retry. Ambiguous charge retains conservative reserve
 // and halts this rollout rather than issuing a second paid request.
 let finished=false,providerStarted=false;
 const settle=async(kind,units=0,halt=false)=>{
  if(finished)return false;finished=true;
  try{return (await budget.settle({leaseId,kind,units,halt}))?.ok===true;}catch{return false;}
 };
 try{
  if(req.signal.aborted){await settle('not_started');return fail('cancelled',409);}
  // Same explicitly approved text only, first passed to provider's documented
  // zero-credit estimate. No question, hidden markup, history or user metadata.
  const estimate=await gateway(base44,req,payload,first.text,true);
  if(!estimate.ok){await settle('halt_before_generation');return fail('budget_paused',503);}
  let e;
  try{e=JSON.parse(new TextDecoder().decode(await boundedBytes(estimate.body,16384,estimate.headers.get('content-length'))));}
  catch{await settle('halt_before_generation');return fail('budget_paused',503);}
  const estimated=parseCreditUnits(e?.usage?.base44_credits);
  if(e?.dry_run!==true||e.model!==p.model||estimated===null||estimated>p.maxEstimateUnits||estimated*4>p.reserveUnits){
    await settle('halt_before_generation');return fail('budget_paused',503);
  }
  // Re-read exactly this person's stored assistant reply after metering, just
  // before sending it for synthesis. No stale stream/version gets generated.
  const latest=await verifiedReply(base44,user.id,payload);
  if(!latest||latest.text!==first.text||req.signal.aborted){
    await settle('not_started');return fail('stale_or_unsupported',409);
  }
  providerStarted=true;
  const response=await gateway(base44,req,payload,latest.text,false);
  const units=parseCreditUnits(response.headers.get('x-base44-credits'));
  if(units===null){await response.body?.cancel().catch(()=>{});await settle('ambiguous');return fail('budget_paused',503);}
  if(!response.ok){await response.body?.cancel().catch(()=>{});await settle('charged',units,true);return fail('unavailable',503);}
  let bytes;
  try{
   const mime=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
   if(!['audio/wav','audio/x-wav','application/octet-stream'].includes(mime))throw new Error('format');
   bytes=await boundedBytes(response.body,p.maxAudioBytes,response.headers.get('content-length'));
   if(!isWav(bytes))throw new Error('format');
  }catch{
   try{await response.body?.cancel();}catch{}
   await settle('charged',units,true);return fail('unavailable',503);
  }
  // No stored media or public file URL; allow the current listener to hear
  // the bytes only after accounting actually persisted.
  if(!await settle('charged',units))return fail('budget_paused',503);
  return audioOK(bytes);
 }catch{
  await settle(providerStarted?'ambiguous':(req.signal.aborted?'not_started':'halt_before_generation'));
  return fail('unavailable',503);
 }
}
