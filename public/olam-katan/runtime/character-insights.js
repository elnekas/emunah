let portion = '';
let focus;

export function showCharacter(key, name = '', reader = null) {
  const host = reader || document.getElementById('inspector-panel');
  if (!host) return;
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
  if (reader) return;
  requestAnimationFrame(() => {
    if (!panel.isConnected) return;
    host.classList.remove('collapsed');
    if (document.body.classList.contains('world-phone-ready') && !document.body.classList.contains('phone-insights-open') && matchMedia('(max-width:900px), (max-width:980px) and (max-height:520px)').matches) document.getElementById('btn-toggle-panel')?.click();
    host.scrollTop = 0;
  });
}
new MutationObserver(() => {
  if (focus && !focus.reader) showCharacter(focus.key, focus.name);
}).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
