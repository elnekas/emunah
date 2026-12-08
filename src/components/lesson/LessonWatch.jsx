import React, { useMemo, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import LessonWatchPlayer from '@/components/lesson/LessonWatchPlayer';
import { buildWatchScenes } from '@/lib/lesson-watch';
import './lesson-watch.css';

export default function LessonWatch({ lesson, language, clipsByKey }) {
  const scenesByLanguage = useMemo(() => ({
    en: buildWatchScenes(lesson, 'en', clipsByKey),
    es: buildWatchScenes(lesson, 'es', clipsByKey),
  }), [lesson, clipsByKey]);
  const [chosen, setChosen] = useState(language);
  const scenes = scenesByLanguage[openLanguage(chosen)] || [];
  function openLanguage(value) { return scenesByLanguage[value]?.length ? value : (scenesByLanguage.en.length ? 'en' : 'es'); }
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const es = language === 'es';
  const entryScenes = scenesByLanguage[openLanguage(language)];
  if (!entryScenes.length) return null;
  const voiced = entryScenes.filter(scene => scene.clip).length;
  const activeLanguage = openLanguage(chosen);
  const activeEs = activeLanguage === 'es';
  return (
    <div className="lesson-watch-entry">
      <button type="button" className="lesson-watch-launch" onClick={() => { setChosen(openLanguage(language)); setOpen(true); dialog.current?.showModal(); }}>
        <span className="lesson-watch-play-icon"><Play size={18} aria-hidden="true" /></span>
        <span><strong>{es ? 'Ver y escuchar la lección' : 'Watch the full lesson'}</strong>
          <small>{es ? 'Imágenes, diagramas y audio disponible' : 'Images, diagrams and available audio'}</small></span>
      </button>
      <span className="lesson-watch-count">{es ? voiced + ' de ' + entryScenes.length + ' secciones con un fragmento de audio' : voiced + ' of ' + entryScenes.length + ' sections have an audio excerpt'}</span>
      <dialog ref={dialog} className="lesson-watch-dialog" aria-labelledby="lesson-watch-title" onClose={() => setOpen(false)} onCancel={() => setOpen(false)}>
        <header className="lesson-watch-modalhead" lang={activeLanguage}>
          <div><span>{activeEs ? 'EMUNAH / MODO VISUAL' : 'EMUNAH / WATCH MODE'}</span>
            <h2 id="lesson-watch-title">{lesson['title_' + activeLanguage] || lesson.title_en}</h2></div>
          <button className="lesson-watch-close" type="button" aria-label={activeEs ? 'Cerrar' : 'Close'} onClick={() => dialog.current?.close()}><X size={23} aria-hidden="true" /></button>
        </header>
        {open && <>
          {scenesByLanguage.en.length > 0 && scenesByLanguage.es.length > 0 && <label className="lesson-watch-language">
            <span>{activeEs ? 'Idioma del reproductor' : 'Player language'}</span>
            <select value={activeLanguage} onChange={event => setChosen(event.target.value)}>
              {Object.entries(scenesByLanguage).map(([lang, list]) => <option key={lang} value={lang} lang={lang}>
                {lang === 'es' ? 'Español' : 'English'} · {list.filter(part => part.clip).length}/{list.length}
              </option>)}
            </select>
            <small>{activeEs ? 'El audio usa fragmentos de clases, no lecturas completas.' : 'Audio uses class excerpts, not full read-aloud narration.'}</small>
          </label>}
          <LessonWatchPlayer key={activeLanguage} scenes={scenes} language={activeLanguage} />
        </>}
      </dialog>
    </div>
  );
}
