import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { BookOpen, Play, X } from 'lucide-react';
import LessonWatchPlayer from '@/components/lesson/LessonWatchPlayer';
import { buildWatchScenes } from '@/lib/lesson-watch';
import './lesson-watch.css';

export default function LessonWatch({ lesson, language, clipsByKey }) {
  const scenesByLanguage = useMemo(() => ({
    en: buildWatchScenes(lesson, 'en', clipsByKey),
    es: buildWatchScenes(lesson, 'es', clipsByKey),
  }), [lesson, clipsByKey]);
  const [override, setOverride] = useState(null);
  const [open, setOpen] = useState(false);
  const watchButton = useRef(null);
  const player = useRef(null);
  const closeButton = useRef(null);
  const toggle = () => {
    flushSync(() => setOpen(true));
    player.current?.start();
  };
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.getElementById('root');
    const body = document.body;
    const oldOverflow = body.style.overflow;
    const wasInert = root?.inert;
    const opener = watchButton.current;
    body.style.overflow = 'hidden';
    if (root) root.inert = true;
    closeButton.current?.focus({ preventScroll: true });
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      body.style.overflow = oldOverflow;
      if (root) root.inert = !!wasInert;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);
  const preferred = scenesByLanguage[language]?.length ? language : (scenesByLanguage.en.length ? 'en' : 'es');
  const other = preferred === 'en' ? 'es' : 'en';
  const active = override?.forLanguage === language && scenesByLanguage[override.value]?.length ? override.value :
    (!scenesByLanguage[preferred].some(scene => scene.clip) && scenesByLanguage[other].some(scene => scene.clip) ? other : preferred);
  const scenes = scenesByLanguage[active];
  if (!scenes.length) return null;
  const es = language === 'es';
  const esAudio = active === 'es';
  const title = lesson['title_' + active] || lesson.title_en;
  const voiced = scenes.filter(scene => scene.clip).length;
  const status = !voiced ? (esAudio ? 'Sin narración por ahora' : 'No narration yet') :
    (esAudio ? voiced + ' de ' + scenes.length + ' escenas con audio de clase' : voiced + ' of ' + scenes.length + ' scenes with class audio');
  return (
    <section className="lesson-watch-entry" aria-label={es ? 'Cómo explorar la lección' : 'How to explore the lesson'}>
      <div className="lesson-watch-switch">
        <button ref={watchButton} type="button" className="lesson-watch-launch" aria-expanded={open} aria-controls={open ? 'lesson-watch-presentation' : undefined} onClick={toggle}>
          <span className="lesson-watch-play-icon"><Play size={15} aria-hidden="true" fill="currentColor" /></span>
          <strong>{es ? 'Ver la lección' : 'Watch the lesson'}</strong>
        </button>
        <a className="lesson-watch-readlink" href="#lesson-reading">
          <BookOpen size={16} aria-hidden="true" /> {es ? 'Leer la lección' : 'Read the lesson'}
        </a>
      </div>
      {open && createPortal(
        <section id="lesson-watch-presentation" className="lesson-watch-entry lesson-watch-presentation" role="dialog" aria-modal="true" aria-label={title} lang={active}>
          <header className="explainer-chrome">
            <button ref={closeButton} type="button" className="explainer-exit" aria-label={esAudio ? 'Volver a la lección' : 'Back to lesson'} onClick={() => setOpen(false)}>
              <X size={21} aria-hidden="true" /><span>{esAudio ? 'Lección' : 'Lesson'}</span>
            </button>
            <span className="explainer-brand">EMUNAH</span>
            {Object.values(scenesByLanguage).every(list => list.length) && <div className="lesson-watch-language" role="group" aria-label={esAudio ? 'Idioma de la lección visual' : 'Visual lesson language'}>
              {Object.keys(scenesByLanguage).map(lang => <button key={lang} lang={lang} type="button"
                aria-label={lang === 'es' ? 'Español' : 'English'} aria-pressed={active === lang}
                onClick={() => setOverride({ forLanguage: language, value: lang })}>{lang.toUpperCase()}</button>)}
            </div>}
          </header>
          <p className="sr-only">{status}</p>
          <LessonWatchPlayer ref={player} key={active} scenes={scenes} language={active} title={title} />
        </section>, document.body)}
    </section>
  );
}
