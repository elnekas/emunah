import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { BookOpen, Send, UserRound } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import styles from './sefaria-pilot.css?inline';

const GROUPS = [
  { role: 'character', ids: ['avraham', 'yosef', 'moshe'] },
  { role: 'mefaresh', ids: ['rambam', 'ramchal', 'rashi'] },
];
const COPY = {
  en: {
    entry: 'Try the Sefaria pilot', title: 'In conversation', badge: 'Olam Katan · Private pilot',
    character: 'Torah characters', mefaresh: 'Beit Midrash', context: 'Parsha', all: 'All relevant sources',
    language: 'Language', close: 'Back to regular chat', note: 'Switch voices freely. Each voice keeps its own conversation for this parsha and language while this panel is open.',
    authNote: 'This pilot is for site admins. Regular chat is unchanged.',
    ask: 'Ask a question', send: 'Send question', pending: 'Opening the sources…',
    text: 'What the text says', readings: 'Text and commentary', commentary: 'What the commentator teaches', reflect: 'Olam Katan reflection',
    sources: 'Open sources', exact: 'Source text in Hebrew', edition: 'Edition', license: 'License', original: 'Edition source', credit: 'Hebrew text via Sefaria; formatting adapted.',
    auto: 'Automatic', scene: 'Current scene', characterReflection: 'Character reflection, not a quotation',
    voiceNote: 'In character · First-person interpretation, not a quotation', lineSources: 'Show sources for this line',
    kinds: { torah: 'Torah text', commentary: 'Commentary', work: 'Source work', by: (name) => 'Work by ' + name, anchor: 'On' },
    empty: 'Ask a question about the story, a passage, or a situation you’re facing.',
    noEvidence: 'Not enough evidence to attribute this answer.',
    restricted: 'Sign in with a site admin account to use this pilot.',
    error: 'I couldn’t get a sourced reply just now. Your question is still here; try again.',
    names: { avraham: 'Avraham', yosef: 'Yosef', moshe: 'Moshe', rambam: 'Rambam', ramchal: 'Ramchal', rashi: 'Rashi' },
  },
  es: {
    entry: 'Probar el piloto de Sefaria', title: 'En conversación', badge: 'Olam Katán · Piloto privado',
    character: 'Personajes de la Torá', mefaresh: 'Beit Midrash', context: 'Parashá', all: 'Todas las fuentes pertinentes',
    language: 'Idioma', close: 'Volver al chat habitual', note: 'Cambia de voz cuando quieras. Cada voz conserva su propia conversación para esta parashá y este idioma mientras el panel esté abierto.',
    authNote: 'Este piloto es para administradores. El chat habitual no cambia.',
    ask: 'Haz una pregunta', send: 'Enviar pregunta', pending: 'Abriendo las fuentes…',
    text: 'Lo que dice el texto', readings: 'Texto y comentario', commentary: 'Lo que enseña el comentarista', reflect: 'Reflexión de Olam Katán',
    sources: 'Ver fuentes', exact: 'Texto de la fuente en hebreo', edition: 'Edición', license: 'Licencia', original: 'Origen de la edición', credit: 'Texto hebreo vía Sefaria; se adaptó el formato.',
    auto: 'Automático', scene: 'Escena actual', characterReflection: 'Reflexión del personaje, no es una cita',
    voiceNote: 'En personaje · Interpretación en primera persona, no es una cita', lineSources: 'Ver las fuentes de esta frase',
    kinds: { torah: 'Texto de la Torá', commentary: 'Comentario', work: 'Obra citada', by: (name) => 'Obra de ' + name, anchor: 'Sobre' },
    empty: 'Pregunta por el relato, por un pasaje o por una situación que estés viviendo.',
    noEvidence: 'No hay suficiente evidencia para atribuir esta respuesta.',
    restricted: 'Inicia sesión con una cuenta de administrador para usar este piloto.',
    error: 'No pude obtener una respuesta con fuentes. Tu pregunta sigue aquí; inténtalo de nuevo.',
    names: { avraham: 'Avraham', yosef: 'Yosef', moshe: 'Moshé', rambam: 'Rambam', ramchal: 'Ramjal', rashi: 'Rashi' },
  },
  he: {
    entry: 'נסו את הפיילוט עם ספריא', title: 'בשיחה עם', badge: 'עולם קטן · פיילוט פרטי',
    character: 'דמויות מהתורה', mefaresh: 'בית המדרש', context: 'פרשה', all: 'כל המקורות הרלוונטיים',
    language: 'שפה', close: 'חזרה לשיחה הרגילה', note: 'אפשר לעבור בין הדמויות בכל רגע. כל שיחה נשמרת בנפרד לפי הדמות, הפרשה והשפה, כל עוד החלון פתוח.',
    authNote: 'הפיילוט מיועד למנהלי האתר. השיחה הרגילה לא השתנתה.',
    ask: 'שאלו שאלה', send: 'שליחת שאלה', pending: 'פותח את המקורות…',
    text: 'מה כתוב במקור', readings: 'פסוקים ופירושים', commentary: 'מה מלמד המפרש', reflect: 'הרהור מעולם קטן',
    sources: 'פתיחת מקורות', exact: 'לשון המקור בעברית', edition: 'מהדורה', license: 'רישיון', original: 'מקור המהדורה', credit: 'הטקסט העברי מספריא; העיצוב הותאם לתצוגה.',
    auto: 'אוטומטי', scene: 'הסצנה הנוכחית', characterReflection: 'הרהור בקול הדמות, לא ציטוט',
    voiceNote: 'בקול הדמות · פרשנות בגוף ראשון, לא ציטוט', lineSources: 'פתיחת המקורות למשפט הזה',
    kinds: { torah: 'פסוק מהתורה', commentary: 'פירוש', work: 'חיבור מצוטט', by: (name) => 'חיבור מאת ' + name, anchor: 'על' },
    empty: 'אפשר לשאול על הסיפור, על פסוק או על מצב שאתם מתמודדים איתו.',
    noEvidence: 'אין די ראיות במקורות כדי לייחס את התשובה הזאת.',
    restricted: 'כדי להשתמש בפיילוט, יש להתחבר בחשבון מנהל האתר.',
    error: 'לא הצלחתי לקבל תשובה עם מקורות. השאלה עדיין כאן, ואפשר לנסות שוב.',
    names: { avraham: 'אברהם', yosef: 'יוסף', moshe: 'משה', rambam: 'רמב״ם', ramchal: 'רמח״ל', rashi: 'רש״י' },
  },
};
const LEVELS = Object.keys(COPY);
const EMPTY = Object.freeze({ turns: [], draft: '', pending: null, error: null });

export const pilotEntryLabel = (lang) => (COPY[lang] || COPY.en).entry;
const roleFor = (id) => GROUPS.find(({ ids }) => ids.includes(id))?.role;
export const pilotThreadKey = (id, parshaId, lang, scopeExplicit = false) =>
  JSON.stringify([roleFor(id), id, parshaId || null, lang, scopeExplicit]);

export function pilotParshaScope(id, inherited, choices) {
  if (Object.hasOwn(choices, id)) return { parshaId: choices[id], scopeExplicit: true };
  return { parshaId: inherited.id === id ? inherited.parshaId : null, scopeExplicit: false };
}

export function selectPilotParsha(choices, id, value) {
  if (value === 'auto') {
    const next = { ...choices };
    delete next[id];
    return next;
  }
  if (value === 'all') return { ...choices, [id]: null };
  const parshaId = Number(value);
  return Number.isInteger(parshaId) && parshaId >= 1 && parshaId <= 54
    ? { ...choices, [id]: parshaId } : choices;
}

export function pilotState(state, { key, type, text, request, answer, error }) {
  const thread = state[key] || EMPTY;
  let next;
  if (type === 'draft') next = { ...thread, draft: text };
  else if (type === 'start' && !thread.pending) next = { ...thread, pending: { request, question: text }, draft: '', error: null };
  else if (!thread.pending || thread.pending.request !== request) return state;
  else if (type === 'reply') next = {
    ...thread, pending: null,
    turns: [...thread.turns, { question: thread.pending.question, answer }],
  };
  else if (type === 'fail') next = { ...thread, pending: null, error, draft: thread.draft || thread.pending.question };
  else return state;
  return { ...state, [key]: next };
}

export function safeSourceUrl(input) {
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && ['sefaria.org', 'www.sefaria.org'].includes(url.hostname)
      && !url.username && !url.password && !url.port
      ? url.href : null;
  } catch {
    return null;
  }
}

function safeCreditUrl(input, license = false) {
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (license && (url.hostname !== 'creativecommons.org' || !/^\/(licenses|publicdomain)\//.test(url.pathname))) return null;
    return url.href;
  } catch {
    return null;
  }
}

export async function requestSefariaReply({ personaId, parshaId, scopeExplicit = false, lang, question, turns }) {
  const history = turns.slice(-3).map(({ question, answer }) => {
    const vetted = answer?.status === 'answered' && answer.sources?.length
      ? answer.explanation.trim() || (answer.lines || []).map((line) => line.text).join(' ') : '';
    return { question: question.slice(0, 500), ...(vetted ? { explanation: vetted.slice(0, 500) } : {}) };
  });
  const envelope = await base44.functions.invoke('olamKatanSourcePilot', { personaId, parshaId, scopeExplicit, lang, question, history });
  const data = envelope?.data ?? envelope;
  if (!['answered', 'no_evidence', 'reflection_only'].includes(data?.status)
    || typeof data.explanation !== 'string'
    || typeof data.reflection !== 'string'
    || !Array.isArray(data.sources)
    || data.sources.some((source) => !source || typeof source.ref !== 'string')
    || (data.status === 'answered' && data.sources.length === 0)) throw new Error('Invalid sourced reply');
  if (data.status === 'answered' && roleFor(personaId) === 'character'
    && (data.explanation.trim() || !Array.isArray(data.lines) || !data.lines.length)) throw new Error('Invalid sourced dialogue lines');
  if (data.status === 'reflection_only' && (roleFor(personaId) !== 'character'
    || data.explanation !== '' || !data.reflection.trim() || data.sources.length !== 0
    || !Array.isArray(data.lines) || data.lines.length !== 0)) throw new Error('Invalid character reflection');
  if (data.lines !== undefined) {
    const exactSourceIds = new Set(data.sources.filter((s) => typeof s.id === 'string' && s.id && typeof s.hebrew === 'string' && s.hebrew.trim()).map((s) => s.id));
    if (!Array.isArray(data.lines)
      || (data.lines.length > 0 && (data.status !== 'answered' || roleFor(personaId) !== 'character'))
      || data.lines.some((line) => !line || typeof line.text !== 'string' || !line.text.trim()
        || !Array.isArray(line.sourceIds) || line.sourceIds.length === 0
        || new Set(line.sourceIds).size !== line.sourceIds.length
        || line.sourceIds.some((id) => !exactSourceIds.has(id)))) throw new Error('Invalid sourced dialogue lines');
  }
  return data;
}

export function pilotErrorKey(error) {
  const code = Number(error?.response?.status ?? error?.status ?? error?.statusCode);
  return [401, 403].includes(code) ? 'restricted' : 'error';
}

function SourceCards({ sources, t }) {
  return <>{sources.map((s, index) => {
        const url = safeSourceUrl(s.url);
        const editionLink = safeCreditUrl(s.versionSource);
        const licenseLink = safeCreditUrl(s.licenseUrl, true);
        const rawAuthor = typeof s.author === 'string' ? s.author.trim() : '';
        const authorId = rawAuthor.toLowerCase();
        const author = Object.hasOwn(t.names, authorId) ? t.names[authorId] : rawAuthor;
        const byline = s.kind === 'torah' ? t.kinds.torah
          : s.kind === 'commentary' ? [t.kinds.commentary, author].filter(Boolean).join(' · ')
          : s.kind === 'work' ? (author ? t.kinds.by(author) : t.kinds.work) : null;
        const anchor = s.kind === 'commentary' && typeof s.baseRef === 'string' ? s.baseRef.trim() : '';
        return (
          <article className="oks-source" key={s.id || index}>
            {(byline || anchor) && (
              <div className="oks-provenance">
                {byline && <span className="oks-kind">{byline}</span>}
                {anchor && <span>{t.kinds.anchor} <bdi>{anchor}</bdi></span>}
              </div>
            )}
            {url
              ? <a href={url} target="_blank" rel="noreferrer" dir="auto">{s.ref}</a>
              : <strong dir="auto">{s.ref}</strong>}
            {s.hebrew && <blockquote aria-label={t.exact} lang="he" dir="rtl">{s.hebrew}</blockquote>}
            <div className="oks-edition" dir="auto">
              <div>{[s.work, s.version && t.edition + ': ' + s.version].filter(Boolean).join(' · ')}</div>
              <div>{t.credit}</div>
              {editionLink && <div><a href={editionLink} target="_blank" rel="noreferrer">{t.original}</a></div>}
              {s.license && <div>{t.license}: {licenseLink
                ? <a href={licenseLink} target="_blank" rel="noreferrer">{s.license}</a>
                : s.license}</div>}
            </div>
          </article>
        );
  })}</>;
}

export function SourceDrawer({ sources, lang = 'en' }) {
  const t = COPY[lang] || COPY.en;
  if (!sources.length) return null;
  return (
    <details className="oks-sources">
      <summary><BookOpen size={14} aria-hidden="true" /> {t.sources} ({sources.length})</summary>
      <SourceCards sources={sources} t={t} />
    </details>
  );
}

export function CharacterLines({ lines, sources, lang = 'en' }) {
  if (!lines?.length) return null;
  const t = COPY[lang] || COPY.en;
  const byId = new Map(sources.map((s) => [s.id, s]));
  return (
    <div className="oks-character-lines">
      <p className="oks-voice-note">{t.voiceNote}</p>
      {lines.map(({ text, sourceIds }, index) => (
        <details key={index} className="oks-line">
          <summary>
            <span dir="auto">{text}</span>
            <span className="oks-line-trigger">
              <BookOpen size={14} aria-hidden="true" />
              <span className="oks-source-label">{t.lineSources}</span>
            </span>
          </summary>
          <div className="oks-line-evidence">
            <SourceCards sources={sourceIds.map((id) => byId.get(id)).filter(Boolean)} t={t} />
          </div>
        </details>
      ))}
    </div>
  );
}

export function CharacterReflection({ reflection, lang = 'en' }) {
  if (!reflection) return null;
  const t = COPY[lang] || COPY.en;
  return (
    <div className="oks-character-reflection">
      <p dir="auto">{reflection}</p>
      <p className="oks-voice-note">{t.characterReflection}</p>
    </div>
  );
}

export default function SefariaPilot({ catalog, initialPersona, initialRole, initialParshaId, initialLang, onClose }) {
  const [personaId, setPersona] = useState(() => roleFor(initialPersona)
    ? initialPersona : initialRole === 'mefaresh' ? 'rashi' : 'avraham');
  const [lang, setLang] = useState(LEVELS.includes(initialLang) ? initialLang : 'en');
  const initialScope = useRef({
    id: personaId,
    parshaId: catalog.parshiyot.some((p) => p.id === initialParshaId) ? initialParshaId : null,
  });
  const [parshaChoices, setParshaChoices] = useState({});
  const { parshaId, scopeExplicit } = pilotParshaScope(personaId, initialScope.current, parshaChoices);
  const inheritedParsha = initialScope.current.id === personaId
    ? catalog.parshiyot.find((p) => p.id === initialScope.current.parshaId) : null;
  const [threads, dispatch] = useReducer(pilotState, {});
  const requestSequence = useRef(0);
  const inFlight = useRef(new Set());
  const scroll = useRef(null);
  const mounted = useRef(false);
  const t = COPY[lang];
  const role = roleFor(personaId);
  const key = pilotThreadKey(personaId, parshaId, lang, scopeExplicit);
  const thread = threads[key] || EMPTY;
  const personas = useMemo(() => Object.fromEntries(
    [...catalog.characters, ...catalog.mefarshim].map((item) => [item.id, item])
  ), [catalog]);
  const active = personas[personaId];

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [key, thread.turns.length, thread.pending, thread.error]);

  async function submit(event) {
    event.preventDefault();
    const question = thread.draft.trim();
    if (!question || question.length > 1000 || inFlight.current.has(key)) return;
    const request = ++requestSequence.current;
    inFlight.current.add(key);
    dispatch({ key, type: 'start', text: question, request });
    try {
      const answer = await requestSefariaReply({ personaId, parshaId, scopeExplicit, lang, question, turns: thread.turns });
      if (mounted.current) dispatch({ key, type: 'reply', request, answer });
    } catch (e) {
      if (mounted.current) dispatch({ key, type: 'fail', request, error: pilotErrorKey(e) });
    } finally {
      inFlight.current.delete(key);
    }
  }

  return (
    <section className="oks-pilot" lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'} aria-label={t.badge}>
      <style>{styles}</style>
      <header className="oks-top">
        <div>
          <div className="oks-badge"><BookOpen size={15} aria-hidden="true" /> {t.badge}</div>
          <p>{t.note}</p>
        </div>
        <button className="oks-quiet" type="button" onClick={onClose}>{t.close}</button>
      </header>

      <div className="oks-voices">
        {GROUPS.map(({ role: group, ids }) => (
          <fieldset key={group}>
            <legend>{t[group]}</legend>
            <div className="oks-roster">
              {ids.map((id) => (
                <button type="button" key={id} aria-pressed={personaId === id} onClick={() => setPersona(id)}>
                  {t.names[id]}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="oks-context">
        <label>{t.context}
          <select value={scopeExplicit ? parshaId || 'all' : 'auto'} onChange={(e) => {
            const choice = e.target.value;
            setParshaChoices((prev) => selectPilotParsha(prev, personaId, choice));
          }}>
            <option value="auto">
              {t.auto}{inheritedParsha ? ' · ' + t.scene + ': ' + (lang === 'he' ? inheritedParsha.hebrew || inheritedParsha.name : inheritedParsha.name) : ''}
            </option>
            <option value="all">{t.all}</option>
            {catalog.parshiyot.map((p) => <option key={p.id} value={p.id}>{lang === 'he' ? p.hebrew || p.name : p.name}</option>)}
          </select>
        </label>
        <label>{t.language}
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option><option value="es">Español</option><option value="he">עברית</option>
          </select>
        </label>
      </div>

      <div className="oks-speaker">
        {active?.portraitUrl
          ? <img src={active.portraitUrl} alt="" width="44" height="44" />
          : <UserRound size={38} aria-hidden="true" />}
        <div>
          <div className="oks-speaker-kicker">{t.title} · {t[role]}</div>
          <h2>{t.names[personaId]}</h2>
        </div>
      </div>

      <div className="oks-transcript" ref={scroll} role="log" aria-live="polite" aria-label={t.names[personaId]}>
        {!thread.turns.length && !thread.pending && <p className="oks-empty">{t.empty}</p>}
        {thread.turns.map(({ question, answer }, index) => (
          <div key={index} className="oks-turn">
            <p className="oks-question" dir="auto">{question}</p>
            <div className="oks-answer">
              {answer.status === 'no_evidence' && <p className="oks-insufficient">{t.noEvidence}</p>}
              {role === 'character' &&
                <CharacterLines lines={answer.lines} sources={answer.sources} lang={lang} />}
              {answer.explanation && !(role === 'character' && answer.lines?.length) && <><h3>{role === 'mefaresh' ? t.commentary : answer.sources.some((s) => s.kind === 'commentary') ? t.readings : t.text}</h3><p dir="auto">{answer.explanation}</p></>}
              {answer.status === 'reflection_only'
                ? <CharacterReflection reflection={answer.reflection} lang={lang} />
                : answer.reflection && <><h3>{t.reflect}</h3><p dir="auto">{answer.reflection}</p></>}
              <SourceDrawer sources={answer.sources} lang={lang} />
            </div>
          </div>
        ))}
        {thread.pending && (
          <div className="oks-turn">
            <p className="oks-question" dir="auto">{thread.pending.question}</p>
            <p className="oks-empty">{t.pending}</p>
          </div>
        )}
        {thread.error && <p role="alert" className="oks-error">{t[thread.error]}</p>}
      </div>

      <form className="oks-form" onSubmit={submit}>
        <textarea aria-label={t.ask} placeholder={t.ask} maxLength={1000} rows={2}
          value={thread.draft} onChange={(e) => dispatch({ key, type: 'draft', text: e.target.value })} dir="auto" />
        <button type="submit" aria-label={t.send} disabled={!thread.draft.trim() || !!thread.pending}>
          <Send size={17} aria-hidden="true" />
        </button>
      </form>
      <p className="oks-auth-note">{t.authNote}</p>
    </section>
  );
}
