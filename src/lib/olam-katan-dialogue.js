import { loadLedgerSources, ledgerForPersona } from './olam-katan-ledger-citations.js';

function attachCitationShelves(catalog, entries) {
  if(!entries.length) return catalog;
  const withShelf=(figure,mode)=>({...figure,citationShelf:ledgerForPersona(entries,{figure,mode})});
  const mefarshim=[...catalog.mefarshim];
  if(!mefarshim.some(m=>m.id==='ramchal')){
    const works=entries.filter(s=>s.personaIds.includes('ramchal')&&s.kind==='work'&&s.author==='Ramchal');
    if(works.length)mefarshim.push({
      id:'ramchal',name:'Ramchal',hebrew:'רמח״ל',era:'18th century',tradition:'Mussar & Modern Thought',
      lens:'The purpose of creation, acquiring good through choice, and the daily practice of character refinement.',
      portraitUrl:'/olam-katan/assets/props/sefer_torah.png',parshaIds:[],citations:[],citationCount:works.length,atlasExcerpts:[],
    });
  }
  return {...catalog,characters:catalog.characters.map(c=>withShelf(c,'character')),
    mefarshim:mefarshim.map(c=>withShelf(c,'mefaresh'))};
}

let catalogPromise = null;

export function loadDialogueCatalog() {
  if (!catalogPromise) {
    catalogPromise = Promise.all([
      fetch('/olam-katan/dialogue-catalog.json').then((res) => {
        if (!res.ok) throw new Error('Could not load Olam Katan ledger catalog.');
        return res.json();
      }),
      loadLedgerSources(),
    ]).then(([catalog,sources])=>attachCitationShelves(catalog,sources));
  }
  return catalogPromise;
}

// Names used by illustrated cast labels, not alternate personas.
const atlasCharacterNames = {'Yaakov → Yisrael':'yaakov','Esav (Tohu Fire)':'esav','Yosef (Yesod)':'yosef','Yehudah (Malchut)':'yehudah','Amalek (Safek)':'amalek','Bilam (Ayin Ra’ah)':'bilam','Yehoshua (Moon / Hod)':'yehoshua'};
export function canonicalAtlasCharacter(value) {
  return Object.hasOwn(atlasCharacterNames,value) ? atlasCharacterNames[value] : value;
}
export function resolveCharacter(catalog, { archetypeId, characterId, actorName, inline, strictEntry = false }) {
  if (!catalog) return null;
  if (characterId) {
    const exact = catalog.characters.find(
      (c) => c.id === characterId || c.name.toLowerCase() === String(characterId).toLowerCase()
    ) || (actorName && catalog.characters.find(c => c.name.toLowerCase() === actorName.toLowerCase()));
    if (exact && (!strictEntry || !archetypeId || exact.archetypeId === archetypeId)) {
      const arch = catalog.archetypes.find((a) => a.id === exact.archetypeId);
      return {
        ...exact,
        members: arch?.members || [],
        isIndividual: true,
      };
    }
  }
  if (archetypeId) {
    const arch = catalog.archetypes.find((a) => a.id === archetypeId);
    if (arch) {
      // A direct atlas link with unknown named actor or an object must not
      // silently become a different person or an invented group dialogue.
      const groupLabel=x=>String(x||'').toLowerCase().replace(/[&/]/g,' ').replace(/\s+/g,' ').trim();
      if (strictEntry && (!arch.members.length || (characterId && ![arch.name,arch.id].some(x=>groupLabel(x)===groupLabel(characterId))))) return null;
      if (arch.members.length === 1) {
        const single = catalog.characters.find((c) => c.id === arch.members[0].id);
        if (single) return { ...single, members: arch.members, isIndividual: true };
      }
      return { ...arch, archetypeId: arch.id, isIndividual: false };
    }
  }
  const fallback = !inline && !strictEntry && catalog.characters[0];
  return fallback ? { ...fallback, members: [], isIndividual: true } : null;
}

export function resolveMefaresh(catalog, mefareshId) {
  if (!catalog || !mefareshId) return null;
  return catalog.mefarshim.find((m) => m.id === mefareshId) || null;
}

export function buildGroundingPayload({ mode, figure, parsha, lang, question = '' }) {
  const languageName = lang === 'he' ? 'Hebrew (עברית)' : lang === 'es' ? 'Spanish (Español)' : 'English';

  if (mode === 'mefaresh') {
    const words = text => new Set(text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[\p{L}\p{N}]{3,}/gu) || []);
    const terms = [...words(question)];
    const rank = rows => (rows || []).map(row => {
      const tokens = words(Object.values(row).join(' '));
      const active = parsha && (row.parshaId === parsha.id || row.parshiyot?.includes(parsha.id));
      return { row, score: terms.filter(term => tokens.has(term)).length + (active ? 0.5 : 0) };
    }).sort((a,b) => b.score - a.score).map(item => item.row);
    const citations = rank(figure.citations);
    const parshaCitations = parsha ? citations.filter(c => c.parshaId === parsha.id).slice(0,8) : [];
    const generalCitations = citations.filter(c => !parsha || c.parshaId !== parsha.id).slice(0,6);
    const relevantExcerpts = rank(figure.atlasExcerpts).slice(0,4);

    const payload = {
      mode: 'mefaresh',
      preferred_language: languageName,
      mefaresh: {
        name: figure.name,
        hebrew: figure.hebrew,
        era: figure.era,
        tradition: figure.tradition,
        exegetical_lens: figure.lens,
        total_ledger_citations: figure.citationCount,
      },
      active_parsha: parsha
        ? { id: parsha.id, name: parsha.name, hebrew: parsha.hebrew, ref: parsha.ref, theme: parsha.theme }
        : null,
      citations_in_active_parsha: parshaCitations,
      other_ledger_citations: parshaCitations.length > 0 ? generalCitations.slice(0, 3) : generalCitations,
      source_excerpts: relevantExcerpts,
    };
    return `<grounding_context>\n${JSON.stringify(payload, null, 2)}\n</grounding_context>`;
  }

  const payload = {
    mode: 'character',
    preferred_language: languageName,
    character: {
      name: figure.name,
      hebrew: figure.hebrew || '',
      archetype_group: figure.archetypeName || figure.name,
      pshat_anchor: figure.anchor,
      soul_tier: figure.tier,
      koach_hanefesh_part_of_me: figure.partOfMe,
      story_arc_trajectory: figure.trajectory,
      personal_life_challenges: figure.challenges,
      shadow_katnut: figure.shadow,
      rectified_gadlut: figure.rectified,
      grounding_practice: figure.groundingPractice,
      ledger_sources: figure.sources,
    },
    active_parsha: parsha
      ? { id: parsha.id, name: parsha.name, hebrew: parsha.hebrew, ref: parsha.ref, theme: parsha.theme }
      : null,
  };
  return `<grounding_context>\n${JSON.stringify(payload, null, 2)}\n</grounding_context>`;
}

export function wrapFirstUserMessage(groundingText, userText) {
  return `${groundingText}\n\n<user_message>\n${userText}\n</user_message>`;
}

export function extractDisplayMessage(content) {
  if (typeof content !== 'string') return '';
  const match = content.match(/<user_message>\s*([\s\S]*?)\s*<\/user_message>/);
  if (match) return match[1].trim();
  return content.replace(/<grounding_context>[\s\S]*?<\/grounding_context>\s*/g, '').trim();
}

export function getStarterPrompts(mode, figure, parsha, lang) {
  if (mode === 'mefaresh') {
    const pName = parsha ? parsha.name : (lang === 'es' ? 'la Torá' : lang === 'he' ? 'הפרשה' : 'this portion');
    if (lang === 'es') {
      return [
        `¿Cuál es el punto interior esencial que ves en Parashat ${pName}?`,
        `¿Cómo ilumina tu perspectiva un dilema personal que estoy enfrentando hoy?`,
        `¿Qué detalle del texto en ${pName} suele pasarse por alto?`,
      ];
    }
    if (lang === 'he') {
      return [
        `מהי הנקודה הפנימית המרכזית שאתה מזהה בפרשת ${pName}?`,
        `כיצד המבט שלך על הפרשה יכול להאיר התלבטות אישית שאני חווה עכשיו?`,
        `איזה דיוק בלשון הכתוב ב${pName} חשוב לשים לב אליו?`,
      ];
    }
    return [
      `What is the essential inner insight you see in Parshat ${pName}?`,
      `How does your lens on ${pName} speak to a personal crossroads I am facing?`,
      `Which subtle detail in the text of ${pName} do people often overlook?`,
    ];
  }

  const name = figure?.name || 'Character';
  if (lang === 'es') {
    return [
      `Cuéntame desde adentro el momento más decisivo de tu historia.`,
      `Estoy enfrentando una situación personal difícil: ¿cómo la verías desde tu propia perspectiva?`,
      `¿Cómo cambió tu forma de ver el mundo a lo largo de tu recorrido?`,
    ];
  }
  if (lang === 'he') {
    return [
      `ספר לי מבפנים על הרגע המכריע ביותר בסיפור שלך.`,
      `אני מתמודד עם מצב אישי לא פשוט — איך היית רואה אותו מנקודת המבט שלך?`,
      `כיצד השתנתה הראייה שלך את החיים לאורך המסע שלך?`,
    ];
  }
  return [
    `Take me inside the turning point of your story — what did it feel like from within?`,
    `I'm navigating a personal dilemma right now — how would you look at it through your eyes?`,
    `How would your outlook as ${name} challenge the way I usually react under pressure?`,
  ];
}

export const DIALOGUE_COPY = {
  en: {
    returnWorld: 'Return to Olam Katan',
    startChat: 'Start Conversation',
    notNow: 'Not now',
    ephemeralNote: 'No sign-in needed. Site admins can review chats.',
    characterBadge: 'Olam Katan · Character Dialogue',
    mefareshBadge: 'Golden Core · Beit Midrash',
    chooseVoice: 'Speak directly with:',
    ledgerGrounding: 'Ledger Profile & Cited Sources',
    beitMidrashTitle: 'The Golden Core · Beit Midrash',
    beitMidrashSub: 'Converse with the mefarshim cited in the Olam Katan ledger, each speaking from their documented lens.',
    parshaFilter: 'Portion context',
    allParshiyot: 'All 54 Parshiyot',
    searchPlaceholder: 'Search mefarshim…',
    citedInParsha: 'Cited in',
    allMefarshim: 'All Ledger Mefarshim',
    citations: 'citations',
    citation: 'citation',
    askPlaceholder: 'Ask about their story, the portion, or share a personal situation…',
    thinking: 'Reflecting from the sources…',
    endChat: 'End Conversation',
    backHall: 'Back to Beit Midrash',
    chatUnavailable: 'Chat is unavailable right now. Please try again.',
    noMatch: 'No mefarshim match this filter.',
  },
  es: {
    returnWorld: 'Volver a Olam Katán',
    startChat: 'Iniciar conversación',
    notNow: 'Ahora no',
    ephemeralNote: 'No necesitas iniciar sesión. Los administradores del sitio pueden revisar las conversaciones.',
    characterBadge: 'Olam Katán · Diálogo con personaje',
    mefareshBadge: 'Núcleo Dorado · Beit Midrash',
    chooseVoice: 'Hablar directamente con:',
    ledgerGrounding: 'Perfil del registro y fuentes citadas',
    beitMidrashTitle: 'El Núcleo Dorado · Beit Midrash',
    beitMidrashSub: 'Conversa con los mefarshim citados en el registro de Olam Katán, cada uno desde su mirada documentada.',
    parshaFilter: 'Contexto de parashá',
    allParshiyot: 'Las 54 Parashiot',
    searchPlaceholder: 'Buscar mefarshim…',
    citedInParsha: 'Citados en',
    allMefarshim: 'Todos los mefarshim del registro',
    citations: 'citas',
    citation: 'cita',
    askPlaceholder: 'Pregunta sobre su historia, la parashá o comparte una situación personal…',
    thinking: 'Reflexionando desde las fuentes…',
    endChat: 'Finalizar conversación',
    backHall: 'Volver al Beit Midrash',
    chatUnavailable: 'El chat no está disponible en este momento. Inténtalo de nuevo.',
    noMatch: 'Ningún mefaresh coincide con este filtro.',
  },
  he: {
    returnWorld: 'חזרה לעולם קטן',
    startChat: 'התחל שיחה',
    notNow: 'לא עכשיו',
    ephemeralNote: 'אין צורך להתחבר. מנהלי האתר יכולים לעיין בשיחות.',
    characterBadge: 'עולם קטן · שיחה עם דמות',
    mefareshBadge: 'הליבה הזהובה · בית מדרש',
    chooseVoice: 'שוחח ישירות עם:',
    ledgerGrounding: 'פרופיל ומקורות מהמאגר',
    beitMidrashTitle: 'הליבה הזהובה · בית המדרש',
    beitMidrashSub: 'שוחח עם המפרשים המצוטטים במאגר עולם קטן, כל אחד מנקודת מבטו המבוססת במקורות.',
    parshaFilter: 'הקשר פרשה',
    allParshiyot: 'כל 54 הפרשות',
    searchPlaceholder: 'חיפוש מפרשים…',
    citedInParsha: 'מצוטטים בפרשת',
    allMefarshim: 'כל מפרשי המאגר',
    citations: 'ציטוטים',
    citation: 'ציטוט',
    askPlaceholder: 'שאל על הסיפור, על הפרשה, או שתף התלבטות אישית…',
    thinking: 'מעיין במקורות…',
    endChat: 'סיום שיחה',
    backHall: 'חזרה לבית המדרש',
    chatUnavailable: 'השיחה אינה זמינה כרגע. נסו שוב בעוד רגע.',
    noMatch: 'לא נמצאו מפרשים התואמים לסינון.',
  },
};