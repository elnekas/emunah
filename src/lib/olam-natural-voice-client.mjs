// No provider credentials or chat text cross this interface.
const female=new Set(['chavah','sarah','rivkah','rachel','leah','miriam']);
const male=new Set(['adam','noach','avraham','yitzchak','yaakov','esav','yosef','yehudah','moshe','aharon','yehoshua','pharaoh','amalek','bilam','rashi','sfat-emet','ramban','rav-moshe-shapira','rambam','baal-shem-tov','kli-yakar','alter-rebbe-tanya','shem-mishmuel','kedushat-levi','arizal','rav-hirsch','nefesh-hachaim','rabbi-aryeh-kaplan','sforno','lubavitcher-rebbe','malbim','mei-hashiloach','ohr-hachaim','maharal','rav-soloveitchik','rav-kook','me-or-einayim','rabbi-tzadok','pinei-menachem','kotzker-rebbe','shelah-hakodesh','maor-vashemesh','abarbanel','alshich','baal-haturim','rav-wolbe','chidushei-harim','rabbi-jonathan-sacks','bnei-yissaschar','chasam-sofer','tzemach-tzedek','netziv','ktav-sofer','degel-machaneh-ephraim','rav-dessler','be-er-mayim-chaim','ramchal']);
export const defaultNaturalProfile=id=>female.has(id)?'kore':male.has(id)?'charon':'';
export const NATURAL_VOICE_REVISION='gemini-voice-2026-12-31-v1';
export const MAX_NATURAL_AUDIO_BYTES=6*1024*1024;
export function naturalVoicePayload({conversationId,messageId,language,profileId,nonce,digest}){
 if(!conversationId||!messageId||!['en','es','he'].includes(language)||!['charon','kore'].includes(profileId)||!nonce||!/^[0-9a-f]{64}$/.test(digest))throw Error('invalid request');
 return {conversationId,messageId,language,profileId,nonce,digest,consentRevision:NATURAL_VOICE_REVISION};
}
export async function digestVisible(text,crypto=globalThis.crypto){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
export async function boundedVoiceBlob(response,signal){
 if(!response.ok)throw Error('unavailable');
 const mime=(response.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 if(!['audio/wav','audio/mpeg'].includes(mime)||Number(response.headers.get('content-length'))>MAX_NATURAL_AUDIO_BYTES||!response.body?.getReader)throw Error('unavailable');
 const reader=response.body.getReader(),chunks=[];let total=0;
 try{
  while(true){
   if(signal.aborted)throw Error('cancelled');
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;if(total>MAX_NATURAL_AUDIO_BYTES)throw Error('too large');chunks.push(value);
  }
 }catch(e){await reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}
 if(!total||signal.aborted)throw Error('unavailable');
 return new Blob(chunks,{type:mime});
}
// Own exactly one in-memory reply/profile. No retries or persistent files.
export function createNaturalVoiceClient({fetchVoice,host=window,onState=()=>{},claimLane=()=>()=>{}}){
 let request=null,audio=null,url='',key='',generation=0,playVersion=0,release=null,disposed=false;
 const emit=s=>{if(!disposed)onState(s);};
 const pause=()=>{playVersion++;release?.();release=null;if(audio){audio.pause();audio.currentTime=0;}};
 const clear=()=>{generation++;request?.abort();request=null;pause();if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}if(url)host.URL.revokeObjectURL(url);url='';key='';emit('idle');};
 const stop=()=>{if(request){clear();return;}pause();emit(url?'ready':'idle');};
 const play=async()=>{if(!audio)return;const a=audio,g=generation,p=++playVersion;
  release?.();release=claimLane(()=>stop());
  try{await a.play();if(g===generation&&audio===a&&p===playVersion&&!a.paused)emit('playing');else if(p!==playVersion&&audio===a)a.pause();}
  catch{if(g===generation&&audio===a&&p===playVersion){pause();emit('ready');}}
 };
 const listen=async(payload,cacheKey)=>{
  if(disposed||request)return;
  if(audio&&key===cacheKey){await play();return;}
  clear();const g=generation,controller=new AbortController();request=controller;emit('generating');
  try{
   const response=await fetchVoice(payload,controller.signal);
   const blob=await boundedVoiceBlob(response,controller.signal);
   if(disposed||generation!==g||controller.signal.aborted)return;
   request=null;url=host.URL.createObjectURL(blob);key=cacheKey;audio=new host.Audio(url);audio.preload='auto';
   audio.onended=()=>{if(g===generation){pause();emit('ready');}};
   audio.onerror=()=>{if(g===generation){clear();emit('error');}};
   // A fresh explicit Play action reliably works on iOS after async fetch.
   emit('ready');
  }catch{if(!disposed&&generation===g){clear();emit('error');}}
 };
 return {listen,play,stop,clear,dispose(){disposed=true;clear();}};
}

