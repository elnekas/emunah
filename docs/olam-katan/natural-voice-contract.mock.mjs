// NON-DEPLOYABLE, synthetic contract sketch for the proposed natural voice route.
// No browser bundle import, no Base44 SDK, provider request, credentials or real data.
// Production MUST replace the in-memory reserve port with durable atomic server storage.
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,96}$/.test(x);
const validDigest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const languages=new Set(['en','es','he']);
const fields=new Set(['conversationId','messageId','digest','profileId','language','consentRevision','nonce']);
const refuse=reason=>({ok:false,reason});
export function mockPlainReply(raw){
 if(typeof raw!=='string')return null;
 // This deliberately narrow mock supports prose only. Full production must
 // share the exact Markdown-to-visible-prose policy and reject uncertain text.
 let t=raw.replace(/\[\[OK_(?:SRC|EVID)\s*:[^\]\r\n]*\]\]/gimu,'');
 if (/[<>\x60*]|\[|\]|\bOK_(?:SRC|EVID)\b|https?:\/\/|<!--|(?:^|\n)\s*#/u.test(t)) return null;
 t=t.replace(/\s+/gu,' ').trim();
 return t||null;
}
export async function verifyProposedVoice({caller,request,conversation,policy,digestText}){
 if(policy?.enabled!==true)return refuse('disabled');
 if(!Number.isSafeInteger(policy.maxChars)||policy.maxChars<=0||!Number.isSafeInteger(policy.maxBytes)||policy.maxBytes<=0)return refuse('policy');
 if(!caller?.id||!Array.isArray(policy.owners)||!policy.owners.includes(caller.id))return refuse('auth');
 if(!request||typeof request!=='object'||Object.keys(request).some(k=>!fields.has(k)))return refuse('request');
 const {conversationId,messageId,digest,profileId,language,consentRevision,nonce}=request;
 if(![conversationId,messageId,profileId,nonce].every(validId)||!validDigest(digest)||!languages.has(language))return refuse('request');
 if(consentRevision!==policy.consentRevision)return refuse('consent');
 const profile=Array.isArray(policy.profiles)?policy.profiles.find(x=>x.id===profileId):null;
 // No automatic or silent substitute for a retired or unapproved voice.
 if(profile?.available!==true||!Array.isArray(profile.languages)||!profile.languages.includes(language)||!profile.provider||!profile.model||!profile.voice)return refuse('unavailable');
 if(!conversation||conversation.id!==conversationId||conversation.created_by_id!==caller.id||
  conversation.agent_name!=='olam_katan_dialogue'||
  !['character','mefaresh'].includes(conversation.metadata?.mode))return refuse('scope');
 const rows=conversation.messages;
 if(!Array.isArray(rows)||rows.length<2)return refuse('message');
 const m=rows.at(-1);
 if(m?.id!==messageId||m.role!=='assistant'||m.hidden||m.tool_calls?.length||
  (m.reasoning?.start_date&&!m.reasoning.end_date)||
  !rows.slice(0,-1).some(q=>q?.role==='user'))return refuse('message');
 const plainText=mockPlainReply(m.content);
 if(!plainText)return refuse('format');
 const chars=[...plainText].length;
 if(chars>policy.maxChars)return refuse('length');
 if(await digestText(plainText)!==digest)return refuse('stale');
 return {ok:true,plainText,chars,profile,language};
}
// Local, synchronous fake quota port, not a production quota store.
// Every entry only holds a synthetic key and numerical accounting.
export function createDemoReserve({dailyCalls,dailyChars,globalUnits}){
 const seen=new Set(), who=new Map();let units=0;
 return ({userId,day,nonce,replayKey,chars,upperUnits})=>{
  const n=day+'|'+userId+'|'+nonce, r=day+'|'+userId+'|'+replayKey;
  const w=day+'|'+userId;const before=who.get(w)||{calls:0,chars:0};
  if(seen.has(n)||seen.has(r))return false;
  if(before.calls+1>dailyCalls||before.chars+chars>dailyChars||units+upperUnits>globalUnits)return false;
  seen.add(n);seen.add(r);who.set(w,{calls:before.calls+1,chars:before.chars+chars});units+=upperUnits;
  return true;
 };
}
// Deliberate adapter injection makes this demonstrable without ANY gateway call.
// Do not wire to a real provider or infer real prices from synthetic quota units.
export async function demonstrateVoiceRoute({caller,request,conversation,policy,digestText,reserve,synth,day}){
 const v=await verifyProposedVoice({caller,request,conversation,policy,digestText});
 if(!v.ok)return v;
 const upperUnits=policy.upperUnitsPerRequest+v.chars*policy.upperUnitsPerChar;
 if(!Number.isSafeInteger(upperUnits)||upperUnits<=0)return refuse('budget');
 const replayKey=request.conversationId+'|'+request.messageId+'|'+request.profileId+'|'+request.digest;
 let admitted=false;
 try{admitted=await reserve({userId:caller.id,day,nonce:request.nonce,replayKey,chars:v.chars,upperUnits});}catch{return refuse('quota');}
 if(admitted!==true)return refuse('quota');
 // Neither the user question, raw assistant payload, identifiers, sources nor
 // conversation history is passed into the speech port.
 try{
  const audio=await synth({text:v.plainText,language:v.language,provider:v.profile.provider,model:v.profile.model,voice:v.profile.voice});
  if(!audio||!['audio/mpeg','audio/wav'].includes(audio.mime)||!(audio.bytes instanceof Uint8Array)||!audio.bytes.length||audio.bytes.byteLength>policy.maxBytes)return refuse('audio');
  return {ok:true,audio};
 }catch{return refuse('audio');} // reserve remains consumed; no retry/spend loop
}
