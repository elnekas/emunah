(() => {
  let activeCharacter = null;
  let activeParshaId = 1;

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
      <iframe class="ok-dialogue-iframe" title="Olam Katan Dialogue"></iframe>
    </div>
  `;
  document.body.appendChild(overlay);

  const iframe = overlay.querySelector('.ok-dialogue-iframe');
  const closeBtn = overlay.querySelector('.ok-dialogue-close');

  function closeDialogue() {
    overlay.classList.add('hidden');
    iframe.src = 'about:blank';
  }

  function openDialogue(params) {
    const url = new URL('/olam-katan-dialogue', window.location.origin);
    url.searchParams.set('embedded', '1');
    url.searchParams.set('lang', currentLang());
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });
    iframe.src = url.toString();
    overlay.classList.remove('hidden');
  }

  closeBtn.addEventListener('click', closeDialogue);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDialogue();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
      closeDialogue();
    }
  });
  window.addEventListener('message', (e) => {
    if (e.origin === window.location.origin && e.data?.type === 'ok-dialogue-close') {
      closeDialogue();
    }
  });

  // 1. Character Deep-Zoom Invitation UI
  function ensureCharacterControls() {
    const archBody = document.querySelector('#inspector-archetype-view .inspector-body');
    if (archBody && !document.getElementById('ok-char-chat-card')) {
      const card = document.createElement('section');
      card.id = 'ok-char-chat-card';
      card.className = 'ok-chat-cta-card hidden';
      card.innerHTML = `
        <div class="ok-chat-cta-label" id="ok-char-chat-kicker"></div>
        <p class="ok-chat-cta-text" id="ok-char-chat-text"></p>
        <button type="button" id="ok-char-chat-btn" class="ok-chat-cta-btn"></button>
      `;
      archBody.insertBefore(card, archBody.firstChild);
      card.querySelector('#ok-char-chat-btn').addEventListener('click', () => {
        if (!activeCharacter) return;
        openDialogue({
          mode: 'character',
          archetype: activeCharacter.archetypeId,
          char: activeCharacter.charName || '',
          parsha: activeCharacter.parshaId || activeParshaId,
        });
      });
    }

    const charDockTop = document.querySelector('#character-timeline-dock .timeline-top');
    if (charDockTop && !document.getElementById('ok-dock-char-chat-btn')) {
      const btn = document.createElement('button');
      btn.id = 'ok-dock-char-chat-btn';
      btn.type = 'button';
      btn.className = 'gold-btn';
      btn.addEventListener('click', () => {
        if (!activeCharacter) return;
        openDialogue({
          mode: 'character',
          archetype: activeCharacter.archetypeId,
          char: activeCharacter.charName || '',
          parsha: activeCharacter.parshaId || activeParshaId,
        });
      });
      charDockTop.insertBefore(btn, charDockTop.lastElementChild);
    }
  }

  function refreshCharacterControls() {
    ensureCharacterControls();
    const card = document.getElementById('ok-char-chat-card');
    const dockBtn = document.getElementById('ok-dock-char-chat-btn');
    if (!activeCharacter) return;

    const L = labels();
    const labelName = activeCharacter.charName || activeCharacter.displayName || 'Character';
    if (card) {
      card.classList.remove('hidden');
      card.querySelector('#ok-char-chat-kicker').textContent = L.charKicker;
      card.querySelector('#ok-char-chat-text').textContent = L.charText(labelName);
      card.querySelector('#ok-char-chat-btn').textContent = L.charBtn(labelName);
    }
    if (dockBtn) {
      dockBtn.textContent = L.charBtn(labelName);
    }
  }

  window.addEventListener('ok:character-entered', (e) => {
    activeCharacter = e.detail || null;
    if (activeCharacter?.parshaId) activeParshaId = activeCharacter.parshaId;
    refreshCharacterControls();
  });

  // 2. Golden Core Beit Midrash entry (3D click + floating center pill + Olam inspector button)
  const corePill = document.createElement('button');
  corePill.id = 'ok-core-beit-midrash-pill';
  corePill.type = 'button';
  corePill.className = 'ok-core-beit-midrash-pill hidden';
  corePill.addEventListener('click', () => {
    openDialogue({ mode: 'beit-midrash', parsha: activeParshaId });
  });
  document.body.appendChild(corePill);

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
    const olamBtn = document.querySelector('.zoom-level-btn[data-zoom-level="olam"]');
    const inside = document.documentElement.dataset.okScreen === 'inside';
    const isOlam = inside && Boolean(olamBtn && olamBtn.classList.contains('active'));
    corePill.textContent = labels().corePill;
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

  const observer = new MutationObserver(() => {
    syncOlamVisibility();
    if (activeCharacter) refreshCharacterControls();
  });

  const watchTargets = [
    document.documentElement,
    document.getElementById('zoom-panel'),
    document.getElementById('inspector-olam-view'),
    document.getElementById('inspector-archetype-view'),
    document.getElementById('character-timeline-dock'),
  ].filter(Boolean);

  watchTargets.forEach((el) => {
    observer.observe(el, { attributes: true, subtree: true, attributeFilter: ['class', 'data-ok-screen', 'lang'] });
  });

  syncOlamVisibility();
})();
