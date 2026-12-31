let portion = '';
let focus;
const label = name => {
  const l=document.documentElement.lang;
  return name ? (l==='es'?'Hablar con '+name:l==='he'?'שיחה עם '+name:'Chat with '+name)
    : (l==='es'?'Conversar':l==='he'?'שיחה':'Chat');
};
function configure(button,query,name=''){
  button.dataset.query=query;
  button.textContent=label(name);
  button.setAttribute('aria-haspopup','dialog');
  button.dataset.noLocalize='';
}
function launch(button){
  if(!button?.dataset.query)return;
  const params=new URLSearchParams(button.dataset.query);
  params.delete('inline');
  params.set('direct','1');
  params.set('mode','character');
  params.set('lang',document.documentElement.lang);
  window.dispatchEvent(new CustomEvent('ok:open-character-dialogue',{detail:{params:Object.fromEntries(params),launcher:button}}));
}

// Character Insights are an invitation, not an automatically mounted chat.
// The shared full-screen dialogue host opens only after an explicit click.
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
    // Retain the old marker only for world/profile layout coordination.
    panel.className = 'ok-inline-chat-panel ok-character-chat-card';
    panel.dataset.noLocalize = '';
    const button = document.createElement('button');
    button.type='button';button.className='ok-chat-cta-btn ok-character-chat-btn';
    button.addEventListener('click',()=>launch(button));
    panel.append(button);
    if (reader) {
      const anchor = host.querySelector(':scope > ok-profile-recordings') || host.querySelector(':scope > header');
      if (anchor) anchor.after(panel); else host.append(panel);
    } else host.append(panel);
  }
  const button=panel.querySelector('button');
  if(!button)return;
  const params = new URLSearchParams({direct:'1', mode:'character', lang:document.documentElement.lang, char:kind === 'actor' ? id : reader?'':name});
  if (kind === 'group') params.set('archetype', id);
  if (kind === 'actor' && name) params.set('actorName', name);
  if (portion) params.set('parsha', portion);
  configure(button,params.toString(),name);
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

// The 3D runtime already assigns data-query to this focused host. It is now a
// button and does not instantiate or start a dialogue before the visitor taps.
const focused=document.getElementById('focused-character-chat');
function updateFocused(){
  if(!focused?.dataset.query)return;
  focused.textContent=label(document.getElementById('arch-ins-title')?.textContent||'');
  focused.setAttribute('aria-haspopup','dialog');
}
focused?.addEventListener('click',()=>launch(focused));
if(focused)new MutationObserver(updateFocused).observe(focused,{attributeFilter:['data-query']});
window.addEventListener('ok:character-entered',updateFocused);
let lang = document.documentElement.lang;
new MutationObserver(() => {
  if (lang === document.documentElement.lang) return;
  lang = document.documentElement.lang;
  updateFocused();
  if (!scheduled && focus && (!focus.reader || focus.reader.isConnected)) schedule(focus);
}).observe(document.documentElement, {attributeFilter:['lang']});
