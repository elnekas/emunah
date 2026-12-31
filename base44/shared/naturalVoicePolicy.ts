// Server-owned Gemini natural-reply pilot. No browser price, voice model or URL.
export const naturalVoicePolicy=Object.freeze({
 appId:'6a538c6ad7d66ed159a69707',agentName:'olam_katan_dialogue',
 revision:'gemini-voice-2026-12-31-v1',
 room:'olam-katan-voice-100-accounting-v1',model:'gemini_3_8_flash_tts',
 maxChars:700,maxRequestBytes:4096,maxAudioBytes:6*1024*1024,
 capUnits:100000,reserveUnits:75000,maxEstimateUnits:6000,
 maxAttempts:25,maxUserCalls:8,minUserGapMs:8000
});
export const approvedVoice=Object.freeze({charon:'Charon',kore:'Kore'});
const fields=new Set(['conversationId','messageId','language','profileId','consentRevision','nonce','digest']);
const opaque=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export const validHash=hash;
export async function sha256(value){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function parseNaturalRequest(x){
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==fields.size||Object.keys(x).some(k=>!fields.has(k)))return null;
 if(!opaque(x.conversationId)||!opaque(x.messageId)||!opaque(x.nonce)||!hash(x.digest)||
   !['en','es','he'].includes(x.language)||!Object.hasOwn(approvedVoice,x.profileId)||
   x.consentRevision!==naturalVoicePolicy.revision)return null;
 return x;
}
export function currentOwnedReply(conversation,userId,payload,prose){
 if(!conversation||conversation.id!==payload.conversationId||conversation.created_by_id!==userId||
   conversation.app_id!==naturalVoicePolicy.appId||conversation.agent_name!==naturalVoicePolicy.agentName||
   !['character','mefaresh'].includes(conversation.metadata?.mode)||
   !Array.isArray(conversation.messages)||conversation.messages.length<2)return null;
 const rows=conversation.messages,m=rows.at(-1);
 if(m?.id!==payload.messageId||m.role!=='assistant'||m.hidden||m.tool_calls?.length||
   (m.reasoning?.start_date&&!m.reasoning.end_date)||!rows.slice(0,-1).some(row=>row?.role==='user'&&!row.hidden))return null;
 const text=prose(m.content);
 if(!text||[...text].length>naturalVoicePolicy.maxChars)return null;
 return {text,chars:[...text].length};
}
export function parseCreditUnits(value){
 // No negative values, Infinity, malformed or undocumented units.
 if(typeof value==='string'&&!/^\d+(?:\.\d+)?$/.test(value.trim()))return null;
 if(typeof value!=='string'&&typeof value!=='number')return null;
 const n=Number(value);
 if(!Number.isFinite(n)||n<=0||n>1000000)return null;
 return Math.ceil(n*1000);
}
export function voicePayload(profileId,text,estimate=false){
 if(!Object.hasOwn(approvedVoice,profileId))return null;
 return {model:naturalVoicePolicy.model,voice:approvedVoice[profileId],response_format:'wav',input:text,...(estimate?{dry_run:true}:{})};
}
export function isWav(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<44)return false;
 const at=(i,s)=>s.split('').every((c,k)=>bytes[i+k]===c.charCodeAt(0));
 if(!at(0,'RIFF')||!at(8,'WAVE'))return false;
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=d.getUint32(4,true)+8;
 if(end!==bytes.length)return false;
 let pos=12,fmt=false,data=false;
 while(pos+8<=end){
  const size=d.getUint32(pos+4,true),next=pos+8+size+(size%2);
  if(next>end)return false;
  if(at(pos,'fmt ')){if(size<16)return false;fmt=true;}
  if(at(pos,'data')){if(!size)return false;data=true;}
  pos=next;
 }
 return pos===end&&fmt&&data;
}
export async function boundedBytes(body,max,declared){
 if(declared!==null&&declared!==undefined&&declared!==''){
   const n=Number(declared);if(!Number.isSafeInteger(n)||n<0||n>max)throw new Error('size');
 }
 if(!body)throw new Error('body');
 const reader=body.getReader(),chunks=[];let length=0;
 try{
  while(true){const {value,done}=await reader.read();if(done)break;
   if(!(value instanceof Uint8Array))throw new Error('bytes');
   length+=value.byteLength;
   if(length>max)throw new Error('size');
   chunks.push(value);
  }
 }catch(e){try{await reader.cancel();}catch{}throw e;}
 finally{reader.releaseLock();}
 const out=new Uint8Array(length);let offset=0;
 for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.length;}
 return out;
}
