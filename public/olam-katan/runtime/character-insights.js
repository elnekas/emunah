let portion = '';
let focus;

export function showCharacter(key, name = '', reader = null) {
  const host = reader || document.getElementById('inspector-panel');
  if (!host) return;
  if (!reader && !document.getElementById('inspector-archetype-view')?.classList.contains('hidden')) {
    focus = null;
    return;
  }
  const [kind, id] = key.split(':');
  let panel = host.querySelector(':scope > .ok-inline-chat-panel');
  if (kind === 'parsha') portion = id;
  if (!id || !['actor', 'group'].includes(kind)) {
    panel?.remove();
    focus = null;
    return;
  }
  focus = {key, name, reader};
  if (!panel) {
    panel = document.createElement('section');
    panel.className = 'ok-inline-chat-panel';
    panel.dataset.noLocalize = '';
    const chat = document.createElement('ok-dialogue');
    chat.className = 'ok-inline-chat-surface';
    chat.setAttribute('role', 'region');
    panel.append(chat);
    host.prepend(panel);
  }
  const chat = panel.querySelector('ok-dialogue');
  const params = new URLSearchParams({inline:'1', mode:'character', lang:document.documentElement.lang, char:kind === 'actor' ? id : name});
  if (kind === 'group') params.set('archetype', id);
  if (kind === 'actor' && name) params.set('actorName', name);
  if (portion) params.set('parsha', portion);
  const query = params.toString();
  if (chat.dataset.query !== query) {
    chat.setAttribute('aria-label', `Character chat: ${name || id}`);
    chat.dataset.query = query;
  }
  if (!reader) host.scrollTop = 0;
}

let pending;
let scheduled = false;
function schedule(detail) {
  if (typeof detail?.key !== 'string') return;
  if (detail.key.startsWith('parsha:')) portion = detail.key.slice(7);
  pending = detail;
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const {key, name, reader} = pending;
    if (reader && !reader.isConnected) return;
    showCharacter(key, name, reader);
  });
}
window.addEventListener('ok:selection', event => schedule(event.detail));
document.addEventListener('ok-dialogue-close', ({target}) => {
  if (target.id === 'focused-character-chat') document.getElementById('btn-back-to-story')?.click();
  else target.closest('.ok-inline-chat-panel')?.remove();
});
let lang = document.documentElement.lang;
new MutationObserver(() => {
  if (lang === document.documentElement.lang) return;
  lang = document.documentElement.lang;
  const chat = document.getElementById('focused-character-chat');
  if (chat?.dataset.query) {
    const params = new URLSearchParams(chat.dataset.query);
    params.set('lang', lang);
    chat.dataset.query = params.toString();
  }
  if (!scheduled && focus && !focus.reader) schedule(focus);
}).observe(document.documentElement, {attributeFilter:['lang']});

// Optional progressive enhancement. A failed media index or browser media stack
// must never disable the ordinary chat or character selection.
import('./profile-recordings.js').then(m => m.attachProfileRecordings()).catch(() => {});
