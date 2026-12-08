import React, { useMemo, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import LessonWatchPlayer from '@/components/lesson/LessonWatchPlayer';
import { buildWatchScenes } from '@/lib/lesson-watch';
import './lesson-watch.css';

export default function LessonWatch({ lesson, language, clipsByKey }) {
  const scenes = useMemo(() => buildWatchScenes(lesson, language, clipsByKey), [lesson, language, clipsByKey]);
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const es = language === 'es';
  if (!scenes.length) return null;
  const voiced = scenes.filter(scene => scene.clip).length;
  return (
    <div className="lesson-watch-entry">
      <button type="button" className="lesson-watch-launch" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        <span className="lesson-watch-play-icon"><Play size={18} aria-hidden="true" /></span>
        <span><strong>{es ? 'Ver y escuchar la lección' : 'Watch the full lesson'}</strong>
          <small>{es ? 'Imágenes, diagramas y audio disponible' : 'Images, diagrams and available audio'}</small></span>
      </button>
      <span className="lesson-watch-count">{es ? voiced + ' de ' + scenes.length + ' secciones con audio' : voiced + ' of ' + scenes.length + ' sections have audio'}</span>
      <dialog ref={dialog} className="lesson-watch-dialog" aria-labelledby="lesson-watch-title" onClose={() => setOpen(false)} onCancel={() => setOpen(false)}>
        <header className="lesson-watch-modalhead">
          <div><span>{es ? 'EMUNAH / MODO VISUAL' : 'EMUNAH / WATCH MODE'}</span>
            <h2 id="lesson-watch-title">{lesson['title_' + language] || lesson.title_en}</h2></div>
          <button className="lesson-watch-close" type="button" aria-label={es ? 'Cerrar' : 'Close'} onClick={() => dialog.current?.close()}><X size={23} aria-hidden="true" /></button>
        </header>
        {open && <LessonWatchPlayer scenes={scenes} language={language} />}
      </dialog>
    </div>
  );
}
