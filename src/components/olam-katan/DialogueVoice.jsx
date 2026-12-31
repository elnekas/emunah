import React, { useEffect, useRef, useState } from 'react';
import { Mic, Volume2, Square, X } from 'lucide-react';
import { createDialogueVoice, VOICE_RATE_MIN, VOICE_RATE_MAX } from '@/lib/olam-dialogue-voice.mjs';
import {base44} from '@/api/base44Client';
import {appParams} from '@/lib/app-params';
import {createNaturalVoiceClient,defaultNaturalProfile,naturalVoicePayload,digestVisible} from '@/lib/olam-natural-voice-client.mjs';
import {naturalVoiceProse} from '@/lib/olam-natural-voice-prose.mjs';

const strings = {
  en: {voice:'Voice', close:'Close voice controls', dictate:'Dictate', finish:'Finish', cancel:'Discard', listen:'Listen to reply', stop:'Stop', active:'Listening…', speaking:'Reading aloud…', review:'Your words are ready. Edit them and tap Send.', privacy:'Your browser may use its speech service for dictation. Only the text you send enters the chat.', noMic:'You can dictate with your keyboard microphone or type.', denied:'Microphone unavailable. Use keyboard dictation or type instead.', noSpeech:'No words were captured. Try again or type.', noVoice:'No local English voice found. You can still read the reply.', playFailed:'Playback stopped. Tap Listen to retry, or read the reply.', wait:'Listen becomes available after an answer is ready.'},
  es: {voice:'Voz', close:'Cerrar controles de voz', dictate:'Dictar', finish:'Terminar', cancel:'Descartar', listen:'Oír la respuesta', stop:'Parar', active:'Escuchando…', speaking:'Leyendo en voz alta…', review:'Tu texto está listo. Revísalo y pulsa Enviar.', privacy:'Tu navegador puede usar su servicio de voz para el dictado. Al chat solo llega el texto que envías.', noMic:'Puedes dictar con el micrófono del teclado o escribir.', denied:'El micrófono no está disponible. Usa el dictado del teclado o escribe.', noSpeech:'No se captaron palabras. Inténtalo de nuevo o escribe.', noVoice:'No se encontró una voz local en español. Puedes leer la respuesta.', playFailed:'Se detuvo el audio. Pulsa Oír para volver a intentarlo.', wait:'Podrás escuchar la respuesta cuando esté lista.'},
  he: {voice:'קול', close:'סגירת אפשרויות הקול', dictate:'הכתבה', finish:'סיום', cancel:'ביטול', listen:'האזנה לתשובה', stop:'עצירה', active:'בהאזנה…', speaking:'התשובה מוקראת…', review:'הטקסט מוכן. אפשר לערוך אותו וללחוץ על שליחה.', privacy:'ייתכן שהדפדפן ישתמש בשירות זיהוי הדיבור שלו. רק טקסט שנבחר לשליחה נכנס לשיחה.', noMic:'אפשר להכתיב דרך המיקרופון של המקלדת או להקליד.', denied:'אין גישה למיקרופון. אפשר להשתמש בהכתבה במקלדת או להקליד.', noSpeech:'לא נקלטו מילים. אפשר לנסות שוב או להקליד.', noVoice:'לא נמצא קול מקומי בעברית. עדיין אפשר לקרוא את התשובה.', playFailed:'ההקראה הופסקה. אפשר לנסות שוב או לקרוא את התשובה.', wait:'אפשר יהיה להאזין כשהתשובה תהיה מוכנה.'}
};
const voiceLabels = {
  en: { settings:'Voice settings',auto:'Automatic',pace:'Speaking pace',preview:'Preview voice',reset:'Reset',refresh:'Refresh voices',voiceChanged:'Selected voice is unavailable. Using an available local voice instead.',limited:'Your browser exposes at most one voice for this language. Different voices need to be available on your device.',hint:'On iPhone, try Settings → Accessibility → Read & Speak (Spoken Content on older versions) → Voices. New voices may still be hidden by Safari. Refresh here afterward.' },
  es: { settings:'Ajustes de voz',auto:'Automática',pace:'Velocidad',preview:'Probar voz',reset:'Restablecer',refresh:'Actualizar voces',voiceChanged:'La voz seleccionada no está disponible. Se usará otra voz local disponible.',limited:'Tu navegador ofrece como máximo una voz para este idioma. Para elegir otras, deben estar disponibles en tu dispositivo.',hint:'En iPhone, prueba Ajustes → Accesibilidad → Lectura y voz (Contenido leído en versiones anteriores) → Voces. Safari podría no mostrar voces nuevas. Actualiza aquí después.' },
  he: { settings:'הגדרות קול',auto:'אוטומטי',pace:'קצב דיבור',preview:'השמעת דוגמה',reset:'איפוס',refresh:'רענון קולות',voiceChanged:'הקול שנבחר אינו זמין. נעשה שימוש בקול מקומי זמין אחר.',limited:'הדפדפן מציע לכל היותר קול אחד בשפה הזו. כדי לבחור קולות נוספים עליהם להיות זמינים במכשיר.',hint:'ב-iPhone אפשר לנסות הגדרות ← נגישות ← קריאה ודיבור (תוכן מוקרא בגרסאות קודמות) ← קולות. ייתכן ש-Safari לא יציג קולות חדשים. לאחר מכן אפשר לרענן כאן.' }
};
const naturalLabels={
 en:{title:'Natural voice',notice:'Generate sends only this visible answer to Base44 and Google Gemini for a cost estimate and speech. Generation uses limited shared credits; actual costs may vary. Olam Katan does not save the audio.',generate:'Generate natural voice',play:'Play audio',generating:'Preparing audio…',ready:'Audio ready. Tap Play.',playing:'Playing natural voice…',checking:'Checking natural voice availability…',unavailable:'Natural voice is temporarily unavailable. Reopen Voice to check again, or use device voice.',error:'Natural voice unavailable or usage limit reached. You can still read or use device voice.',tooLong:'For natural voice, ask for a shorter reply (up to 700 characters), or use device voice.',choose:'Choose a natural voice',local:'Listen on device',auto:'Automatic'},
 es:{title:'Voz natural',notice:'Generar envía solo esta respuesta visible a Base44 y Google Gemini para estimar el coste y crear la voz. Usa créditos compartidos limitados; el coste real puede variar. Olam Katan no guarda el audio.',generate:'Generar voz natural',play:'Reproducir audio',generating:'Preparando audio…',ready:'Audio listo. Pulsa Reproducir.',playing:'Reproduciendo voz natural…',checking:'Comprobando si la voz natural está disponible…',unavailable:'Voz natural no disponible por ahora. Vuelve a abrir Voz o usa la voz del dispositivo.',error:'La voz natural no está disponible o se alcanzó el límite. Puedes leer o usar la voz del dispositivo.',tooLong:'Para voz natural, pide una respuesta más breve (hasta 700 caracteres) o usa la voz del dispositivo.',choose:'Elegir voz natural',local:'Oír en el dispositivo',auto:'Automática'},
 he:{title:'קול טבעי',notice:'יצירה שולחת רק את התשובה המוצגת ל-Base44 ול-Google Gemini להערכת עלות ולהפקת קול. ההפקה משתמשת בקרדיטים משותפים מוגבלים; העלות בפועל עשויה להשתנות. עולם קטן אינו שומר את השמע.',generate:'יצירת קול טבעי',play:'השמעת שמע',generating:'מכין שמע…',ready:'השמע מוכן. לחצו להפעלה.',playing:'משמיע קול טבעי…',checking:'בודק זמינות של קול טבעי…',unavailable:'הקול הטבעי אינו זמין כרגע. פתחו שוב את אפשרויות הקול או השתמשו בקול המכשיר.',error:'הקול הטבעי אינו זמין או שהמכסה נוצלה. אפשר לקרוא או להשתמש בקול המכשיר.',tooLong:'לקול טבעי, בקשו תשובה קצרה יותר (עד 700 תווים), או השתמשו בקול המכשיר.',choose:'בחירת קול טבעי',local:'האזנה במכשיר',auto:'אוטומטי'}
};
const voiceInitial={options:[],preferredId:'',selectedId:'',activeName:'',rate:1};
const voiceHeaders=()=>({'Content-Type':'application/json',...(appParams.appId?{'X-App-Id':appParams.appId}:{}),...(appParams.functionsVersion?{'Base44-Functions-Version':appParams.functionsVersion}:{})});
const initial = {canDictate:false,canSpeak:false,listening:false,speaking:false};
const css = `.okdv{flex:none;padding:0 .8rem;color:inherit;font:inherit}.okdv-tools{display:flex;align-items:center;gap:.35rem;flex-wrap:wrap}.okdv button{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:44px;padding:.3rem .65rem;font:inherit;font-size:.84rem;border:1px solid currentColor;border-radius:1rem;color:inherit;background:transparent;cursor:pointer}.okdv button[disabled]{opacity:.5;cursor:default}.okdv button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.okdv button.okdv-toggle{border:0;padding-inline:.25rem}.okdv svg{width:16px;height:16px}.okdv-panel{max-block-size:min(31dvh,15rem);overflow:auto;overscroll-behavior:contain;padding:0 .15rem .4rem}.okdv p{font-size:.78rem;line-height:1.4;margin:.18rem 0 .4rem}.okdv p:empty{display:none}.okdv-settings{margin:.25rem 0 0}.okdv-settings summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:.3rem;font-size:.8rem;list-style:none;width:fit-content}.okdv-settings summary::-webkit-details-marker{display:none}.okdv-settings summary::before{content:'▸';opacity:.65}.okdv-settings[open] summary::before{content:'▾'}.okdv-settings summary:focus-visible{outline:2px solid currentColor}.okdv-settings-field{display:grid;min-width:0;gap:.3rem;max-width:100%;margin:.3rem 0 .5rem;font-size:.8rem}.okdv-settings select{max-width:100%;width:100%;color:#26343b;background:#fcfaf5;border:1px solid #927f68;border-radius:.45rem;min-height:44px;font:inherit;font-size:16px;padding:0 .5rem}.okdv-settings input[type=range]{max-width:100%;width:100%;min-height:44px;accent-color:#ad8547}.okdv-settings .okdv-tools{gap:.25rem}.okdv-settings p{opacity:.86}`;

// Isolated from the agent client: this component can populate a draft or read
// a rendered answer. It has no send operation and cannot submit a chat turn.
export default function DialogueVoice({lang,speakerId,controllerRef,onOpenChange,appendDraft,readReply,replyReady,disabled,signedIn,conversationId,messageId,replyVersion}){
  const [naturalState,setNaturalState]=useState('idle'),[naturalChoice,setNaturalChoice]=useState('auto'),[naturalAvailable,setNaturalAvailable]=useState(null);
  const naturalRef=useRef(null),epoch=useRef(0),hashing=useRef(false);
  const n=naturalLabels[lang]||naturalLabels.en;
  const profile=naturalChoice==='auto'?defaultNaturalProfile(speakerId):naturalChoice;
  const resetNatural=()=>{epoch.current++;hashing.current=false;naturalRef.current?.clear();};
  useEffect(()=>{resetNatural();},[conversationId,messageId,replyVersion,lang,speakerId,naturalChoice]);
  const [open,setOpen]=useState(false), [state,setState]=useState(initial), [notice,setNotice]=useState(''), [options,setOptions]=useState(voiceInitial);
  // Only the mounted conversation remembers its explicit voice/pace choice.
  // No storage, telemetry, or transfer of the browser's voice inventory.
  const preferenceRef=useRef({scope:null,preference:{}});
  const scope=JSON.stringify([lang,speakerId]);
  const draftRef=useRef(appendDraft); draftRef.current=appendDraft;
  const t=strings[lang]||strings.en, labels=voiceLabels[lang]||voiceLabels.en;
  const settingsDisabled=disabled||state.listening||state.speaking||naturalState==='generating'||naturalState==='playing';
  useEffect(()=>{
    if(!open)return;
    onOpenChange(true);
    let active=true;
    if(preferenceRef.current.scope!==scope)preferenceRef.current={scope,preference:{}};
    setOptions(voiceInitial);
    setNotice('');
    const engine=createDialogueVoice({host:window,lang,speakerId,preference:preferenceRef.current.preference,
      onVoiceOptions:s=>{if(active){
        preferenceRef.current.preference={id:s.preferredId,rate:s.rate};
        setOptions(s);
      }},
      onState:s=>{if(active)setState(s);},onDraft:s=>{if(active)draftRef.current(s);},
      onNotice:k=>{if(active)setNotice(k);}
    });
    let claimLane=()=>()=>{};
    const mediaModule='/olam-katan/stage/instinct-media.js';
    import(/* @vite-ignore */ mediaModule).then(m=>{if(active)claimLane=m.claimAudio;}).catch(()=>{});
    const availability=new AbortController();
    setNaturalAvailable(null);
    if(signedIn)base44.functions.fetch('/naturalDialogueVoice',{method:'GET',headers:voiceHeaders(),signal:availability.signal})
      .then(async r=>r.ok?(await r.json()).available===true:false)
      .then(v=>{if(active)setNaturalAvailable(v);}).catch(()=>{if(active)setNaturalAvailable(false);});
    const natural=createNaturalVoiceClient({host:window,claimLane:stop=>claimLane(stop),fetchVoice:(payload,signal)=>base44.functions.fetch('/naturalDialogueVoice',{method:'POST',headers:voiceHeaders(),body:JSON.stringify(payload),signal}),onState:s=>{if(active)setNaturalState(s);}});
    naturalRef.current=natural;setNaturalState('idle');
    const combined={...engine,stop(){resetNatural();engine.stop();}};
    controllerRef.current=combined;
    const hide=()=>{if(document.hidden)resetNatural();};
    const pagehide=()=>resetNatural();
    window.addEventListener('pagehide',pagehide);document.addEventListener('visibilitychange',hide);
    return ()=>{active=false;availability.abort();epoch.current++;hashing.current=false;natural.dispose();naturalRef.current=null;engine.dispose();window.removeEventListener('pagehide',pagehide);document.removeEventListener('visibilitychange',hide);onOpenChange(false);if(controllerRef.current===combined)controllerRef.current=null;};
  },[open,lang,speakerId,scope,controllerRef,onOpenChange,signedIn]);
  const toggle=()=>{if(open)controllerRef.current?.stop();setNotice('');setOpen(v=>!v);};
  const start=()=>{resetNatural();setNotice('');controllerRef.current?.startDictation();};
  const listen=()=>{resetNatural();setNotice('');const text=readReply();if(text)controllerRef.current?.speak(text);};
  const preview=()=>{resetNatural();setNotice('');controllerRef.current?.preview();};
  const changeVoice=e=>{setNotice('');controllerRef.current?.selectVoice(e.target.value);};
  const changePace=e=>{setNotice('');controllerRef.current?.setRate(Number(e.target.value));};
  const resetVoice=()=>{setNotice('');controllerRef.current?.resetVoice();};
  const refresh=()=>{setNotice('');controllerRef.current?.refreshVoices();};
  const generateNatural=async()=>{
    if(!signedIn||naturalAvailable!==true||!conversationId||!messageId||!replyReady||!profile||!naturalRef.current||hashing.current||settingsDisabled)return;
    const plain=naturalVoiceProse(readReply());if(!plain){setNaturalState('error');return;}if([...plain].length>700){setNaturalState('tooLong');return;}
    const g=epoch.current,client=naturalRef.current;
    hashing.current=true;setNaturalState('generating');controllerRef.current?.cancelDictation();
    try{
      const digest=await digestVisible(plain);
      if(g!==epoch.current||naturalRef.current!==client)return;
      const payload=naturalVoicePayload({conversationId,messageId,language:lang,profileId:profile,nonce:crypto.randomUUID(),digest});
      await client.listen(payload,JSON.stringify([messageId,profile,digest]));
    }catch{if(g===epoch.current)setNaturalState('error');}
    finally{if(g===epoch.current)hashing.current=false;}
  };
  return <section className="okdv" aria-label={t.voice} lang={lang} dir={lang==='he'?'rtl':undefined}>
    <style>{css}</style>
    <button type="button" className="okdv-toggle" aria-expanded={open} aria-label={open?t.close:t.voice} onClick={toggle}>{open?<X aria-hidden/>:<Mic aria-hidden/>}{t.voice}</button>
    {open&&<div className="okdv-panel">
      <p>{t.privacy}</p>
      <div className="okdv-tools">
        {state.listening?<><button type="button" onClick={()=>controllerRef.current?.finishDictation()}>{t.finish}</button><button type="button" onClick={()=>{controllerRef.current?.cancelDictation();setNotice('');}}>{t.cancel}</button></>:
          state.canDictate&&<button type="button" disabled={disabled} onClick={start}><Mic aria-hidden/>{t.dictate}</button>}
        {state.speaking?<button type="button" onClick={()=>controllerRef.current?.stop()}><Square aria-hidden/>{t.stop}</button>:
          <button type="button" disabled={!replyReady||state.listening||disabled} onClick={listen}><Volume2 aria-hidden/>{n.local}</button>}
      </div>
      {signedIn&&<div className="okdv-settings" aria-label={n.title}>
        <label className="okdv-settings-field">{n.title}
          <select value={naturalChoice} disabled={settingsDisabled} onChange={e=>setNaturalChoice(e.target.value)}>
            <option value="auto">{n.auto}{profile&&naturalChoice==='auto'?' · '+profile:''}</option>
            <option value="charon">Charon</option><option value="kore">Kore</option>
          </select>
        </label>
        <p>{n.notice}</p>
        {naturalAvailable!==true&&<p role="status">{naturalAvailable===null?n.checking:n.unavailable}</p>}
        {!profile&&<p>{n.choose}</p>}
        <div className="okdv-tools">
          {naturalState==='generating'||naturalState==='playing'?<button type="button" onClick={()=>{if(naturalState==='generating')resetNatural();else naturalRef.current?.stop();}}>{t.stop}</button>:
          naturalState==='ready'?<button type="button" disabled={settingsDisabled||!replyReady} onClick={()=>naturalRef.current?.play()}><Volume2 aria-hidden/>{n.play}</button>:
          <button type="button" disabled={naturalAvailable!==true||!replyReady||!conversationId||!messageId||!profile||settingsDisabled} onClick={generateNatural}><Volume2 aria-hidden/>{n.generate}</button>}
        </div>
        <p role="status" aria-live="polite">{n[naturalState]||''}</p>
      </div>}
      {!state.canDictate&&<p>{t.noMic}</p>}
      {!state.canSpeak&&<p>{t.noVoice}</p>}
      <p role="status" aria-live="polite">{state.listening?t.active:state.speaking?t.speaking:(t[notice]||labels[notice]||(!replyReady?t.wait:''))}</p>
      <details className="okdv-settings">
        <summary>{labels.settings}</summary>
        <label className="okdv-settings-field">{t.voice}
          <select value={options.selectedId} disabled={settingsDisabled||!options.options.length} onChange={changeVoice}>
            <option value="">{labels.auto}{!options.selectedId&&options.activeName?' · '+options.activeName:''}</option>
            {options.options.map(v=><option key={v.id} value={v.id}>{v.name} ({v.lang})</option>)}
          </select>
        </label>
        <label className="okdv-settings-field">{labels.pace}: {options.rate.toFixed(2)}×
          <input type="range" min={VOICE_RATE_MIN} max={VOICE_RATE_MAX} step={0.05} value={options.rate} onChange={changePace} disabled={settingsDisabled||!state.canSpeak}/>
        </label>
        <div className="okdv-tools">
          {state.speaking?<button type="button" onClick={()=>controllerRef.current?.stop()}><Square aria-hidden/>{t.stop}</button>:<button type="button" disabled={settingsDisabled||!state.canSpeak} onClick={preview}><Volume2 aria-hidden/>{labels.preview}</button>}
          <button type="button" disabled={settingsDisabled} onClick={resetVoice}>{labels.reset}</button>
          <button type="button" disabled={settingsDisabled} onClick={refresh}>{labels.refresh}</button>
        </div>
        {options.options.length<=1&&<p>{labels.limited}</p>}
        <p>{labels.hint}</p>
      </details>
    </div>}
  </section>;
}