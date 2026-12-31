// Public .76 SDK has no required "stream ended" flag. Match persisted text
// to the currently displayed turn instead of guessing based on elapsed time.
export function voiceEligible(m) {
  return !!(m?.role === 'assistant' && !m.hidden && typeof m.content === 'string'
    && m.content.trim() && !m.tool_calls?.length &&
    (!m.reasoning?.start_date || m.reasoning.end_date));
}
export function sameVoiceMessage(a,b){
  return !!(a && b && a.role===b.role && typeof a.content==='string' &&
    a.content===b.content && (!(a.id||b.id) || a.id===b.id));
}
export function storedVoiceReply(visible,stored){
  if(!Array.isArray(visible)||!Array.isArray(stored))return null;
  const a=visible.at(-1), b=stored.at(-1);
  if(!voiceEligible(a)||!voiceEligible(b)||!sameVoiceMessage(a,b))return null;
  const ua=visible.filter(m=>m.role==='user').at(-1), ub=stored.filter(m=>m.role==='user').at(-1);
  return sameVoiceMessage(ua,ub)?b:null;
}
