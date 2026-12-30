import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { WatchChrome, WatchLaunch, WatchTransport } from '@/components/lesson/WatchChrome';
import {useLocation} from 'react-router-dom';
import {studyLanguage,withStudyLanguage} from '@/lib/study-navigation';
import R060TorahMentions from '@/components/home/R060TorahMentions';
import { reviewedT28StagePlayback } from '@/data/recording-t28-stage-cues.js';
import { reviewedSourcePlayback } from '@/data/recording-source-verified-cues.js';
import { R060,r060ClockReady,r060CanSeek } from '@/data/recording-r060.js';
import SourceTorahMentions from '@/components/home/SourceTorahMentions';
import { citationsForRecording } from '@/lib/torah-citations';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';
import { diagramProgressAt, sectionVisualAt } from '@/lib/lesson-watch';
import { hydrateLessonArticles } from '@/lib/lesson-content';
import { sourceEditPlayback } from '@/data/source-edit-playback';
import { filterSourceScenesForEdit, resolveSourceEditPlayback } from '@/lib/source-edit-timeline';
import { originalDurations } from '@/data/source-watch-timing';
import { classOverviewScene, intervalAt, navigationFor, sourceHasTimedVisuals, sourceIntervals, combineReviewedPrefix, sourceLessonKeys, sourceWatchCoverageLabel, isOriginalClockEditorialPreview } from '@/lib/source-watch';
import { linkedLessons } from '@/data/source-library';
import { compileRecordingFilm, getRecordingFilm, recordingFilmLessons, recordingVisualAt, validateRecordingFilm } from '@/lib/recording-first';
import { overlayCourseRows } from '@/lib/study-courses.js';
import { r046MediaClockMatches } from '@/data/recording-r046.js';
import { r047MediaClockMatches,r047NavigableTime } from '@/data/recording-r047.js';
import '@/components/lesson/lesson-watch.css';
import './source-watch.css';

const labelTime = n => {
  const z = Math.floor(Math.max(0, n || 0)); const p = v => String(v).padStart(2, '0');
  return (z >= 3600 ? Math.floor(z / 3600) + ':' + p(Math.floor(z / 60) % 60) : Math.floor(z / 60)) + ':' + p(z % 60);
};

function Screen({ sourceKey, title, language, lessons, expected, initialTime=null, close, courseRows, returnToCourse }) {
  const es = language === 'es'; const t = (en, sp) => es ? sp : en;
  const closeRef = useRef(null);
  const player = useRef(null);
  const initialSeek = useRef(initialTime);
  const film = getRecordingFilm(sourceKey);
  const filmAudit = useMemo(() => film ? validateRecordingFilm(film) : null, [film]);
  const [r060Hydrated,setR060Hydrated]=useState(false);
  const r060=sourceKey===R060;
  const [lessonMap, setLessonMap] = useState(() => new Map());
  const isEdited = Object.hasOwn(sourceEditPlayback, sourceKey);
  const edit = useMemo(() => isEdited ? resolveSourceEditPlayback(sourceEditPlayback[sourceKey]) : null, [isEdited,sourceKey]);
  const timeline = edit?.timeline;
  const url = isEdited ? edit?.url : '/functions/publicClassAudio?source=' + encodeURIComponent(sourceKey);
  const [mediaTime, setMediaTime] = useState(0);
  const time = timeline ? timeline.editedToSource(Math.min(mediaTime,timeline.editedDuration)) ?? 0 : mediaTime;
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const unavailableEdit = t('The edited recording is unavailable. The original will not be played here.', 'La versión editada no está disponible. Aquí no se reproducirá el original.');
  const removedTimestamp = t('That original timestamp is not in the edited recording.', 'Ese momento de la grabación original no está en la versión editada.');
  const editedTitle = t('Edited class', 'Clase editada');
  const [indexOpen, setIndexOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const sourcesButton = useRef(null);
  const citations = useMemo(() => citationsForRecording(sourceKey), [sourceKey]);
  const [overviewOnly, setOverviewOnly] = useState(false);
  const [viewChoice, setViewChoice] = useState(null);
  const intervals = useMemo(() => {
    // On R060 the reviewed rows already include the exact Calendar bindings. Overlaying
    // course excerpts or legacy cues here would re-introduce visuals across opaque gaps.
    if(r060)return r060ClockReady(duration,isEdited,filmAudit?.ok) ? compileRecordingFilm(film,lessonMap,language)||[] : [];
    const earlier = () => sourceIntervals(sourceKey, lessonMap);
    const original = filmAudit?.ok
      ? combineReviewedPrefix(compileRecordingFilm(film, lessonMap) || [], Number.isFinite(film.reviewedThrough) ? earlier() : [], film.reviewedThrough, film.reviewedBeatIds, film.refinedLedgerBeatIds)
      : earlier();
    if(sourceKey==='EMU-L26-R047')return (filmAudit?.ok&&!isEdited&&r047MediaClockMatches(duration))?original:[];
    // The verified full-class R046 map must not revive legacy hints or allow an unrelated overlay.
    if(sourceKey==='EMU-L26-R046'&&(!filmAudit?.ok||(duration>0&&!r046MediaClockMatches(duration))||isEdited))return [];
    const ordered=sourceKey==='EMU-L26-R046'?original:overlayCourseRows(original,courseRows);
    return timeline ? filterSourceScenesForEdit(ordered,timeline) : ordered;
  }, [sourceKey,lessonMap,film,filmAudit,timeline,courseRows,duration,isEdited,r060,language]);
  const resolvedFilm = !!filmAudit?.ok;
  const r060Valid=r060&&r060ClockReady(duration,isEdited,filmAudit?.ok);
  const gaps = intervals.filter(row => (row.type === 'ledger-gap' && !row.application) || row.type === 'unreviewed').length;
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
    if(r060)setR060Hydrated(false);
    Promise.all(keys.flatMap(key => lessons.has(key) ? [hydrateLessonArticles(lessons.get(key)).then(lesson => [key, lesson]).catch(() => null)] : []))
      .then(rows => { if(active){setLessonMap(new Map(rows.filter(Boolean)));if(r060)setR060Hydrated(true);} });
    return () => { active = false; };
  }, [sourceKey, lessons,r060]);
  const valid = duration > 0;
  const active = (valid || resolvedFilm) && !overviewOnly ? intervalAt(intervals, time) : null;
  // Scrubbing can play every second, including uncued audio. Indexes and external
  // navigation address approved rows only; neither the hold title nor its position appears.
  const r060Now=r060Valid?intervalAt(intervals,time):null;
  const r060Opaque=r060&&(!r060Valid||!r060Now||!!r060Now.navigationHold);
  const visible=r060?intervals.filter(r=>!r.navigationHold):intervals;
  const { previous, next } = navigationFor(intervals, time);
  const coverage = intervals.flatMap((row,i) => row.navigationHold ? [] : (row.fragments || [{start:row.start,end:row.end}]).map(({start,end},j) =>
    ({i,j,start,end,type:row.type})).filter(({start,end}) => valid && start < duration && Math.min(end,duration) > start));
  const scene = active ? (active.isFilm || active.scene.image?.url || !overview.image?.url ? active.scene : { ...active.scene, image: overview.image }) : overview;
  const sceneKey = active?.id ?? active?.start ?? 'overview';
  const visualOverride = viewChoice?.key === sceneKey ? viewChoice.visual : null;
  const dt = active ? time - active.start : 0;
  const rawCue = active?.isFilm ? recordingVisualAt(active,dt) : active ? (active.type === 'passage' && !timeline ? sectionVisualAt(scene, dt) : {
    view:scene.explanatory || scene.figure?.steps?.length || scene.diagram ? 'diagram' : 'art', at:0, note:scene.note, hold:!!timeline,
  }) : { view: overview.image ? 'art' : overview.figure ? 'diagram' : 'idea', text: title };
  const cue = reviewedSourcePlayback(active,reviewedT28StagePlayback(active,rawCue,duration,isEdited,sourceKey),duration,isEdited,sourceKey);
  const badge = active?.application ? t('CLASS APPLICATION','APLICACIÓN DE CLASE') : active?.type === 'ledger-gap' ? t('NEW LEDGER ENTRY','NUEVA ENTRADA') : active?.type === 'unreviewed' ? t('ALIGNMENT PENDING','EN REVISIÓN') : active?.type === 'noninstructional' ? t('CLASS INTERLUDE','PAUSA DE CLASE') : active?.type === 'ledger' ? t('LEDGER TOPIC','TEMA DEL CURSO') : active ? (isOriginalClockEditorialPreview(film) ? t('APPROXIMATE SCENE','ESCENA APROXIMADA') : t('TIMED SCENE','ESCENA SINCRONIZADA')) : t('CLASS OVERVIEW','MAPA DE LA CLASE');
  const seekMedia = value => {
    if (!player.current || !valid || !Number.isFinite(value)) return false;
    const here = Math.min(duration,Math.max(0,value));
    player.current.currentTime = here;
    setMediaTime(here); setOverviewOnly(false); setMessage('');
    return true;
  };
  const seekOriginal = value => {
    if(r060&&!r060CanSeek(intervals,value,duration,isEdited,filmAudit?.ok))return false;
    if(sourceKey==='EMU-L26-R047'&&(isEdited||!r047MediaClockMatches(duration)||!r047NavigableTime(value)))return false;
    if (!valid) return false;
    const at = timeline ? timeline.sourceToEdited(value) : value;
    if (at === null) { setMessage(removedTimestamp); return false; }
    return seekMedia(at);
  };
  // Scene navigation intentionally seeks to the first surviving piece. Citation
  // and external links stay exact and never snap to a different utterance.
  const seekScene = row => !row.navigationHold && seekOriginal(row.fragments?.[0].sourceStart ?? row.start);
  // Hydration and media metadata can arrive in either order. Resolve a deep link once
  // both are present, rather than dropping a valid link or briefly opening a held span.
  useEffect(()=>{
    if(!r060||!r060Hydrated||!r060Valid||!Number.isFinite(initialSeek.current)||!player.current)return;
    const value=initialSeek.current;initialSeek.current=null;
    if(!r060CanSeek(intervals,value,duration,isEdited,filmAudit?.ok)){
      setMessage(es?'Este pasaje no tiene un punto de inicio verificado.':'This passage has no verified starting point.');return;
    }
    player.current.currentTime=value;setMediaTime(value);setOverviewOnly(false);setMessage('');
  },[r060,r060Hydrated,r060Valid,intervals,duration,isEdited,filmAudit,es]);
  const toggle = () => {
    if (!url) { setMessage(unavailableEdit); return; }
    if (!player.current) return;
    if (timeline && !valid) {
      setMessage(t('Checking the edited recording before playback.', 'Comprobando la grabación editada antes de reproducirla.'));
      player.current.load();
      return;
    }
    if (player.current.paused) {
      setMessage('');
      if (player.current.error) player.current.load();
      player.current.play().catch(() => setMessage(isEdited ? unavailableEdit : t('Playback did not start. Tap Play to retry.', 'No se inició el audio. Pulsa Reproducir para reintentar.')));
    } else player.current.pause();
  };
  return <section id="source-watch-presentation" className="lesson-watch-entry lesson-watch-presentation source-watch-screen" role="dialog" aria-modal="true" aria-label={title} lang={language}>
    <WatchChrome closeRef={closeRef} onClose={close} closeLabel={returnToCourse?t('Back to the course','Volver al curso'):t('Back to Source Library', 'Volver a la biblioteca')}
      typeLabel={r060?t('Original class · English audio','Clase original · audio en inglés'):isEdited ? editedTitle : t('Original class', 'Clase original')}>
      {citations.length > 0 && (!r060||!r060Opaque) && <button ref={sourcesButton} type="button" className="watch-scenes-button" onClick={() => { setIndexOpen(false); setSourcesOpen(v => !v); }}
        aria-expanded={sourcesOpen} aria-controls={sourcesOpen ? 'source-watch-torah' : undefined}>{t('Sources', 'Fuentes')}</button>}
      {(!r060||r060Valid)&&<button type="button" className="watch-scenes-button" onClick={() => { setSourcesOpen(false); setIndexOpen(v => !v); }} aria-expanded={indexOpen}
        aria-controls={indexOpen ? 'source-watch-cue-list' : undefined}>{t('Scenes', 'Escenas')}</button>}
    </WatchChrome>
    <div className="lesson-watch-layout" style={{'--reel-motion':playing ? 'running' : 'paused'}}>
      <div className="lesson-watch-stage">
        {r060Opaque?<p className="lesson-watch-status">{t('Original class audio','Audio original de la clase')}</p>:
        <LessonWatchScene scene={scene} cue={cue} title={title} index={r060?visible.findIndex(r=>r.id===active?.id):active?.index ?? -1} total={visible.length}
          badge={badge} language={active?.language || language}
          visualOverride={visualOverride} onPickVisual={visual => setViewChoice(visual === cue.view ? null : {key:sceneKey,visual})}
          diagramProgress={active && !cue.hold ? diagramProgressAt(scene, cue, dt) : null} />}
      </div>
      {valid && intervals.length > 0 && <div className="source-watch-coverage" aria-hidden="true">
        {coverage.map(({i,j,start,end,type}) => <span key={i+':'+j} data-current={active?.index === i} data-kind={type}
          style={{left:100*start/duration+'%',width:100*(Math.min(end,duration)-start)/duration+'%'}}/>)}
      </div>}
      <div className="lesson-watch-controls">
        <WatchTransport playing={playing} playLabel={isEdited ? (playing ? t('Pause edited class', 'Pausar clase editada') : t('Play edited class', 'Reproducir clase editada')) :
          (playing ? t('Pause original class', 'Pausar clase') : t('Play original class', 'Reproducir clase'))}
          onPlay={toggle} backLabel={t('Previous visual cue', 'Escena anterior')} nextLabel={t('Next visual cue', 'Escena siguiente')}
          onBack={valid && previous ? () => seekScene(previous) : undefined} onNext={valid && next ? () => seekScene(next) : undefined} />
        <label className="lesson-watch-seek">
          <span className="sr-only">{isEdited ? t('Seek in edited recording', 'Posición en la versión editada') : t('Seek in original recording', 'Posición en la grabación original')}</span>
          <input type="range" min="0" max={duration || timeline?.editedDuration || (!isEdited && expected) || 1} disabled={!valid} step=".1" value={mediaTime} onChange={e => seekMedia(Number(e.target.value))}/>
          <span className="lesson-watch-time">{labelTime(mediaTime)} / {labelTime(duration || timeline?.editedDuration || (!isEdited && expected))}</span>
        </label>
        {r060&&!r060Opaque&&active?.courseHref&&<a className="source-overview-button" href={withStudyLanguage(active.courseHref,language)}>{t('Read this Calendar section','Leer esta sección del Calendario')}</a>}
        <p className="lesson-watch-status" role="status">{isEdited && !edit ? unavailableEdit : message}</p>
      </div>
      {r060&&sourcesOpen&&!r060Opaque&&<R060TorahMentions citations={citations} language={language} ready={r060Valid}
        onSeek={at=>{if(seekOriginal(at)){setSourcesOpen(false);sourcesButton.current?.focus({preventScroll:true});}}} />}
      {!r060&&sourcesOpen && <SourceTorahMentions citations={citations} language={language} ready={valid&&(sourceKey!=='EMU-L26-R047'||(!isEdited&&r047MediaClockMatches(duration)))}
        onSeek={at => { seekOriginal(at); setSourcesOpen(false); sourcesButton.current?.focus({ preventScroll: true }); }} />}
      {indexOpen && (!r060||r060Valid) && <aside id="source-watch-cue-list" className="source-watch-cues" aria-label={t('Timestamped visuals', 'Escenas sincronizadas')}>
        <header>{r060?t('Scenes in the original class','Escenas de la clase original'):isOriginalClockEditorialPreview(film) ? t('Provisional class map; approximate timings','Mapa provisional de la clase; tiempos aproximados') : resolvedFilm && film.reviewedThrough!==0 ? t('The class as taught', 'La clase tal como se enseñó') : t('Matched passages, not the whole class', 'Fragmentos vinculados, no toda la clase')}</header>
        {!r060 && resolvedFilm && gaps>0 && <p className="source-film-status">{t('Proposed additions and passages still under review are labeled below.', 'Las propuestas y los pasajes aún en revisión aparecen marcados.')}</p>}
        <button type="button" className="source-overview-button" aria-pressed={overviewOnly} onClick={() => {setOverviewOnly(v=>!v);setIndexOpen(false);}}>
          {overviewOnly ? t('Resume timed visuals','Volver a escenas sincronizadas') : t('Show class overview','Ver mapa de la clase')}
        </button>
        {!intervals.length && <p>{t('This class has a concept map but no reviewed timing yet.', 'Esta clase tiene un mapa, pero aún no tiene marcas revisadas.')}</p>}
        <ol>{intervals.map((row,i) => { if (row.navigationHold) return null; const {start,end,key,type,scene}=row; return <li key={i}>
          <button type="button" disabled={!valid} aria-current={active?.index === i ? 'step' : undefined}
            onClick={() => { if (seekScene(row)) setIndexOpen(false); }}>
            <time>{labelTime(start)}–{labelTime(end)}</time><span>{scene.heading}</span><small>{type === 'unreviewed' ? t('Review','Revisión') : type === 'ledger-gap' ? row.application?.lesson || t('New idea','Idea nueva') : type === 'noninstructional' ? t('Interlude','Pausa') : type === 'ledger' ? t('Topic','Tema') : /^([AS])\d{2}$/.test(key) ? key : t('Scene','Escena')}</small>
          </button>
        </li>; })}</ol>
        {!valid && <p>{t('Press Play to load the recording.', 'Pulsa Reproducir para cargar la grabación.')}</p>}
      </aside>}
      {url && <audio ref={player} src={url} preload="metadata"
        onPlay={e => {
          if (timeline && (!Number.isFinite(e.currentTarget.duration) ||
              Math.abs(e.currentTarget.duration-timeline.editedDuration) > .25)) {
            e.currentTarget.pause(); setPlaying(false); setMessage(unavailableEdit);
            return;
          }
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setMediaTime(Math.min(e.currentTarget.currentTime,timeline?.editedDuration ?? Infinity))}
        onLoadedMetadata={e => {
          const total=e.currentTarget.duration;
          if (timeline && (!Number.isFinite(total) || Math.abs(total-timeline.editedDuration) > .25)) {
            e.currentTarget.pause(); setDuration(0); setMessage(unavailableEdit);
            return;
          }
          setDuration(timeline?.editedDuration ?? (Number.isFinite(total) ? total : 0));
          if(r060){
            if(!r060ClockReady(total,isEdited,filmAudit?.ok)){
              initialSeek.current=null;
              setMessage(t('Visual timing is unavailable for this audio.','La sincronización visual no está disponible para este audio.'));
            }
            return;
          }
          if(sourceKey==='EMU-L26-R047'&&(isEdited||!r047MediaClockMatches(total))){
            initialSeek.current=null;
            setMessage(t('The audio length did not match this class map. Visual timing is unavailable.','La duración del audio no coincide con el mapa. La sincronización visual no está disponible.'));
            return;
          }
          if(sourceKey==='EMU-L26-R046'&&(isEdited||!r046MediaClockMatches(total))){
            initialSeek.current=null;
            setMessage(t('The audio length did not match this class map. Visual timing is unavailable.','La duración del audio no coincide con el mapa. La sincronización visual no está disponible.'));
            return;
          }
          if(sourceKey==='EMU-L26-R047'&&Number.isFinite(initialSeek.current)&&!r047NavigableTime(initialSeek.current)){
            initialSeek.current=null;
            setMessage(t('That passage does not have a verified cue. You can still play the full class.', 'Ese pasaje no tiene un punto de inicio verificado. Puedes reproducir la clase completa.'));
            return;
          }
          if (Number.isFinite(initialSeek.current) && Number.isFinite(total)) {
            const original=initialSeek.current; initialSeek.current=null;
            const value=timeline ? timeline.sourceToEdited(original) : Math.min(total,Math.max(0,original));
            if (value === null) { setMessage(removedTimestamp); return; }
            e.currentTarget.currentTime=Math.min(total,value);
            setMediaTime(value);
          }
        }}
        onError={() => { setDuration(0); setMessage(isEdited ? unavailableEdit : t('This recording is unavailable right now. Tap Play to retry.', 'La grabación no está disponible ahora. Pulsa Reproducir para reintentar.')); }} />}
    </div>
  </section>;
}

function R060LocalizedWatch(props){
  const {search,hash}=useLocation();
  const uiLanguage=studyLanguage(search,hash)==='es'?'es':'en';
  return <OriginalWatch {...props} language={uiLanguage}/>;
}
export default function SourceWatch(props){
  return props.sourceKey===R060?<R060LocalizedWatch {...props}/>:<OriginalWatch {...props}/>;
}
function OriginalWatch({ sourceKey, title, language, seconds, lessons, requestedTime=null, courseRows, returnToCourse=false }) {
  const [open, setOpen] = useState(() => Number.isFinite(requestedTime));
  const close = React.useCallback(() => setOpen(false), []);
  const es = language === 'es';
  const isEdited = Object.hasOwn(sourceEditPlayback,sourceKey);
  return <>
    <div className="lesson-watch-entry source-watch-entry">
      <WatchLaunch open={open} controls="source-watch-presentation" onClick={() => setOpen(true)}>
        {isEdited ? (es ? 'Ver clase editada' : 'Watch edited class') : es ? 'Ver clase original' : 'Watch original class'}
      </WatchLaunch>
      <small>{sourceWatchCoverageLabel(getRecordingFilm(sourceKey), courseRows?.length || sourceHasTimedVisuals(sourceKey), language)}</small>
    </div>
    {open && createPortal(<Screen sourceKey={sourceKey} title={title} language={language} lessons={lessons}
      expected={seconds || originalDurations[sourceKey]} initialTime={requestedTime} close={close} courseRows={courseRows} returnToCourse={returnToCourse}/>,document.body)}
  </>;
}
