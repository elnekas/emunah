import React, { useEffect, useRef, useState, useMemo, useImperativeHandle, forwardRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';
import { diagramProgressAt, nextWatchIndex, pacedBeats, sectionVisualAt } from '@/lib/lesson-watch';

const timeLabel = seconds => {
  const s = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

const LessonWatchPlayer = forwardRef(function LessonWatchPlayer({ scenes, language, title }, ref) {
  const es = language === 'es'; const t = (en, sp) => es ? sp : en;
  const element = useRef(null); const current = useRef(0); const command = useRef(0);
  const [index, setIndex] = useState(0); const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0); const [duration, setDuration] = useState(0);
  const pending = useRef(null);
  const gesture = useRef(null);
  const cueTrack = useMemo(() => {
    let total = 0;
    const starts = scenes.map(item => {
      const start = total;
      total += item.clip?.duration_seconds || 0;
      return start;
    });
    return { starts, total };
  }, [scenes]);
  const [visualOverride, setVisualOverride] = useState(null);
  const [done, setDone] = useState(false); const [error, setError] = useState('');

  const originalScene = scenes[index];
  const scene = useMemo(() => originalScene && ({ ...originalScene, cues: pacedBeats(originalScene.cues, originalScene.clip?.duration_seconds) }), [originalScene]);
  useEffect(() => {
    const media = element.current;
    return () => { ++command.current; media?.pause(); };
  }, []);
  const playAt = (idx, autoplay, reset = true, startTime = 0) => {
    const next = scenes[idx]; const audio = element.current; if (!next || !audio) return;
    const epoch = ++command.current;
    if (reset) {
      audio.pause(); setPlaying(false); setTime(startTime); setDuration(0);
      pending.current = startTime || null;
      setVisualOverride(null);
      current.current = idx; setIndex(idx);
      if (next.clip) { audio.src = next.clip.clip_url; }
      else { audio.removeAttribute('src'); audio.load(); }
    }
    setDone(false); setError('');
    if (autoplay && next.clip) {
      if (!reset && !audio.getAttribute('src')) audio.src = next.clip.clip_url;
      audio.play().catch(() => {
        if (epoch === command.current) {
          setPlaying(false);
          setError(t('Playback could not start. Press Play to try again, or go to the next section.', 'No se pudo iniciar el audio. Vuelve a pulsar Reproducir o pasa a la sección siguiente.'));
        }
      });
    }
  };
  const advance = (autoplay, from = current.current) => {
    const next = nextWatchIndex(scenes, from, false);
    if (next >= 0) playAt(next, autoplay);
    else { setPlaying(false); setDone(true); }
  };
  const toggle = () => {
    const audio = element.current;
    if (playing) { ++command.current; audio.pause(); return; }
    if (done) { playAt(Math.max(0, nextWatchIndex(scenes, -1, false)), true); return; }
    if (!scene.clip) { advance(true); return; }
    playAt(index, true, audio.ended || audio.getAttribute('src') !== scene.clip.clip_url);
  };
  useEffect(() => {
    const warm = scenes.slice(index, index + 3).flatMap(item => [item.image?.url, item.diagram?.diagram_url]).filter(Boolean);
    for (const source of new Set(warm)) {
      const image = new Image();
      image.src = source;
    }
  }, [index, scenes]);
  useImperativeHandle(ref, () => ({ start() { if (scene?.clip) playAt(index, true); } }));
  if (!scene) return null;
  const length = duration || scene.clip?.duration_seconds || 0;
  const lessonNow = Math.min(cueTrack.total, cueTrack.starts[index] + time);
  const cue = scene.cues?.findLast(beat => beat.at <= time + 0.04) || sectionVisualAt(scene, time);
  const setVisual = value => setVisualOverride(value === cue.view ? null : value);
  const seekLesson = value => {
    const at = Math.min(Math.max(0, value), Math.max(0, cueTrack.total - .03));
    const idx = scenes.findLastIndex((item, i) => item.clip && cueTrack.starts[i] <= at);
    if (idx < 0) return;
    const local = at - cueTrack.starts[idx];
    if (idx === current.current && element.current.readyState >= 1 && !done) {
      const seek = Math.min(local, element.current.duration);
      element.current.currentTime = seek; setTime(seek);
    } else playAt(idx, playing, true, local);
  };
  const state = done ? t('End of lesson', 'Fin de la lección') :
    !scene.clip ? t('No narration for this scene yet.', 'Esta escena aún no tiene narración.') :
    error;
  const playLabel = done ? t('Replay lesson', 'Repetir la lección') : playing ? t('Pause', 'Pausar') : !scene.clip ? t('Continue', 'Continuar') : t('Play', 'Reproducir');
  return (
    <div className="lesson-watch-layout" style={{'--reel-motion': playing ? 'running' : 'paused'}}>
      <div className="lesson-watch-stage" onPointerDown={e => {
        if (e.target.closest('button') || !e.target.closest('.explainer-screen') || e.target.closest('.explainer-screen')?.dataset.view === 'diagram') return;
        gesture.current = { id:e.pointerId, x:e.clientX, y:e.clientY, type:e.pointerType };
      }} onPointerCancel={() => { gesture.current = null; }} onPointerUp={e => {
        const start = gesture.current; gesture.current = null;
        if (!start || start.id !== e.pointerId) return;
        const x=e.clientX-start.x, y=e.clientY-start.y;
        if (start.type === 'touch' && Math.abs(y) > 70 && Math.abs(x) < Math.abs(y)*.6) {
          const next = index + (y < 0 ? 1 : -1);
          if (scenes[next]) playAt(next, playing);
        } else if (Math.hypot(x,y) < 8 && scene.clip) toggle();
      }}>
        <LessonWatchScene scene={scene} cue={cue} visualOverride={visualOverride} diagramProgress={diagramProgressAt(scene, cue, time)}
          onPickVisual={!playing || visualOverride ? setVisual : undefined}
          title={title} index={index} total={scenes.length} language={language} />
      </div>
      <div className="lesson-watch-progress" role="group" aria-label={t('Lesson sections', 'Secciones de la lección')}>
        {scenes.map((item, i) => <button key={i} type="button" className="lesson-watch-marker" data-past={i < index} data-voiced={!!item.clip}
          aria-current={i === index ? 'step' : undefined} aria-label={(i + 1) + '. ' + (item.heading || t('Section', 'Sección')) + (!item.clip ? t(' (no audio)', ' (sin audio)') : '')}
          title={(i + 1) + '. ' + item.heading} onClick={() => playAt(i, playing)}>
          <span style={i === index && length ? { width: Math.min(100, (time / length) * 100) + '%' } : undefined} />
        </button>)}
      </div>
      <div className="lesson-watch-controls">
        <div className="lesson-watch-transport">
          <button type="button" aria-label={t('Previous section', 'Sección anterior')} disabled={!index} onClick={() => playAt(index - 1, playing)}><ChevronLeft aria-hidden="true" size={21} /></button>
          <button type="button" className="lesson-watch-primary" aria-label={playLabel} onClick={toggle}>
            {done ? <RotateCcw aria-hidden="true" size={17} /> : playing ? <Pause aria-hidden="true" size={17} fill="currentColor" /> : <Play aria-hidden="true" size={17} fill="currentColor" />}
            <span>{playLabel}</span>
          </button>
          <button type="button" aria-label={t('Next section', 'Sección siguiente')} disabled={index >= scenes.length - 1} onClick={() => playAt(index + 1, playing)}><ChevronRight aria-hidden="true" size={21} /></button>
        </div>
        {cueTrack.total > 0 && <label className="lesson-watch-seek">
          <span className="sr-only">{t('Seek through the lesson', 'Posición en la lección')}</span>
          <input type="range" min="0" max={cueTrack.total} step="0.25" value={done ? cueTrack.total : lessonNow} onChange={e => seekLesson(Number(e.target.value))} />
          <span className="lesson-watch-time">{timeLabel(done ? cueTrack.total : lessonNow)} / {timeLabel(cueTrack.total)}</span>
        </label>}
        <p className="lesson-watch-status" role="status">{state}</p>
      </div>
      {/* No timing-aligned caption track is available. The lesson text is labeled above. */}
      <audio ref={element} preload="metadata" onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onTimeUpdate={e => { if (pending.current == null) setTime(e.currentTarget.currentTime); }}
        onLoadedMetadata={e => {
          const audio = e.currentTarget;
          setDuration(audio.duration);
          if (pending.current != null) {
            audio.currentTime = Math.min(pending.current, audio.duration);
            pending.current = null;
          }
        }}
        onEnded={() => { setPlaying(false); advance(true); }}
        onError={() => { if (scenes[current.current]?.clip) { setPlaying(false); setError(t('Audio could not load. You can read or move on.', 'No se pudo cargar el audio. Puedes leer o continuar.')); } }} />
    </div>
  );
});

export default LessonWatchPlayer;
