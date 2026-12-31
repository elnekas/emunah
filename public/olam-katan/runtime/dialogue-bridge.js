(() => {
  let activeParshaId = 1;
  let resumeMefaresh = new URLSearchParams(location.search).get('mefaresh');

  function currentLang() {
    const lang = document.documentElement.lang;
    return ['en', 'es', 'he'].includes(lang) ? lang : 'en';
  }

  function labels() {
    const lang = currentLang();
    if (lang === 'es') {
      return {
        charKicker: 'Diálogo en Olam Katán',
        charText: (name) => `Conversa con ${name} desde su perfil en el registro y su perspectiva interior.`,
        charBtn: (name) => `✦ Hablar con ${name}`,
        corePill: '✦ Beit Midrash · Mefarshim',
        olamKicker: 'Núcleo Dorado · Beit Midrash',
        olamText: 'Entra al Núcleo Dorado para conversar con los mefarshim citados en el registro.',
        olamBtn: '✦ Entrar al Beit Midrash',
      };
    }
    if (lang === 'he') {
      return {
        charKicker: 'שיחה בעולם קטן',
        charText: (name) => `שוחח עם ${name} מתוך הפרופיל במאגר ומנקודת מבט הנפש הייחודית.`,
        charBtn: (name) => `✦ שוחח עם ${name}`,
        corePill: '✦ בית המדרש · מפרשים',
        olamKicker: 'הליבה הזהובה · בית המדרש',
        olamText: 'היכנס לליבה הזהובה כדי לשוחח עם המפרשים המצוטטים במאגר.',
        olamBtn: '✦ כניסה לבית המדרש',
      };
    }
    return {
      charKicker: 'Olam Katan · Character Dialogue',
      charText: (name) => `Speak directly with ${name} from their ledger profile and unique nefesh perspective.`,
      charBtn: (name) => `✦ Speak with ${name}`,
      corePill: '✦ Beit Midrash · Mefarshim',
      olamKicker: 'Golden Core · Beit Midrash',
      olamText: 'Enter the Golden Core to converse with the mefarshim cited across the ledger.',
      olamBtn: '✦ Enter Beit Midrash',
    };
  }

  // Create modal overlay once
  const overlay = document.createElement('div');
  overlay.id = 'ok-dialogue-overlay';
  overlay.className = 'ok-dialogue-overlay hidden';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.innerHTML = `
    <div class="ok-dialogue-frame-wrap">
      <button type="button" class="ok-dialogue-close" aria-label="Close dialogue">✕</button>
      <ok-dialogue class="ok-dialogue-surface" data-no-localize></ok-dialogue>
    </div>
  `;
  document.body.appendChild(overlay);

  const chat = overlay.querySelector('ok-dialogue');
  const closeBtn = overlay.querySelector('.ok-dialogue-close');
  let launcher;
  let inertBefore=[];
  const isOpen=()=>!overlay.classList.contains('hidden');
  function captureBackground(){
    inertBefore=[...document.body.children].filter(x=>x!==overlay&&!['SCRIPT','STYLE','LINK'].includes(x.tagName)).map(x=>[x,x.inert]);
    inertBefore.forEach(([x])=>{x.inert=true;});
  }
  function updateViewport(){
    const v=window.visualViewport;
    if(v){
      overlay.style.setProperty('--dialogue-height',v.height+'px');
      overlay.style.setProperty('--dialogue-top',v.offsetTop+'px');
    }
  }
  function closeDialogue() {
    if(!isOpen())return;
    overlay.classList.add('hidden');
    delete chat.dataset.query;
    delete overlay.dataset.dialogueMode;
    delete chat.dataset.dialogueMode;
    inertBefore.forEach(([x,prior])=>{x.inert=prior;});
    inertBefore=[];
    if(launcher?.isConnected)launcher.focus({ preventScroll: true });
    launcher=null;
  }

  function openDialogue(params,origin) {
    // The illustrated Reader can replace world markup while loading.
    if(!overlay.isConnected)document.body.append(overlay);
    if(!isOpen()){launcher=origin||document.activeElement;captureBackground();}
    const query = new URLSearchParams({ lang: currentLang() });
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    chat.dataset.query = query.toString();
    overlay.dataset.dialogueMode = params.mode==='character'?'character':'beit-midrash';
    chat.dataset.dialogueMode = overlay.dataset.dialogueMode;
    overlay.setAttribute('aria-label', params.mode==='character'?labels().charKicker:labels().olamKicker);
    closeBtn.setAttribute('aria-label',({en:'Close conversation',es:'Cerrar conversación',he:'סגירת השיחה'})[currentLang()]);
    updateViewport();
    overlay.classList.remove('hidden');
    closeBtn.focus({ preventScroll: true });
  }

  closeBtn.addEventListener('click', closeDialogue);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDialogue();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeDialogue();
    }
  },true);
  overlay.addEventListener('keydown', e=>{
    // Keep world shortcuts and arrow-navigation from stealing modal input.
    e.stopPropagation();
  });
  window.visualViewport?.addEventListener('resize',()=>{if(isOpen())updateViewport();});
  window.visualViewport?.addEventListener('scroll',()=>{if(isOpen())updateViewport();});
  chat.addEventListener('ok-dialogue-close', closeDialogue);
  window.addEventListener('ok:open-character-dialogue', ({detail}) => {
    if (!detail?.params || !detail.launcher?.isConnected) return;
    openDialogue({...detail.params,mode:'character',direct:'1'},detail.launcher);
  });

  window.addEventListener('ok:character-entered', ({detail}) => {
    if (detail?.parshaId) activeParshaId = detail.parshaId;
  });

  // Golden Core Beit Midrash entry
  const corePill = document.createElement('button');
  corePill.id = 'ok-core-beit-midrash-pill';
  corePill.type = 'button';
  corePill.className = 'hidden';
  corePill.addEventListener('click', () => {
    openDialogue({ mode: 'beit-midrash', parsha: activeParshaId },corePill);
  });
  document.getElementById('cosmos-bar')?.append(corePill);

  function ensureOlamInspectorCard() {
    const olamView = document.getElementById('inspector-olam-view');
    const olamBody = document.getElementById('olam-ins-body');
    if (!olamView || !olamBody) return;
    if (!document.getElementById('ok-olam-beit-midrash-card')) {
      const card = document.createElement('section');
      card.id = 'ok-olam-beit-midrash-card';
      card.className = 'ok-chat-cta-card';
      card.innerHTML = `
        <div class="ok-chat-cta-label" id="ok-olam-bm-kicker"></div>
        <p class="ok-chat-cta-text" id="ok-olam-bm-text"></p>
        <button type="button" id="ok-olam-bm-btn" class="ok-chat-cta-btn"></button>
      `;
      olamView.insertBefore(card, olamBody);
      card.querySelector('#ok-olam-bm-btn').addEventListener('click', () => {
        openDialogue({ mode: 'beit-midrash', parsha: activeParshaId });
      });
    }
    const L = labels();
    const kicker = document.getElementById('ok-olam-bm-kicker');
    const text = document.getElementById('ok-olam-bm-text');
    const btn = document.getElementById('ok-olam-bm-btn');
    if (kicker) kicker.textContent = L.olamKicker;
    if (text) text.textContent = L.olamText;
    if (btn) btn.textContent = L.olamBtn;
  }

  function syncOlamVisibility() {
    const inside = document.documentElement.dataset.okScreen === 'inside';
    if (inside && resumeMefaresh) {
      const url = new URL(location.href);
      if (!overlay.isConnected) document.body.append(overlay);
      openDialogue({ mode: 'beit-midrash', mefaresh: resumeMefaresh, parsha: url.searchParams.get('parsha') });
      resumeMefaresh = null;
      url.searchParams.delete('mefaresh');
      url.searchParams.delete('parsha');
      history.replaceState(history.state, '', url);
    }
    const isOlam = inside && document.body.dataset.scene === 'olam';
    corePill.textContent = currentLang() === 'he' ? 'בית המדרש' : 'Beit Midrash';
    corePill.title = labels().corePill;
    corePill.classList.toggle('hidden', !isOlam);
    if (isOlam) {
      ensureOlamInspectorCard();
      const titleEl = document.getElementById('olam-ins-title');
      const m = titleEl?.textContent?.match(/^(\d+)\./);
      if (m) activeParshaId = Number(m[1]);
    }
  }

  window.addEventListener('ok:open-beit-midrash', (e) => {
    const pid = e.detail?.parshaId || activeParshaId;
    if (pid) activeParshaId = pid;
    openDialogue({ mode: 'beit-midrash', parsha: activeParshaId });
  });

  const observer = new MutationObserver(syncOlamVisibility);
  observer.observe(document.documentElement, {attributeFilter:['data-ok-screen','lang']});
  observer.observe(document.body, {attributeFilter:['data-scene']});
  const title = document.getElementById('olam-ins-title');
  if (title) observer.observe(title, {childList:true, characterData:true, subtree:true});
  syncOlamVisibility();
})();
