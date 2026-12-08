import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { WatchChrome, WatchLaunch, WatchTransport } from '@/components/lesson/WatchChrome';
import SourceTorahMentions from '@/components/home/SourceTorahMentions';
import { citationsForRecording } from '@/lib/torah-citations';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';
import { diagramProgressAt, sectionVisualAt } from '@/lib/lesson-watch';
import { hydrateLessonArticles } from '@/lib/lesson-content';
import { originalDurations } from '@/data/source-watch-timing';
import { classOverviewScene, intervalAt, navigationFor, sourceHasTimedVisuals, sourceIntervals, sourceLessonKeys } from '@/lib/source-watch';
import { linkedLessons } from '@/data/source-library';
import { compileRecordingFilm, getRecordingFilm, recordingFilmLessons, recordingVisualAt, validateRecordingFilm } from '@/lib/recording-first';
import '@/components/lesson/lesson-watch.css';
import './source-watch.css';

const labelTime = n => {
  const z = Math.floor(Math.max(0, n || 0)); const p = v => String(v).padStart(2, '0');
  return (z >= 3600 ? Math.floor(z / 3600) + ':' + p(Math.floor(z / 60) % 60) : Math.floor(z / 60)) + ':' + p(z % 60);
};

function Screen({ sourceKey, title, language, lessons, expected, initialTime=0, close }) {
  const es = language === 'es'; const t = (en, sp) => es ? sp : en;
  const closeRef = useRef(null);
  const player = useRef(null);
  const initialSeek = useRef(initialTime);
  const film = getRecordingFilm(sourceKey);
  const filmAudit = useMemo(() => film ? validateRecordingFilm(film) : null, [film]);
  const [lessonMap, setLessonMap] = useState(() => new Map());
  const url = '/functions/publicClassAudio?source=' + encodeURIComponent(sourceKey);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const [indexOpen, setIndexOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const sourcesButton = useRef(null);
  const citations = useMemo(() => citationsForRecording(sourceKey), [sourceKey]);
  const [overviewOnly, setOverviewOnly] = useState(false);
  const [viewChoice, setViewChoice] = useState(null);
  const intervals = useMemo(() => filmAudit?.ok ? (compileRecordingFilm(film, lessonMap) || []) : sourceIntervals(sourceKey, lessonMap), [sourceKey,lessonMap,film,filmAudit]);
  const resolvedFilm = !!filmAudit?.ok;
  const gaps = intervals.filter(row => row.type === 'ledger-gap' || row.type === 'unreviewed').length;
  const overview = useMemo(() => classOverviewScene(sourceKey,title,intervals,linkedLessons(sourceKey),lessonMap,language), [sourceKey,title,intervals,lessonMap,language]);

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
    const keys = [...new Set([...sourceLessonKeys(sourceKey), ...recordingFilmLessons(sourceKey), ...linkedLessons(sourceKey)])];
    Promise.all(keys.flatMap(key => lessons.has(key) ? [hydrateLessonArticles(lessons.get(key)).then(lesson => [key, lesson]).catch(() => null)] : []))
      .then(rows => { if (active) setLessonMap(new Map(rows.filter(Boolean))); });
    return () => { active = false; };
  }, [sourceKey, lessons]);
  const valid = duration > 0;
  const active = (valid || resolvedFilm) && !overviewOnly ? intervalAt(intervals, time) : null;
  const { previous, next } = navigationFor(intervals, time);
  const scene = active ? (active.isFilm || active.scene.image?.url || !overview.image?.url ? active.scene : { ...active.scene, image: overview.image }) : overview;
  const sceneKey = active?.id ?? active?.start ?? 'overview';
  const visualOverride = viewChoice?.key === sceneKey ? viewChoice.visual : null;
  const dt = active ? time - active.start : 0;
  const cue = active?.isFilm ? recordingVisualAt(active,dt) : active ? (active.type === 'passage' ? sectionVisualAt(scene, dt) : {
    view:scene.figure?.steps?.length || scene.diagram ? 'diagram' : 'art', at:0, note:scene.note,
  }) : { view: overview.image ? 'art' : overview.figure ? 'diagram' : 'idea', text: title };
  const badge = active?.type === 'ledger-gap' ? t('NEW LEDGER ENTRY','NUEVA ENTRADA') : active?.type === 'unreviewed' ? t('ALIGNMENT PENDING','EN REVISIÓN') : active?.type === 'noninstructional' ? t('CLASS INTERLUDE','PAUSA DE CLASE') : active?.type === 'ledger' ? t('LEDGER TOPIC','TEMA DEL CURSO') : active ? t('TIMED SCENE','ESCENA SINCRONIZADA') : t('CLASS OVERVIEW','MAPA DE LA CLASE');
  const seek = value => {
    if (!player.current || !valid) return;
    const here = Math.min(duration, Math.max(0,value)); player.current.currentTime = here; setTime(here); setOverviewOnly(false);
  };
  const toggle = () => {
    if (!player.current) return;
    if (player.current.paused) {
      setMessage('');
      if (player.current.error) player.current.load();
      player.current.play().catch(() => setMessage(t('Playback did not start. Tap Play to retry.', 'No se inició el audio. Pulsa Reproducir para reintentar.')));
    } else player.current.pause();
  };
  return <section id="source-watch-presentation" className="lesson-watch-entry lesson-watch-presentation source-watch-screen" role="dialog" aria-modal="true" aria-label={title} lang={language}>
    <WatchChrome closeRef={closeRef} onClose={close} closeLabel={t('Back to Source Library', 'Volver a la biblioteca')}
      typeLabel={t('Original class', 'Clase original')}>
      {citations.length > 0 && <button ref={sourcesButton} type="button" className="watch-scenes-button" onClick={() => { setIndexOpen(false); setSourcesOpen(v => !v); }}
        aria-expanded={sourcesOpen} aria-controls={sourcesOpen ? 'source-watch-torah' : undefined}>{t('Sources', 'Fuentes')}</button>}
      <button type="button" className="watch-scenes-button" onClick={() => { setSourcesOpen(false); setIndexOpen(v => !v); }} aria-expanded={indexOpen}
        aria-controls={indexOpen ? 'source-watch-cue-list' : undefined}>{t('Scenes', 'Escenas')}</button>
    </WatchChrome>
    <div className="lesson-watch-layout" style={{'--reel-motion':playing ? 'running' : 'paused'}}>
      <div className="lesson-watch-stage">
        <LessonWatchScene scene={scene} cue={cue} title={title} index={active?.index ?? -1} total={intervals.length}
          badge={badge} language={active?.language || language}
          visualOverride={visualOverride} onPickVisual={visual => setViewChoice(visual === cue.view ? null : {key:sceneKey,visual})}
          diagramProgress={active && !cue.hold ? diagramProgressAt(scene, cue, dt) : null} />
      </div>
      {valid && intervals.length > 0 && <div className="source-watch-coverage" aria-hidden="true">
        {intervals.map(({start,end},i) => <span key={i} data-current={active?.index === i} data-kind={intervals[i].type}
          style={{left:100*start/duration+'%',width:100*(Math.min(end,duration)-start)/duration+'%'}}/>)}
      </div>}
      <div className="lesson-watch-controls">
        <WatchTransport playing={playing} playLabel={playing ? t('Pause original class', 'Pausar clase') : t('Play original class', 'Reproducir clase')}
          onPlay={toggle} backLabel={t('Previous visual cue', 'Escena anterior')} nextLabel={t('Next visual cue', 'Escena siguiente')}
          onBack={valid && previous ? () => seek(previous.start) : undefined} onNext={valid && next ? () => seek(next.start) : undefined} />
        <label className="lesson-watch-seek">
          <span className="sr-only">{t('Seek in original recording', 'Posición en la grabación original')}</span>
          <input type="range" min="0" max={duration || expected || 1} disabled={!valid} step=".1" value={time} onChange={e => seek(Number(e.target.value))}/>
          <span className="lesson-watch-time">{labelTime(time)} / {labelTime(duration || expected)}</span>
        </label>
        <p className="lesson-watch-status" role="status">{message}</p>
      </div>
      {sourcesOpen && <SourceTorahMentions citations={citations} language={language} ready={valid}
        onSeek={at => { seek(at); setSourcesOpen(false); sourcesButton.current?.focus({ preventScroll: true }); }} />}
      {indexOpen && <aside id="source-watch-cue-list" className="source-watch-cues" aria-label={t('Timestamped visuals', 'Escenas sincronizadas')}>
        <header>{resolvedFilm ? t('The class as taught', 'La clase tal como se enseñó') : t('Matched passages, not the whole class', 'Fragmentos vinculados, no toda la clase')}</header>
        {resolvedFilm && gaps>0 && <p className="source-film-status">{t('New ledger ideas and passages still under review are labeled below.', 'Las ideas nuevas y los pasajes aún en revisión aparecen marcados.')}</p>}
        <button type="button" className="source-overview-button" aria-pressed={overviewOnly} onClick={() => {setOverviewOnly(v=>!v);setIndexOpen(false);}}>
          {overviewOnly ? t('Resume timed visuals','Volver a escenas sincronizadas') : t('Show class overview','Ver mapa de la clase')}
        </button>
        {!intervals.length && <p>{t('This class has a concept map but no reviewed timing yet.', 'Esta clase tiene un mapa, pero aún no tiene marcas revisadas.')}</p>}
        <ol>{intervals.map(({start,end,key,type,scene},i) => <li key={i}>
          <button type="button" disabled={!valid} aria-current={active?.index === i ? 'step' : undefined}
            onClick={() => { seek(start); setIndexOpen(false); }}>
            <time>{labelTime(start)}–{labelTime(end)}</time><span>{scene.heading}</span><small>{type === 'unreviewed' ? t('Review','Revisión') : type === 'ledger-gap' ? t('New idea','Idea nueva') : type === 'noninstructional' ? t('Interlude','Pausa') : type === 'ledger' ? t('Topic','Tema') : /^([AS])\d{2}$/.test(key) ? key : t('Scene','Escena')}</small>
          </button>
        </li>)}</ol>
        {!valid && <p>{t('Press Play to load the recording.', 'Pulsa Reproducir para cargar la grabación.')}</p>}
      </aside>}
      <audio ref={player} src={url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={e => {
          const total=e.currentTarget.duration;
          setDuration(Number.isFinite(total)?total:0);
          if(initialSeek.current>0&&Number.isFinite(total)){
            const value=Math.min(total,initialSeek.current); e.currentTarget.currentTime=value; setTime(value);
            initialSeek.current=0;
          }
        }}
        onError={() => { setDuration(0); setMessage(t('This recording is unavailable right now. Tap Play to retry.', 'La grabación no está disponible ahora. Pulsa Reproducir para reintentar.')); }} />
    </div>
  </section>;
}

export default function SourceWatch({ sourceKey, title, language, seconds, lessons, requestedTime=null }) {
  const [open, setOpen] = useState(() => Number.isFinite(requestedTime));
  const close = React.useCallback(() => setOpen(false), []);
  const es = language === 'es';
  return <>
    <div className="lesson-watch-entry source-watch-entry">
      <WatchLaunch open={open} controls="source-watch-presentation" onClick={() => setOpen(true)}>
        {es ? 'Ver clase original' : 'Watch original class'}
      </WatchLaunch>
      <small>{getRecordingFilm(sourceKey) ? (es ? 'Narración y visuales en orden original' : 'Narration and visuals in spoken order') : sourceHasTimedVisuals(sourceKey) ? (es ? 'Escenas parciales' : 'Selected passages visualized') : (es ? 'Con mapa de la clase' : 'Includes a class map')}</small>
    </div>
    {open && createPortal(<Screen sourceKey={sourceKey} title={title} language={language} lessons={lessons}
      expected={seconds || originalDurations[sourceKey]} initialTime={requestedTime || 0} close={close}/>,document.body)}
  </>;
}
