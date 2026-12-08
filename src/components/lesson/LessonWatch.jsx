import React, { useMemo, useRef, useState } from 'react';
import { ArrowDown, BookOpen, Play } from 'lucide-react';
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
  const available = value => scenesByLanguage[value]?.length ? value : (scenesByLanguage.en.length ? 'en' : 'es');
  const active = available(override?.forLanguage === language ? override.value : language);
  const scenes = scenesByLanguage[active];
  if (!scenes.length) return null;
  const es = language === 'es';
  const esAudio = active === 'es';
  const voiced = scenes.filter(scene => scene.clip).length;
  const label = lang => lang === 'es' ? 'Español' : 'English';
  return (
    <section className="lesson-watch-entry" aria-label={es ? 'Cómo explorar la lección' : 'How to explore the lesson'}>
      <div className="lesson-watch-switch">
        <button ref={watchButton} type="button" className="lesson-watch-launch" aria-expanded={open} aria-controls="lesson-watch-inline" onClick={() => setOpen(!open)}>
          <span className="lesson-watch-play-icon"><Play size={15} aria-hidden="true" fill="currentColor" /></span>
          <strong>{open ? (es ? 'Cerrar vista visual' : 'Close visual lesson') : (es ? 'Ver y escuchar' : 'Watch the lesson')}</strong>
        </button>
        <a className="lesson-watch-readlink" href="#lesson-reading" onClick={() => setOpen(false)}>
          <BookOpen size={16} aria-hidden="true" /> {es ? 'Leer la lección' : 'Read the lesson'}
        </a>
      </div>
      <div id="lesson-watch-inline" hidden={!open}>
        {open && <div className="lesson-watch-panel" lang={active}>
          <header className="lesson-watch-header">
            <div>
              <p className="lesson-watch-eyebrow"><span aria-hidden="true">✦</span> {esAudio ? 'La lección visual' : 'The visual lesson'}</p>
              <p className="lesson-watch-count">{voiced === 0 ? (esAudio ? 'Lectura visual · sin audio por ahora' : 'Visual reading · no audio yet') : esAudio ? voiced + ' de ' + scenes.length + ' secciones con audio original' : voiced + ' of ' + scenes.length + ' sections with original audio'}</p>
            </div>
            {Object.values(scenesByLanguage).every(list => list.length) && <div className="lesson-watch-language" role="group" aria-label={esAudio ? 'Idioma de la lección visual' : 'Visual lesson language'}>
              {Object.keys(scenesByLanguage).map(lang => <button key={lang} lang={lang} type="button" aria-pressed={active === lang} onClick={() => setOverride({ forLanguage: language, value: lang })}>{label(lang)}</button>)}
            </div>}
          </header>
          <LessonWatchPlayer key={active} scenes={scenes} language={active} />
          <footer className="lesson-watch-footer">
            <a href="#lesson-reading" onClick={() => setOpen(false)}>{esAudio ? 'Ir al texto completo' : 'Go to the full lesson text'} <ArrowDown size={15} aria-hidden="true" /></a>
            <button type="button" onClick={() => { setOpen(false); watchButton.current?.focus(); }}>{esAudio ? 'Cerrar vista visual' : 'Close visual lesson'}</button>
          </footer>
        </div>}
      </div>
    </section>
  );
}
