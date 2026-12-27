import React, {useLayoutEffect, useRef, useState} from 'react';
import {ArrowLeft, BookOpen, Send} from 'lucide-react';
import {base44} from '@/api/base44Client';
import {extractDisplayMessage} from '@/lib/olam-katan-dialogue';
import {wrapLedgerCitationTurn} from '@/lib/olam-katan-ledger-citations';
import {createStudyTransport} from '@/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import {loadNefeshEdition, createSageScope} from '@/lib/olam-reviewed-study/nefesh-scope.mjs';
import LedgerSources from './LedgerSources';

const COPY = {
  en:{
    title:'Nefesh HaChayim',browse:'Read Nefesh HaChayim',back:'Back to conversation',read:'Read the original',
    section:'Gate / section',chapter:'Chapter',paragraph:'Paragraph',part:'Excerpt',edition:'Hebrew edition',source:'Open this paragraph on Sefaria',
    note:'825 passages from the author’s reviewed main work. Paragraph numbers follow the edition, with gaps; supplemental material by his son is separate. The author sometimes quotes another speaker; a passage is not a personal recollection.',
    pin:'Study this excerpt',study:'Passage study',interpretation:'Reading companion · interpretation',scope:'This is a separate conversation about the excerpt you chose.',
    ask:'What would you like to understand about this excerpt?',send:'Send',busy:'Waiting for a reply…',
    provisional:'This reply is visible. You can ask again once it is complete.',refresh:'Check for a reply',
    loading:'Opening the Hebrew edition…',invalid:'Your sign-in changed. Return to the conversation.',
    unavailable:'This reading could not be opened. Your original conversation is unchanged.',
    uncertain:'Your question may already have been sent. Check for a reply rather than resending.',
    closing:'This short closing can be read but not attached to a study question.'
  },
  es:{
    title:'Nefesh HaChayim',browse:'Leer Nefesh HaChayim',back:'Volver a la conversación',read:'Leer el original',
    section:'Puerta / sección',chapter:'Capítulo',paragraph:'Párrafo',part:'Fragmento',edition:'Edición hebrea',source:'Abrir este párrafo en Sefaria',
    note:'825 pasajes de la obra principal revisada. La numeración respeta la edición, con saltos; los materiales complementarios de su hijo son aparte. A veces el autor cita a otras personas: el pasaje no es un recuerdo personal.',
    pin:'Estudiar este fragmento',study:'Estudio del pasaje',interpretation:'Guía de estudio · interpretación',scope:'Esta es una conversación aparte sobre el fragmento que elegiste.',
    ask:'¿Qué te gustaría entender de este fragmento?',send:'Enviar',busy:'Esperando la respuesta…',
    provisional:'Ya puedes leer la respuesta. Cuando termine, podrás hacer otra pregunta.',refresh:'Comprobar si hay respuesta',
    loading:'Abriendo la edición hebrea…',invalid:'Tu sesión cambió. Vuelve a la conversación.',
    unavailable:'No se pudo abrir esta lectura. Tu conversación original no ha cambiado.',
    uncertain:'Puede que ya se haya enviado tu pregunta. Comprueba si hay respuesta antes de volver a enviarla.',
    closing:'Puedes leer este breve cierre, pero no adjuntarlo a una pregunta de estudio.'
  },
  he:{
    title:'נפש החיים',browse:'קריאה בנפש החיים',back:'חזרה לשיחה',read:'קריאת המקור',
    section:'שער / חלק',chapter:'פרק',paragraph:'פסקה',part:'קטע',edition:'המהדורה בעברית',source:'לקריאת הפסקה בספריא',
    note:'825 קטעים מגוף החיבור שנבדק. מספור הפסקאות נאמן למהדורה וכולל דילוגים; התוספות מאת בנו הן בנפרד. לפעמים המחבר מביא דברים בשם אחרים; אין לקרוא את הקטע כזיכרון אישי שלו.',
    pin:'לימוד הקטע הזה',study:'לימוד המקור',interpretation:'עיון מודרך · פרשנות',scope:'זו שיחה נפרדת על הקטע שנבחר.',
    ask:'מה היית רוצה להבין בקטע הזה?',send:'שליחה',busy:'ממתינים לתשובה…',
    provisional:'אפשר כבר לקרוא את התשובה. בסיום המענה ניתן לשאול שאלה נוספת.',refresh:'בדיקה אם התקבלה תשובה',
    loading:'המהדורה העברית נפתחת…',invalid:'חל שינוי בחשבון המחובר. יש לחזור לשיחה.',
    unavailable:'לא ניתן לפתוח את הקטע כרגע. השיחה המקורית נשארה ללא שינוי.',
    uncertain:'ייתכן שהשאלה כבר נשלחה. אפשר לבדוק אם התקבלה תשובה במקום לשלוח אותה שוב.',
    closing:'אפשר לקרוא את מילות הסיום הקצרות האלה, אך לא לצרף אותן לשאלת לימוד.'
  }
};
const AUTH='chaim-of-volozhin', WORK='nefesh-hachayim';
const EMPTY={messages:[],sending:false,pending:false,failedAfterSend:false,invalid:false,error:null};
const numbers=n=>Array.from({length:n},(_,i)=>i+1);
// Scope sizing locally: this panel can mount inside the world overlay, where the
// application's global utility reset is not guaranteed to be inherited.
const STUDY_SIZING = `
.okd-nefesh-study,.okd-nefesh-study *{box-sizing:border-box}
.okd-nefesh-study{width:100%;min-inline-size:0}
.okd-nefesh-study .okd-study-head{width:100%;min-inline-size:0;flex-wrap:wrap}
.okd-nefesh-study .okd-study-heading,.okd-nefesh-study .okd-study-back{min-inline-size:0;max-inline-size:100%;overflow-wrap:anywhere}
.okd-nefesh-study .okd-study-back{white-space:normal}
.okd-nefesh-study .okd-chat-messages,.okd-nefesh-study .okd-chat-input-bar,.okd-nefesh-study article{width:100%;min-inline-size:0;overflow-wrap:anywhere}
.okd-nefesh-study .okd-chat-messages blockquote{max-inline-size:100%;min-inline-size:0;overflow-wrap:anywhere}
.okd-nefesh-study .okd-chat-input-bar .okd-send-btn{flex-shrink:0}
.okd-nefesh-study .okd-bubble{min-inline-size:0;overflow-wrap:anywhere}
`;


function NumberField({label,value,onChange,values}){
  return <label className="flex min-w-0 flex-col gap-1 text-sm"><span>{label}</span>
    <select className="min-h-11 min-w-0 rounded border border-current bg-transparent px-2 text-base"
      value={value} onChange={event=>onChange(Number(event.target.value))}>
      {values.map(n=><option key={n} value={n} className="bg-white text-slate-900">{n}</option>)}
    </select></label>;
}
const sectionNames={
 en:['Gate I','Gate II','Gate III','Interlude: Chapters','Gate IV'],
 es:['Puerta I','Puerta II','Puerta III','Interludio: capítulos','Puerta IV'],
 he:['שער א','שער ב','שער ג','פרקים (בין השערים)','שער ד']
};
function SectionField({locale,value,onChange,sections,t}){
 return <label className="flex min-w-0 flex-col gap-1 text-sm"><span>{t.section}</span><select className="min-h-11 min-w-0 rounded border border-current bg-transparent px-2 text-base" value={value} onChange={event=>onChange(event.target.value)}>
 {sections.map(({key,idx})=><option key={key} value={key} className="bg-white text-slate-900">{sectionNames[locale][idx]}</option>)}</select></label>;
}
function SourceText({passage,t,locale}){
  // Both the text and the outgoing link come from the pinned edition; generated speech never supplies either.
  return <article className="my-3 min-w-0 space-y-2" aria-label={t.read}>
    <p className="text-sm"><bdi>{t.title}</bdi> · {sectionNames[locale][passage.sectionIndex]} · {t.chapter} {passage.chapter}, {t.paragraph} {passage.paragraph} · {t.part} <bdi>{passage.window}/{passage.windowCount}</bdi></p>
    <blockquote dir="rtl" lang="he" className="m-0 select-text border-s-2 border-current ps-4 text-start text-lg leading-loose [overflow-wrap:anywhere]">{passage.text}</blockquote>
    <p className="text-sm">{t.edition}: <bdi>{passage.meta.version} · {passage.meta.license}</bdi> · <a href={passage.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t.source}</a></p>
  </article>;
}
function dispose(b){
  if(!b)return;
  b.controller.abort();b.transport?.close();b.reader?.leave();
}

export function useNefeshStudy({enabled,figure,lang,accountId,ordinaryBusy}){
  const locale=Object.hasOwn(COPY,lang)?lang:'en', t=COPY[locale];
  const allowed=enabled===true&&figure?.id==='nefesh-hachaim'&&typeof accountId==='string'&&accountId.trim()!=='';
  const owner=allowed?JSON.stringify([accountId,figure.id,locale]):null;
  const [page,setPage]=useState(null),[chat,setChat]=useState(EMPTY),[input,setInput]=useState('');
  const box=useRef(null),entry=useRef(null),heading=useRef(null),restore=useRef(false);
  const current=page&&page.owner===owner&&allowed?page:null;
  useLayoutEffect(()=>()=>{const b=box.current;box.current=null;dispose(b);},[owner]);
  useLayoutEffect(()=>{if(current)heading.current?.focus();else if(restore.current){restore.current=false;entry.current?.focus();}},[current?.mode]);

  function close(){
    const b=box.current;box.current=null;dispose(b);
    restore.current=true;setPage(null);setChat(EMPTY);setInput('');
  }
  function pick(b,section,chapter=null,paragraph=null,window=1){
    if(box.current!==b||b.transport||!b.reader||b.owner!==owner)return;
    const key={author:AUTH,work:WORK,section};
    const choices=b.reader.select(b.ticket,key);
    if(choices.status!=='choose-chapter'){b.reading=null;setPage({owner,mode:'error'});return;}
    const c=chapter??choices.chapters[0], options=b.reader.select(b.ticket,{...key,chapter:c});
    if(options.status!=='choose-paragraph'){b.reading=null;setPage({owner,mode:'error'});return;}
    const result=b.reader.select(b.ticket,{...key,chapter:c,paragraph:paragraph??options.options[0],window});
    if(result.status!=='reading'){b.reading=null;setPage({owner,mode:'error'});return;}
    b.reading=result.reading;
    setPage({owner,mode:'read',sections:b.sections,options:result.paragraphs,chapters:result.chapters,reading:b.reading});
  }
  async function open(){
    if(!allowed||ordinaryBusy||box.current)return;
    const b={owner,controller:new AbortController()};box.current=b;
    setPage({owner,mode:'loading'});setChat(EMPTY);setInput('');
    try{
      const ed=await loadNefeshEdition({signal:b.controller.signal});
      if(box.current!==b||b.controller.signal.aborted)return;
      b.reader=ed.newSession();b.sections=ed.sections;
      b.ticket=b.reader.enter({mode:'mefaresh',persona:figure.id,account:accountId,session:'native-reader'});
      if(!b.ticket)throw Error('Unavailable');
      pick(b,b.sections[0].key);
    }catch{if(box.current===b&&!b.controller.signal.aborted)setPage({owner,mode:'error'});}
  }
  function pin(){
    const b=box.current;
    if(!allowed||ordinaryBusy||!b||b.owner!==owner||b.transport||!b.reading?.studyEligible||b.reading!==current?.reading)return;
    try{
      const selected=createSageScope({reader:b.reader,ticket:b.ticket,reading:b.reading,accountId,lang:locale});
      if(!selected)throw Error('Unavailable');
      const {scope,epoch}=selected;
      const transport=createStudyTransport({scope,epoch,accountId,api:base44,identity:figure,grounding:'',wrap:wrapLedgerCitationTurn,
        onState:patch=>{if(box.current===b&&b.transport===transport)setChat(old=>({...old,...patch}));}});
      b.transport=transport;setChat(EMPTY);setPage({owner,mode:'study',reading:b.reading});setInput('');
    }catch{if(box.current===b){b.reader?.leave();setPage({owner,mode:'error'});}}
  }
  const blocked=chat.pending||chat.sending||chat.invalid||chat.failedAfterSend;
  function send(event){
    event.preventDefault();const b=box.current,draft=input.trim();
    if(!allowed||!draft||blocked||ordinaryBusy||b?.owner!==owner||!b.transport||b.submitting)return;
    b.submitting=true;
    b.transport.send(draft).then(ok=>{if(ok&&box.current===b)setInput(prev=>prev.trim()===draft?'':prev);})
      .finally(()=>{b.submitting=false;});
  }
  const browseUI=allowed?<button ref={entry} type="button" className="okd-btn-chip" disabled={ordinaryBusy} onClick={open}><BookOpen size={14} aria-hidden="true"/>{t.browse}</button>:null;
  if(!current)return {browseUI,studyUI:null};
  const reading=current.reading, inStudy=current.mode==='study';
  const studyUI=<section className="okd-chat-shell okd-study-shell okd-nefesh-study" lang={locale} dir={locale==='he'?'rtl':'ltr'}>
    <style>{STUDY_SIZING}</style>
    <header className="okd-chat-header okd-study-head flex-wrap">
      <div className="okd-study-heading"><small>{inStudy?t.study:t.read}</small><h2 ref={heading} tabIndex={-1}>{t.title}</h2></div>
      <button type="button" className="okd-btn-chip okd-study-back" onClick={close}><ArrowLeft aria-hidden="true" size={14}/>{t.back}</button>
    </header>
    <div className="okd-chat-messages">
      {current.mode==='loading'&&<p role="status">{t.loading}</p>}
      {current.mode==='error'&&<p role="alert">{t.unavailable}</p>}
      {reading&&<>
        {!inStudy&&<div className="flex flex-wrap gap-3">
          <SectionField locale={locale} value={reading.section} onChange={x=>pick(box.current,x)} sections={current.sections} t={t}/>
          <NumberField label={t.chapter} value={reading.chapter} values={current.chapters} onChange={c=>pick(box.current,reading.section,c)}/>
          <NumberField label={t.paragraph} value={reading.paragraph} values={current.options} onChange={p=>pick(box.current,reading.section,reading.chapter,p)}/>
          <NumberField label={t.part} value={reading.window} values={numbers(reading.windowCount)} onChange={w=>pick(box.current,reading.section,reading.chapter,reading.paragraph,w)}/>
        </div>}
        <SourceText passage={reading} t={t} locale={locale}/>
        <p className="okd-starters-note">{t.note}</p>
        {!inStudy&&(reading.studyEligible?<button type="button" className="okd-btn-chip" onClick={pin} disabled={ordinaryBusy}>{t.pin}</button>:<p role="note">{t.closing}</p>)}
      </>}
      {inStudy&&<>
        <p className="okd-starters-note">{t.scope}</p>
        <div aria-live="polite">{chat.messages.map(m=><div className={'okd-msg-row '+(m.role==='user'?'user':'assistant')} key={m.id}>
          <div className={'okd-bubble '+(m.role==='user'?'user':'assistant')}>{m.role==='assistant'&&<p className="okd-starters-note text-xs mb-1">{t.interpretation}</p>}<p dir="auto" className="whitespace-pre-wrap [overflow-wrap:anywhere]">{m.role==='user'?extractDisplayMessage(m.content):m.content}</p>
          {m.role==='assistant'&&<LedgerSources sources={m.ledgerSources} lang={locale}/>}</div>
        </div>)}</div>
        {!chat.invalid&&!chat.failedAfterSend&&(chat.sending||chat.pending)&&<p role="status">{chat.messages.at(-1)?.role==='assistant'?t.provisional:t.busy}</p>}
        {(chat.invalid||chat.error)&&<p role="alert">{t[chat.invalid?'invalid':chat.error]||t.unavailable}</p>}
        {!chat.invalid&&!chat.sending&&(chat.pending||chat.failedAfterSend)&&<button className="okd-btn-chip" type="button" onClick={()=>box.current?.transport?.refresh()}>{t.refresh}</button>}
      </>}
    </div>
    {inStudy&&<form onSubmit={send} className="okd-chat-input-bar"><textarea className="okd-textarea" aria-label={t.ask} placeholder={t.ask} rows={1} value={input} disabled={blocked||ordinaryBusy} onChange={e=>setInput(e.target.value)}/>
      <button type="submit" aria-label={t.send} className="okd-send-btn" disabled={blocked||ordinaryBusy||!input.trim()}><Send aria-hidden="true" size={16}/></button></form>}
  </section>;
  return {browseUI,studyUI};
}
