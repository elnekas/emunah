import React, {useLayoutEffect, useRef, useState} from 'react';
import ReactMarkdown from 'react-markdown';
import {Send,ArrowLeft,BookOpen} from 'lucide-react';
import {Image} from '@/components/ui/image';
import {base44} from '@/api/base44Client';
import {buildGroundingPayload, extractDisplayMessage} from '@/lib/olam-katan-dialogue';
import * as native from '@/lib/olam-katan-ledger-citations';
import {loadReviewedScope,supportsReviewedStudy} from '@/lib/olam-reviewed-study/load-reviewed-scope.mjs';
import {createStudyTransport} from '@/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import ReviewedReadingShelf from './ReviewedReadingShelf';
import LedgerSources from './LedgerSources';

const words={
 en:{provisional:'The reply is visible. Follow-ups unlock when the service confirms completion.',check:'Check for a reply',browse:'Browse readings about',back:'Back to conversation',study:'Passage study',note:'A separate conversation about this passage, not the current scene.',ask:'Ask about this passage',send:'Send',busy:'Waiting for the reply…',unavailable:'The reading is unavailable. You can still use the original conversation.',uncertain:'Your question may have been sent. Please do not resend it here.',invalid:'Your sign-in changed. Return to the conversation.'},
 es:{provisional:'La respuesta ya se puede leer. Podrás continuar cuando el servicio confirme que ha terminado.',check:'Comprobar si hay respuesta',browse:'Explorar lecturas sobre',back:'Volver a la conversación',study:'Estudio del pasaje',note:'Una conversación aparte sobre este pasaje, no sobre la escena actual.',ask:'Pregunta sobre este pasaje',send:'Enviar',busy:'Esperando la respuesta…',unavailable:'La lectura no está disponible. Puedes seguir con la conversación original.',uncertain:'Es posible que ya se haya enviado tu pregunta. No la vuelvas a enviar aquí.',invalid:'Tu sesión cambió. Vuelve a la conversación.'},
 he:{provisional:'התשובה זמינה לקריאה. אפשר יהיה להמשיך כאשר יתקבל אישור שהמענה הסתיים.',check:'בדיקה אם התקבלה תשובה',browse:'קריאה במקורות על',back:'חזרה לשיחה',study:'לימוד מקור',note:'זוהי שיחה נפרדת על המקור שבחרת, ולא על הסצנה הנוכחית.',ask:'שאלה על המקור',send:'שליחה',busy:'ממתינים לתשובה…',unavailable:'המקור אינו זמין כרגע. אפשר להמשיך בשיחה המקורית.',uncertain:'ייתכן שהשאלה כבר נשלחה. אין לשלוח אותה שוב כאן.',invalid:'חל שינוי בהתחברות. יש לחזור לשיחה.'}
};
// Source links are rendered only from our checked catalog. Never load media or follow URLs supplied by generated prose.
const studyMarkdown={img:()=>null,a:({children})=><span>{children}</span>};
const idle={messages:[],pending:false,sending:false,failedAfterSend:false,invalid:false,question:null,error:null};
export function useReviewedReading({figure,mode,parsha,lang,inline=false,accountId,registryIndividual,portions,ordinaryBusy}){
 const [browse,setBrowse]=useState(null),[view,setView]=useState(null),[state,setState]=useState(idle),[input,setInput]=useState('');
 const box=useRef(null),browseButton=useRef(null),title=useRef(null),restoreFocus=useRef(false);
 useLayoutEffect(()=>{if(view)title.current?.focus();else if(restoreFocus.current){restoreFocus.current=false;browseButton.current?.focus();}},[view]);
 // Parent keys this native page on the committed route, persona, language and verified account.
 // A layout cleanup revokes the mount before a replacement view paints (also in Strict Mode).
 useLayoutEffect(()=>{const b={loader:null,session:null,h:null,e:null};box.current=b;return()=>{box.current=null;b.loader?.abort();b.session?.close();if(b.e)b.h?.close(b.e);};},[]);
 const ok=mode==='character'&&registryIndividual&&!!accountId&&supportsReviewedStudy(figure.id);
 const t=words[lang]||words.en;
 async function confirm(){
   const b=box.current;if(!ok||!b||b.loader||b.session||ordinaryBusy)return;
   const loader=new AbortController();b.loader=loader;setBrowse({loading:true});
   try{
     const h=await loadReviewedScope(figure.id,native,{signal:loader.signal});
     if(box.current!==b||loader.signal.aborted)return;
     const e=h.enterHost(b,{id:figure.id,mode,lang,parshaId:parsha?.id??null,individual:true,explicitSelection:true});
     b.h=h;b.e=e;setBrowse({rows:h.browseLife(e)});
   }catch{if(box.current===b&&!loader.signal.aborted)setBrowse({error:true});}
   finally{if(b.loader===loader)b.loader=null;}
 }
 function start(id){
    const b=box.current;if(!ok||ordinaryBusy||!b?.e||b.session)return;
    const e=b.h.chooseStudy(b.e,id);if(!e)return;
    b.e=e;
    const place=portions.find(p=>p.id===e.selection.stage);
    if(!place){b.e=b.h.returnNative(e);return;}
    const g=buildGroundingPayload({mode,figure,parsha:place,lang});
    const s=createStudyTransport({scope:b.h,epoch:e,accountId,api:base44,identity:figure,grounding:g,wrap:native.wrapLedgerCitationTurn,onState:p=>{if(box.current===b&&b.session===s)setState(old=>({...old,...p}));}});
    b.session=s;setState(idle);setInput('');setView(e.selection);
 }
 function back(){const b=box.current;if(!b)return;restoreFocus.current=true;b.session?.close();b.session=null;b.e=null;b.h=null;setInput('');setView(null);setBrowse(null);setState(idle);}
 const disabled=state.invalid||state.pending||state.sending||state.failedAfterSend;
 const send=()=>{const draft=input.trim();if(!draft||disabled)return;const b=box.current,s=b?.session;if(!s)return;
   s.send(draft).then(done=>{if(box.current===b&&b.session===s&&done)setInput(current=>current.trim()===draft?'':current);});};
 const browseUI=ok?(browse?.rows?<ReviewedReadingShelf rows={browse.rows} lang={lang} personaId={figure.id} explicitIndividual onStudy={start} busy={ordinaryBusy}/>:<>
  <button type="button" ref={browseButton} className="okd-btn-chip" disabled={browse?.loading||ordinaryBusy} onClick={confirm}>{t.browse} {figure.name}</button>
  {browse?.error&&<p role="status">{t.unavailable}</p>}</>):null;
 const studyUI=view&&ok?<section className={`okd-chat-shell okd-study-shell${inline?' okd-chat-inline':''}`} lang={lang} dir={lang==='he'?'rtl':'ltr'}>
   <header className={inline?'okd-inline-header':'okd-chat-header'}>
    <div className={inline?'okd-inline-header-top okd-study-head':'okd-study-head'}>
     <div className="okd-study-heading">
       <small className={inline?'okd-inline-kicker':undefined}><BookOpen aria-hidden="true" size={14}/>{t.study} · {figure.name}</small>
       <h2 ref={title} tabIndex={-1} dir="auto">{view.ref}</h2>
     </div>
     <button type="button" className="okd-btn-chip okd-study-back" onClick={back}><ArrowLeft size={14} aria-hidden="true"/>{t.back}</button>
    </div>
   </header>
   <div className="okd-chat-messages" aria-live="polite"><p className="okd-starters-note">{t.note}</p>
   {state.messages.map((msg,i)=><div key={i} className={'okd-msg-row '+(msg.role==='assistant'?'assistant':'user')}>{msg.role==='assistant'&&<div className="okd-msg-avatar"><Image src={figure.portraitUrl} alt="" className="w-full h-full object-cover" fittingType="fill"/></div>}<div className={'okd-bubble '+msg.role}>
     {msg.role==='user'?<p>{extractDisplayMessage(msg.content)}</p>:<><div className="okd-markdown"><ReactMarkdown components={studyMarkdown}>{msg.content}</ReactMarkdown></div><LedgerSources sources={msg.ledgerSources} lang={lang}/></>}
   </div></div>)}
   {(state.sending||state.pending)&&!state.invalid&&!state.failedAfterSend&&<p role="status">{state.messages.at(-1)?.role==='assistant'?t.provisional:t.busy}</p>}
   {!state.invalid&&!state.sending&&(state.pending||state.failedAfterSend)&&<button type="button" className="okd-btn-chip" onClick={()=>box.current?.session?.refresh()}>{t.check}</button>}
   {(state.invalid||state.error)&&<p role="alert">{t[state.invalid?'invalid':state.error]}</p>}
   </div><form className="okd-chat-input-bar" onSubmit={event=>{event.preventDefault();send();}}>
   <textarea className="okd-textarea" aria-label={t.ask} placeholder={t.ask} value={input} disabled={disabled} rows={1} onChange={e=>setInput(e.target.value)}/>
   <button className="okd-send-btn" aria-label={t.send} disabled={disabled||!input.trim()} type="submit"><Send size={16} aria-hidden="true"/></button></form></section>:null;
 return {browseUI,studyUI};
}
