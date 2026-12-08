import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';
import { diagramProgressAt, sectionVisualAt } from '@/lib/lesson-watch';
import { hydrateLessonArticles } from '@/lib/lesson-content';
import { sourceWatchTiming, originalDurations } from '@/data/source-watch-timing';
import { intervalAt, navigationFor, sourceIntervals } from '@/lib/source-watch';
import '@/components/lesson/lesson-watch.css';
import './source-watch.css';

const labelTime = n => {
  const z = Math.floor(Math.max(0, n || 0)); const p = v => String(v).padStart(2, '0');
  return (z >= 3600 ? Math.floor(z / 3600) + ':' + p(Math.floor(z / 60) % 60) : Math.floor(z / 60)) + ':' + p(z % 60);
};

function Screen({ sourceKey, title, language, lessons, expected, close }) {
  const es = language === 'es'; const t = (en, sp) => es ? sp : en;
  const closeRef = useRef(null);
  const player = useRef(null);
  const [lessonMap, setLessonMap] = useState(() => new Map());
  const url = '/functions/publicClassAudio?source=' + encodeURIComponent(sourceKey);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const [indexOpen, setIndexOpen] = useState(false);
  const intervals = useMemo(() => sourceIntervals(sourceKey, lessonMap), [sourceKey, lessonMap]);

  useLayoutEffect(() => {
    const body = document.body, root = document.getElementById('root'), overflow = body.style.overflow, inert = root?.inert;
    const opener = document.activeElement;
    body.style.overflow = 'hidden';
    if (root) root.inert = true;
    closeRef.current?.focus();
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      body.style.overflow = overflow; if (root) root.inert = !!inert;
      opener?.focus({preventScroll:true});
    };
  }, [close]);
  useEffect(() => {
    let active = true;
    const keys = [...new Set((sourceWatchTiming[sourceKey] || []).map(row => row[2]))];
    Promise.all(keys.flatMap(key => lessons.has(key) ? [hydrateLessonArticles(lessons.get(key)).then(lesson => [key, lesson]).catch(() => null)] : []))
      .then(rows => { if (active) setLessonMap(new Map(rows.filter(Boolean))); });
    return () => { active = false; };
  }, [sourceKey, lessons]);
  const valid = duration > 0;
  const active = valid ? intervalAt(intervals, time) : null;
  const { previous, next } = navigationFor(intervals, time);
  const scene = active?.scene || { heading: title };
  const dt = active ? time - active.start : 0;
  const cue = active ? sectionVisualAt(scene, dt) : { view: 'idea', text: title };
  const seek = value => {
    if (!player.current || !valid) return;
    const here = Math.min(duration, Math.max(0,value)); player.current.currentTime = here; setTime(here);
  };
  const toggle = () => {
    if (!player.current) return;
    if (player.current.paused) {
      setMessage('');
      if (player.current.error) player.current.load();
      player.current.play().catch(() => setMessage(t('Playback did not start. Tap Play to retry.', 'No se inició el audio. Pulsa Reproducir para reintentar.')));
    } else player.current.pause();
  };
  return <section className="lesson-watch-entry lesson-watch-presentation source-watch-screen" role="dialog" aria-modal="true" aria-label={title} lang={language}>
    <header className="explainer-chrome">
      <button ref={closeRef} className="explainer-exit" type="button" onClick={close} aria-label={t('Back to Source Library', 'Volver a la biblioteca')}><X size={21}/></button>
      <span className="explainer-brand">{t('ORIGINAL CLASS', 'CLASE ORIGINAL')}</span>
      <button type="button" className="source-watch-index" onClick={() => setIndexOpen(v => !v)} aria-expanded={indexOpen} disabled={!intervals.length}>{t('Visual cues', 'Escenas')}</button>
    </header>
    <div className="lesson-watch-layout" style={{'--reel-motion':playing ? 'running' : 'paused'}}>
      <div className="lesson-watch-stage">
        <LessonWatchScene scene={scene} cue={cue} title={title} index={active?.index ?? -1} total={intervals.length}
          badge={active ? active.key : t('UNCUT RECORDING', 'GRABACIÓN ÍNTEGRA')} language={active?.language || language}
          diagramProgress={active ? diagramProgressAt(scene, cue, dt) : null} />
      </div>
      {valid && intervals.length > 0 && <div className="source-watch-coverage" aria-hidden="true">
        {intervals.map(({start,end},i) => <span key={i} data-current={active?.index === i}
          style={{left:100*start/duration+'%',width:100*(Math.min(end,duration)-start)/duration+'%'}}/>)}
      </div>}
      <div className="lesson-watch-controls">
        <div className="lesson-watch-transport">
          <button type="button" aria-label={t('Previous visual cue', 'Escena anterior')} disabled={!valid || !previous} onClick={() => seek(previous.start)}><ChevronLeft size={21}/></button>
          <button type="button" className="lesson-watch-primary" aria-label={playing ? t('Pause original class', 'Pausar clase') : t('Play original class', 'Reproducir clase')} onClick={toggle}>{playing ? <Pause size={18}/> : <Play size={18}/>}</button>
          <button type="button" aria-label={t('Next visual cue', 'Escena siguiente')} disabled={!valid || !next} onClick={() => seek(next.start)}><ChevronRight size={21}/></button>
        </div>
        <label className="lesson-watch-seek">
          <span className="sr-only">{t('Seek in original recording', 'Posición en la grabación original')}</span>
          <input type="range" min="0" max={duration || expected || 1} disabled={!valid} step=".1" value={time} onChange={e => seek(Number(e.target.value))}/>
          <span className="lesson-watch-time">{labelTime(time)} / {labelTime(duration || expected)}</span>
        </label>
        <p className="lesson-watch-status" role="status">{message}</p>
      </div>
      {valid && !active && <p className="source-watch-gap">{t('No timed visual here. The original audio continues.', 'No hay una escena sincronizada aquí. El audio original continúa.')}</p>}
      {indexOpen && <aside className="source-watch-cues" aria-label={t('Timestamped visuals', 'Escenas sincronizadas')}>
        <header>{t('Visual cues in recording order', 'Escenas en orden de grabación')}</header>
        <ol>{intervals.map(({start,end,key,scene},i) => <li key={i}>
          <button type="button" disabled={!valid} aria-current={active?.index === i ? 'step' : undefined}
            onClick={() => { seek(start); setIndexOpen(false); }}>
            <time>{labelTime(start)}–{labelTime(end)}</time><span>{scene.heading}</span><small>{key}</small>
          </button>
        </li>)}</ol>
        {!valid && <p>{t('Press Play to load the recording.', 'Pulsa Reproducir para cargar la grabación.')}</p>}
      </aside>}
      <audio ref={player} src={url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onError={() => { setDuration(0); setMessage(t('This recording is unavailable right now. Tap Play to retry.', 'La grabación no está disponible ahora. Pulsa Reproducir para reintentar.')); }} />
    </div>
  </section>;
}

export default function SourceWatch({ sourceKey, title, language, seconds, lessons }) {
  const [open, setOpen] = useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  const es = language === 'es';
  return <>
    <div className="source-watch-entry">
      <button type="button" className="source-watch-launch" aria-expanded={open} onClick={() => setOpen(true)}>
        <Play size={15} fill="currentColor"/>{es ? 'Ver clase original' : 'Watch original class'}
      </button>
      <small>{(sourceWatchTiming[sourceKey]?.length || 0) === 0 ? (es ? 'Sin escenas sincronizadas aún' : 'No synced visuals yet') :
        (es ? 'Incluye escenas sincronizadas' : 'Includes synced visuals')}</small>
    </div>
    {open && createPortal(<Screen sourceKey={sourceKey} title={title} language={language} lessons={lessons}
      expected={seconds || originalDurations[sourceKey]} close={close}/>,document.body)}
  </>;
}
