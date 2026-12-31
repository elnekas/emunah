// Shared, deliberately conservative visible-prose contract. The server copy
// lives under base44/shared and is kept byte-identical by a Node regression.
export function naturalVoiceProse(value) {
  if(typeof value!=='string')return null;
  let s=value.normalize('NFC');
  // Only complete known source markers may be removed. Malformed or other
  // internal notation, raw HTML, code blocks, and protocol never reach TTS.
  s=s.replace(/\[\[OK_(?:SRC|EVID)\s*:[^\]\r\n]*\]\]/giu,'');
  if(/\[\[|\]\]|\bOK_(?:SRC|EVID)\b|<[^>]*>|<\/?(?:grounding|ok_|user_message)|```/iu.test(s))return null;
  // Plain link labels are visible prose; link destinations and bare URLs are not speech.
  s=s.replace(/\[([^\]\r\n]+)\]\((?:https?:\/\/|\/)[^\s()]*\)/giu,'$1');
  s=s.replace(/https?:\/\/[^\s<>]+/giu,'');
  // Shared normalization of visually rendered text and its Markdown form.
  s=s.replace(/^\s{0,3}(?:#{1,6}\s+|>\s*|[-+*•]\s+|\d{1,3}[.)]\s+)/gmu,'');
  s=s.replace(/\*\*([^*\r\n]+)\*\*|__([^_\r\n]+)__/gu,(_m,a,b)=>a??b);
  s=s.replace(/(^|\s)\*([^*\r\n]+)\*(?=\s|[.,!?;:]|$)/gu,'$1$2');
  s=s.replace(/(^|\s)_([^_\r\n]+)_(?=\s|[.,!?;:]|$)/gu,'$1$2');
  s=s.replace(/&(?:amp|quot|apos|nbsp);/gu,m=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&nbsp;':' '})[m]);
  // Any unsupported Markdown/link syntax that could create a display mismatch
  // or disclose a destination fails closed; normal typing remains available.
  if(/[<>`]|\[|\]|\*\*|__|\bOK_/iu.test(s))return null;
  s=s.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu,'').replace(/\s+/gu,' ').trim();
  return s||null;
}
