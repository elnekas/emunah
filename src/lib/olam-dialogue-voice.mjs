// Voice is an optional local interface for the ordinary chat, not another agent.
// Feed speak() the rendered assistant bubble's plain text only (not a source drawer).
const LOCALES = Object.freeze({ en: 'en-US', es: 'es-MX', he: 'he-IL' });
const nop = () => {};
const base = lang => String(lang ?? '').trim().toLowerCase().split(/[-_]/)[0].replace(/^iw$/, 'he');
const hash = s => Array.from(String(s)).reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
const keyOf = v => JSON.stringify([v.voiceURI,v.name,v.lang].map(x=>String(x ?? '')));
const sortVoices = (a,b) => keyOf(a)<keyOf(b) ? -1 : keyOf(a)>keyOf(b) ? 1 : 0;
const exactLocale = (v,target) => String(v.lang).replace(/_/g,'-').toLowerCase()===target.toLowerCase();
const SAMPLE = Object.freeze({
  en:'Hello. Take a moment to listen. Together we can explore an idea, ask a question, and learn something new.',
  es:'Hola. Tómate un momento para escuchar. Juntos podemos explorar una idea, hacer una pregunta y aprender algo nuevo.',
  he:'שלום. בואו נעצור לרגע ונקשיב. יחד נוכל להכיר רעיון, לשאול שאלה וללמוד משהו חדש.'
});
export const VOICE_RATE_MIN=.85;
export const VOICE_RATE_MAX=1.25;
function validRate(value) {
  const n=typeof value==='number'?value:NaN;
  return Number.isFinite(n) && n>=VOICE_RATE_MIN && n<=VOICE_RATE_MAX ? Math.round(n*100)/100 : null;
}
function matchingLocalVoices(voices,lang) {
  const target=voiceLocale(lang);
  if(!target)return [];
  const matching=new Map();
  for(const v of Array.from(voices||[])) {
    if(v && v.localService===true && base(v.lang)===base(target) && !matching.has(keyOf(v)))matching.set(keyOf(v),v);
  }
  return [...matching.values()].sort((a,b)=>Number(exactLocale(b,target))-Number(exactLocale(a,target)) || sortVoices(a,b));
}

export function voiceLocale(lang) { return Object.hasOwn(LOCALES, base(lang)) ? LOCALES[base(lang)] : null; }
export function localVoiceFor(voices, lang, speakerId) {
  const target = voiceLocale(lang);
  if (!target) return null;
  const matching = matchingLocalVoices(voices,lang);
  // Native lists can arrive after mount, or in non-deterministic order.
  const exact = matching.filter(v => exactLocale(v,target));
  // Preserve the initial pilot's deterministic Auto selection.
  const pool = exact.length ? exact : matching;
  return pool[hash(speakerId) % pool.length] || null;
}
export function spokenChunks(text) {
  // Defense in depth if an unfinished source marker leaks from display formatting.
  const plain = typeof text === 'string' ? text
    .replace(/\[\[OK_[\s\S]*?(?:\]\]|$)/gi, ' ')
    .replace(/<ok_[\w-]+(?:\s[^>]*)?>[\s\S]*?(?:<\/ok_[\w-]+>|$)/gi,' ')
    .replace(/https?:\/\/[^\s<>]+/gi, ' ')
    .replace(/\s+/gu, ' ').trim() : '';
  if (!plain) return [];
  // Avoid long iOS/Chromium utterances. Keep every word and Unicode code point.
  const chunks = [];
  let buf = '';
  for (const word of plain.split(' ')) {
    if (buf && (buf.length + word.length + 1 > 180 || (buf.length >= 75 && /[.!?…׃]\s*$/u.test(buf)))) {
      chunks.push(buf); buf = '';
    }
    for (const ch of word) {
      if (buf.length >= 180) { chunks.push(buf); buf = ''; }
      buf += ch;
    }
    buf += ' ';
  }
  if (buf.trim()) chunks.push(buf);
  return chunks.map(c => c.trim()).filter(Boolean);
}
export function createDialogueVoice({ host = globalThis.window || {}, lang='en', speakerId='', onState=nop, onDraft=nop, onNotice=nop, onVoiceOptions=nop, preference={} }={}) {
  const locale = voiceLocale(lang);
  const Rec = host.SpeechRecognition || host.webkitSpeechRecognition;
  const syn = host.speechSynthesis, Utterance = host.SpeechSynthesisUtterance;
  const set = (host.setTimeout || globalThis.setTimeout).bind(host);
  const clear = (host.clearTimeout || globalThis.clearTimeout).bind(host);
  let gone = false, rec = null, talk = null, voice = null, available=[];
  let preferredId=typeof preference?.id==='string' ? preference.id : '';
  let rate=validRate(preference?.rate) ?? 1;
  const emitVoiceOptions=()=>{if(!gone)onVoiceOptions({
    options:available.map(v=>({id:keyOf(v),name:v.name||v.lang,lang:v.lang})),
    preferredId,selectedId:voice && keyOf(voice)===preferredId ? preferredId : '',
    activeName:voice?.name || '',rate
  });};
  const update = () => { if (!gone) onState({ listening: !!rec, speaking: !!talk,
    canDictate: !!locale && host.isSecureContext !== false && typeof Rec === 'function',
    canSpeak: !!voice && typeof Utterance === 'function' }); };
  const notice = key => { if (!gone) onNotice(key); };
  function refreshVoices() {
    if (gone) return;
    try { available=matchingLocalVoices(syn?.getVoices(),lang); } catch { available=[]; }
    const preferred=available.find(v=>keyOf(v)===preferredId);
    // Keep the preference when an asynchronous inventory is empty, but not
    // if the browser now exposes a different selection of usable local voices.
    const lost=preferredId && available.length && !preferred;
    if(lost)preferredId='';
    voice=preferred||localVoiceFor(available,lang,speakerId);
    update(); emitVoiceOptions();
    if(lost)notice('voiceChanged');
  }
  function selectVoice(id) {
    if(gone || talk || rec)return false;
    refreshVoices();
    if(id!=='' && !available.some(v=>keyOf(v)===id))return false;
    preferredId=id;refreshVoices();return true;
  }
  function setRate(value) {
    if(gone || talk || rec)return false;
    const n=validRate(value);
    if(n===null)return false;
    rate=n;emitVoiceOptions();return true;
  }
  function resetVoice() {
    if(gone || talk || rec)return false;
    preferredId='';rate=1;refreshVoices();return true;
  }
  function preview() {
    if(gone || rec || talk || !locale)return false;
    // A fixed, neutral sample never calls the chat, reads a private message,
    // or triggers a microphone session.
    return speak(SAMPLE[base(lang)]||'');
  }
  function endRec(job, commit, feedback, abort=false) {
    if (!job || rec !== job) return;
    rec = null; clear(job.timer);
    job.r.onstart=job.r.onend=job.r.onresult=job.r.onerror=null;
    if (abort) { try { job.r.abort(); } catch {} }
    const value = job.finalResults.join(' ').trim();
    update();
    if (!gone && commit && value) { onDraft(value); notice('review'); }
    else if (feedback) notice(feedback);
  }
  function cancelDictation() { endRec(rec,false,null,true); }
  function finishDictation() {
    const job=rec;
    if (!job || job.finishing) return;
    job.finishing=true;
    clear(job.timer);
    job.timer=set(()=>endRec(job,true,'noSpeech',true),2500);
    try { job.r.stop(); } catch { endRec(job,true,'noSpeech',true); }
  }
  function endTalk(job, cancel, message) {
    if (!job || talk !== job) return;
    talk = null; clear(job.timer);
    if (job.u) { job.u.onend=job.u.onerror=null; }
    // Never cancel the document's unrelated narration on idle/cleanup.
    if (cancel) { try { syn.cancel(); } catch {} }
    update(); if (message) notice(message);
  }
  function stop() { cancelDictation(); endTalk(talk,true); }
  function startDictation() {
    if (gone || rec) return false;
    if (!locale || typeof Rec !== 'function' || host.isSecureContext === false) { notice('noMic'); return false; }
    endTalk(talk,true);
    let r;
    try { r = new Rec(); } catch { notice('noMic');return false; }
    const job = {r, finalResults:[], timer:null, finishing:false};
    rec = job;
    const current=()=>!gone && rec === job;
    try {
      r.lang=locale; r.continuous=false; r.interimResults=false; r.maxAlternatives=1;
      r.onresult=e=>{
        if (!current()) return;
        // The Web Speech result list contains ALL current results. Repeated
        // partial/final notifications must not duplicate a word.
        job.finalResults=Array.from(e.results || []).filter(x=>x && x.isFinal)
          .map(x=>String(x[0]?.transcript || '').trim()).filter(Boolean);
      };
      r.onerror=e=>{ if(current()) endRec(job,false,
        ['not-allowed','service-not-allowed'].includes(e.error) ? 'denied' :
        e.error==='no-speech' ? 'noSpeech' : 'noMic',true); };
      r.onend=()=>endRec(job,true,'noSpeech');
      job.timer=set(()=>{ if(current()) finishDictation(); },60000);
      update();
      r.start();
      return true;
    } catch (e) {
      endRec(job,false,e?.name==='NotAllowedError' ? 'denied' : 'noMic',true); return false;
    }
  }
  function speak(text) {
    if (gone) return false;
    stop();
    refreshVoices(); // iOS may populate only after the first gesture.
    if (!voice || !syn || !Utterance) { notice('noVoice'); return false; }
    const chunks=spokenChunks(text);
    if (!chunks.length) return false;
    const chosenId=keyOf(voice), h=hash(speakerId), explicit=preferredId===chosenId;
    const playRate=explicit ? rate : rate*[.95,.99,1.01,1.04][h%4];
    const job={u:null,timer:null,next:0};
    talk=job; update();
    function nextChunk() {
      if (gone || talk !== job) return;
      if(job.next === chunks.length){endTalk(job,false);return;}
      try {
        // Do not allow an unavailable voice to turn into an implicit
        // remote/foreign default part way through a reply.
        const chosen=matchingLocalVoices(syn.getVoices(),lang).find(v=>keyOf(v)===chosenId);
        if(!chosen){endTalk(job,true,'noVoice');refreshVoices();return;}
        const u=new Utterance(chunks[job.next++]); job.u=u;
        u.voice=chosen; u.lang=chosen.lang; u.rate=playRate;
        u.pitch=explicit?1:[.96,1,1.04][Math.floor(h/4)%3];
        u.onend=()=>{if(job===talk && u===job.u) { clear(job.timer); u.onend=u.onerror=null;nextChunk(); }};
        u.onerror=()=>{if(job===talk && u===job.u)endTalk(job,true,'playFailed');};
        job.timer=set(()=>{ if(job.u===u)endTalk(job,true,'playFailed'); },35000);
        syn.speak(u);
      } catch {endTalk(job,true,'playFailed');}
    }
    nextChunk(); return talk===job;
  }
  const hide=()=>{ if(host.document?.visibilityState==='hidden') stop(); };
  syn?.addEventListener?.('voiceschanged', refreshVoices);
  host.addEventListener?.('pagehide',stop);
  host.document?.addEventListener?.('visibilitychange',hide);
  refreshVoices();
  return {startDictation,finishDictation,cancelDictation,speak,stop,refreshVoices,selectVoice,setRate,resetVoice,preview,dispose(){
    if(gone)return;
    gone=true; stop();
    syn?.removeEventListener?.('voiceschanged',refreshVoices);
    host.removeEventListener?.('pagehide',stop);
    host.document?.removeEventListener?.('visibilitychange',hide);
  }};
}
