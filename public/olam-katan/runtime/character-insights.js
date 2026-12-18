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
    const frame = document.createElement('iframe');
    frame.className = 'ok-inline-chat-iframe';
    frame.title = `Character chat: ${name || id}`;
    panel.append(frame);
    host.prepend(panel);
  }
  const frame = panel.firstElementChild;
  const params = new URLSearchParams({embedded:'1', inline:'1', mode:'character', lang:document.documentElement.lang, char:kind === 'actor' ? id : name});
  if (kind === 'group') params.set('archetype', id);
  if (kind === 'actor' && name) params.set('actorName', name);
  if (portion) params.set('parsha', portion);
  const src = '/olam-katan-dialogue?' + params;
  if (frame.getAttribute('src') !== src) {
    frame.title = `Character chat: ${name || id}`;
    frame.src = src;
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
let lang = document.documentElement.lang;
new MutationObserver(() => {
  if (lang === document.documentElement.lang) return;
  lang = document.documentElement.lang;
  const frame = document.getElementById('focused-character-chat');
  if (frame?.getAttribute('src')) {
    const url = new URL(frame.src);
    url.searchParams.set('lang', lang);
    frame.src = url.href;
  }
  if (!scheduled && focus && !focus.reader) schedule(focus);
}).observe(document.documentElement, {attributeFilter:['lang']});
