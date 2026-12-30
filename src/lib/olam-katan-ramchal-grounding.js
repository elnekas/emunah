// Applies only to the native Ramchal conversation. Matching a phrase proves it appears
// in the offered passage; it does NOT prove the model's interpretation follows from it.
import {dhChapters} from './olam-katan-dh-chapters.js';
const NAMES = {
  en: { grounded:'AI interpretation · compare with the Hebrew below', free:'Conversation · no verified quotation attached' },
  es: { grounded:'Interpretación de la IA · compárala con el hebreo de abajo', free:'Conversación · sin cita textual verificada' },
  he: { grounded:'פרשנות של בינה מלאכותית · אפשר להשוות למקור שלהלן', free:'שיחה · לא צורף ציטוט מאומת' }
};
export const ramchalBadge=(sources,lang)=>(NAMES[lang]||NAMES.en)[sources?.length?'grounded':'free'];
const protocol='Ramchal, Beit Midrash edition. Respond naturally in the learner’s language. Your voice is an educational interpretation, not a transcript of the historical author. Honor active_reading_scope for the CURRENT question: if it is an explicitly requested work, part, chapter or passage, stay exclusively within it unless the learner changes or compares them. A scope with scopeKind topic is a relevant topical selection for this question, not a permanent reading restriction. Never drag an unrelated old passage into a new question. Do not volunteer a different work or summarize the next chapter when the learner explicitly requested a particular chapter. If the learner asks a broad question about the Creator and the offered local On the Creator passages are the six foundations, explain all six naturally, distinguishing His existence and perfection from the limits of our comprehension. Where an overview or recap appears inside the requested chapter, start with its actual subject. Continue that same reading on follow-up. Read approved_source_shelf anew for THIS question; search hits are candidates, NOT conclusions. Attribute a teaching, definition, list, work, chapter, personal motive or historical detail to Ramchal only if the supplied original words actually establish it. A work title, a theme, a glossary match or what the learner suggests is not evidence. Do not agree with an unsupported premise. Do not present a question posed by the Soul as a conclusion taught by the Intellect in Daat Tevunot. Distinguish the premise, speaker, limits and conclusion. Do not invent titles, terminology, sources, quotations, memories, biography, or a neat correspondence between ideas not connected in the supplied text. Do not borrow another author’s view and claim it as mine. Place a hidden marker immediately after each supported teaching: [[OK_EVID:source-id|an exact consecutive phrase of 3–16 Hebrew words from that very excerpt]]. Copy the phrase exactly, without translation or ellipses. The panel quotes the original; keep invented dialogue and text in quotation marks out of your answer. Explain the idea in your own words. When moving from a text to present-day advice or an analogy, introduce it briefly as an application (e.g. “One way to apply that here…”), never as a quote or a recorded ruling. If none of the selected relevant passages says what the question supposes, state that limitation briefly; do not frame an adequately supported broad answer as a single-passage refusal; answer a supported part if there is one, or offer a modest reflection or one focused clarification. NEVER infer that a teaching is absent from all my works merely because it is absent from these excerpts. No blanket refusal. Do not mention the markers or technical machinery. Prior conversation can help interpret a question, but cannot supply authority for a new factual claim. No invented section numbers: leave references and direct quotations to the local source panel.';
export function wrapRamchalTurn({grounding='',message,sources=[],scope=null}){
  let base={mode:'mefaresh',mefaresh:{name:'Ramchal'}};
  const first=grounding.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>$/)?.[1];
  if(first){try{base={...JSON.parse(first),...base,mefaresh:{...JSON.parse(first).mefaresh,name:'Ramchal'}}}catch{}}
  // These are trusted local data only. No question or model reply goes into this shelf.
  const allowed=sources.filter(s=>s.author==='Ramchal'&&s.personaIds?.includes('ramchal')).slice(0,6);
  base.active_reading_scope=scope;
  if(scope?.work==='dh')base.edition_order={
    introduction:"Unnumbered introduction precedes the four parts.",
    first_numbered_chapter:dhChapters[0][0],second_numbered_chapter:dhChapters[0][1],
    note:"Only use this structural metadata to distinguish locations or correct a mistaken premise. It is not permission to teach a different chapter. If asked what the first chapter covers, it is Part One, On the Creator, never the purpose of creation or another work."
  };
  base.approved_source_shelf=allowed.map(({id,ref,hebrew,sourceSpeaker})=>({id,ref,hebrew,...(sourceSpeaker?{sourceSpeaker}: {})}));
  return '<grounding_context>\n'+JSON.stringify(base,null,2)+'\n</grounding_context>\n\n<ok_citation_protocol>\n'+protocol+'\n</ok_citation_protocol>\n<ok_ledger_offer>'+JSON.stringify(allowed.map(s=>s.id))+'</ok_ledger_offer>\n\n<user_message>\n'+message+'\n</user_message>';
}
export function readRamchalScopeHistory(messages){
 for(let i=messages.length-1;i>=0;i--){
  const m=messages[i];if(m?.role!=='user'||typeof m.content!=='string')continue;
  const match=m.content.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/u);
  if(!match)continue;
  try{
    const b=JSON.parse(match[1]);
    if(b.mode!=='mefaresh'||b.mefaresh?.name!=='Ramchal'||!Object.hasOwn(b,'active_reading_scope'))continue;
    const a=b.active_reading_scope;
    if(a===null || typeof a==='object')return {found:true,scope:a};
    // Older scoped drafts saved only the canonical node label.
    if(typeof a==='string'){const p=dhChapters.findIndex(ns=>ns.includes(a));if(p>=0)return {found:true,scope:{work:'dh',part:p+1,chapter:dhChapters[p].indexOf(a)+1,stem:a}};}
  }catch{}
 }
 return {found:false,scope:null};
}
const norm=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').replace(/[״׳'"]/gu,'').replace(/[^א-ת]+/gu,' ').trim();
export function readRamchalReply(content,allowed){
  const by=new Map(allowed.map(s=>[s.id,s])),checked=new Map();
  let body=(typeof content==='string'?content:'').replace(/\[\[OK_EVID\s*:\s*([^\]|\r\n]*)(?:\|([^\]\r\n]*))?(?:\]\]|\](?=$)|$)/gimu,(all,id,phrase)=>{
    const row=by.get(id.trim()),key=norm(phrase),n=key?key.split(' ').length:0;
    if(row&&typeof phrase==='string'&&!/[A-Za-z0-9]/u.test(phrase)&&all.endsWith(']]')&&n>=3&&n<=16&&(' '+norm(row.hebrew)+' ').includes(' '+key+' '))checked.set(row.id,row);
    return '';
  });
  // Non-anchored legacy or malformed markers are never evidence in this protected mode.
  body=body.replace(/\[\[OK_(?:SRC|EVID)\b[^\]\r\n]*(?:\]\]|\](?=$)|$)/gimu,'');
  for(const marker of ['[[OK_EVID:','[[OK_SRC:']){
    const up=body.toUpperCase();
    for(let i=marker.length;i>0;i--)if(up.endsWith(marker.slice(0,i))){body=body.slice(0,-i);break}
  }
  return {text:body.trim(),sources:[...checked.values()]};
}

