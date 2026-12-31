import React, { useEffect, useRef, useState } from 'react';
import { Mic, Volume2, Square, X } from 'lucide-react';
import { createDialogueVoice } from '@/lib/olam-dialogue-voice.mjs';

const strings = {
  en: {voice:'Voice', close:'Close voice controls', dictate:'Dictate', finish:'Finish', cancel:'Discard', listen:'Listen to reply', stop:'Stop', active:'Listening…', speaking:'Reading aloud…', review:'Your words are ready. Edit them and tap Send.', privacy:'Your browser may use its speech service for dictation. Only the text you send enters the chat.', noMic:'You can dictate with your keyboard microphone or type.', denied:'Microphone unavailable. Use keyboard dictation or type instead.', noSpeech:'No words were captured. Try again or type.', noVoice:'No local English voice found. You can still read the reply.', playFailed:'Playback stopped. Tap Listen to retry, or read the reply.', wait:'Listen becomes available after an answer is ready.'},
  es: {voice:'Voz', close:'Cerrar controles de voz', dictate:'Dictar', finish:'Terminar', cancel:'Descartar', listen:'Oír la respuesta', stop:'Parar', active:'Escuchando…', speaking:'Leyendo en voz alta…', review:'Tu texto está listo. Revísalo y pulsa Enviar.', privacy:'Tu navegador puede usar su servicio de voz para el dictado. Al chat solo llega el texto que envías.', noMic:'Puedes dictar con el micrófono del teclado o escribir.', denied:'El micrófono no está disponible. Usa el dictado del teclado o escribe.', noSpeech:'No se captaron palabras. Inténtalo de nuevo o escribe.', noVoice:'No se encontró una voz local en español. Puedes leer la respuesta.', playFailed:'Se detuvo el audio. Pulsa Oír para volver a intentarlo.', wait:'Podrás escuchar la respuesta cuando esté lista.'},
  he: {voice:'קול', close:'סגירת אפשרויות הקול', dictate:'הכתבה', finish:'סיום', cancel:'ביטול', listen:'האזנה לתשובה', stop:'עצירה', active:'בהאזנה…', speaking:'התשובה מוקראת…', review:'הטקסט מוכן. אפשר לערוך אותו וללחוץ על שליחה.', privacy:'ייתכן שהדפדפן ישתמש בשירות זיהוי הדיבור שלו. רק טקסט שנבחר לשליחה נכנס לשיחה.', noMic:'אפשר להכתיב דרך המיקרופון של המקלדת או להקליד.', denied:'אין גישה למיקרופון. אפשר להשתמש בהכתבה במקלדת או להקליד.', noSpeech:'לא נקלטו מילים. אפשר לנסות שוב או להקליד.', noVoice:'לא נמצא קול מקומי בעברית. עדיין אפשר לקרוא את התשובה.', playFailed:'ההקראה הופסקה. אפשר לנסות שוב או לקרוא את התשובה.', wait:'אפשר יהיה להאזין כשהתשובה תהיה מוכנה.'}
};
const initial = {canDictate:false,canSpeak:false,listening:false,speaking:false};
const css = `.okdv{flex:none;padding:0 .8rem;color:inherit;font:inherit}.okdv-tools{display:flex;align-items:center;gap:.35rem;flex-wrap:wrap}.okdv button{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:44px;padding:.3rem .65rem;font:inherit;font-size:.84rem;border:1px solid currentColor;border-radius:1rem;color:inherit;background:transparent;cursor:pointer}.okdv button[disabled]{opacity:.5;cursor:default}.okdv button:focus-visible{outline:2px solid currentColor;outline-offset:2px}.okdv button.okdv-toggle{border:0;padding-inline:.25rem}.okdv svg{width:16px;height:16px}.okdv-panel{max-block-size:min(31dvh,15rem);overflow:auto;overscroll-behavior:contain;padding:0 .15rem .4rem}.okdv p{font-size:.78rem;line-height:1.4;margin:.18rem 0 .4rem}.okdv p:empty{display:none}`;

// Isolated from the agent client: this component can populate a draft or read
// a rendered answer. It has no send operation and cannot submit a chat turn.
export default function DialogueVoice({lang,speakerId,controllerRef,onOpenChange,appendDraft,readReply,replyReady,disabled}){
  const [open,setOpen]=useState(false), [state,setState]=useState(initial), [notice,setNotice]=useState('');
  const draftRef=useRef(appendDraft); draftRef.current=appendDraft;
  const t=strings[lang]||strings.en;
  useEffect(()=>{
    if(!open)return;
    onOpenChange(true);
    let active=true;
    const engine=createDialogueVoice({host:window,lang,speakerId,
      onState:s=>{if(active)setState(s);},onDraft:s=>{if(active)draftRef.current(s);},
      onNotice:k=>{if(active)setNotice(k);}
    });
    controllerRef.current=engine;
    return ()=>{active=false;engine.dispose();onOpenChange(false);if(controllerRef.current===engine)controllerRef.current=null;};
  },[open,lang,speakerId,controllerRef,onOpenChange]);
  const toggle=()=>{if(open)controllerRef.current?.stop();setNotice('');setOpen(v=>!v);};
  const start=()=>{setNotice('');controllerRef.current?.startDictation();};
  const listen=()=>{setNotice('');const text=readReply();if(text)controllerRef.current?.speak(text);};
  return <section className="okdv" aria-label={t.voice} lang={lang} dir={lang==='he'?'rtl':undefined}>
    <style>{css}</style>
    <button type="button" className="okdv-toggle" aria-expanded={open} aria-label={open?t.close:t.voice} onClick={toggle}>{open?<X aria-hidden/>:<Mic aria-hidden/>}{t.voice}</button>
    {open&&<div className="okdv-panel">
      <p>{t.privacy}</p>
      <div className="okdv-tools">
        {state.listening?<><button type="button" onClick={()=>controllerRef.current?.finishDictation()}>{t.finish}</button><button type="button" onClick={()=>{controllerRef.current?.cancelDictation();setNotice('');}}>{t.cancel}</button></>:
          state.canDictate&&<button type="button" disabled={disabled} onClick={start}><Mic aria-hidden/>{t.dictate}</button>}
        {state.speaking?<button type="button" onClick={()=>controllerRef.current?.stop()}><Square aria-hidden/>{t.stop}</button>:
          <button type="button" disabled={!replyReady||state.listening||disabled} onClick={listen}><Volume2 aria-hidden/>{t.listen}</button>}
      </div>
      {!state.canDictate&&<p>{t.noMic}</p>}
      {!state.canSpeak&&<p>{t.noVoice}</p>}
      <p role="status" aria-live="polite">{state.listening?t.active:state.speaking?t.speaking:(t[notice]||(!replyReady?t.wait:''))}</p>
    </div>}
  </section>;
}
