import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';
import { nextWatchIndex } from '@/lib/lesson-watch';

const timeLabel = seconds => {
  const s = Math.floor(Number.isFinite(seconds) ? seconds : 0);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

export default function LessonWatchPlayer({ scenes, language }) {
  const es = language === 'es'; const t = (en, sp) => es ? sp : en;
  const element = useRef(null); const current = useRef(0); const command = useRef(0);
  const [index, setIndex] = useState(0); const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0); const [duration, setDuration] = useState(0);
  const [done, setDone] = useState(false); const [error, setError] = useState('');

  const scene = scenes[index];
  useEffect(() => {
    const media = element.current;
    return () => { ++command.current; media?.pause(); };
  }, []);
  if (!scene) return null;
  const playAt = (idx, autoplay, reset = true) => {
    const next = scenes[idx]; const audio = element.current; if (!next || !audio) return;
    const epoch = ++command.current;
    if (reset) {
      audio.pause(); setPlaying(false); setTime(0); setDuration(0);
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
  const length = duration || scene.clip?.duration_seconds || 0;
  const state = done ? t('End of lesson', 'Fin de la lección') :
    !scene.clip ? t('No audio for this section. Read the text or continue.', 'Esta sección no tiene audio. Lee el texto o continúa.') :
    error;
  const playLabel = done ? t('Replay lesson', 'Repetir la lección') : playing ? t('Pause', 'Pausar') : !scene.clip ? t('Continue', 'Continuar') : t('Play', 'Reproducir');
  return (
    <div className="lesson-watch-layout">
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
        {scene.clip && <label className="lesson-watch-seek">
          <span className="sr-only">{t('Seek within section', 'Posición en el audio')}</span>
          <input type="range" min="0" max={length || 1} step="0.25" disabled={!duration} value={Math.min(time, length)} onChange={e => { element.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }} />
          <span className="lesson-watch-time">{timeLabel(time)} / {timeLabel(length)}</span>
        </label>}
        <p className="lesson-watch-status" role="status">{state}</p>
      </div>
      <div className="lesson-watch-stage">
        <LessonWatchScene key={index} scene={scene} index={index} total={scenes.length} language={language} />
      </div>
      {/* No timing-aligned caption track is available. The lesson text is labeled above. */}
      <audio ref={element} preload="metadata" onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onEnded={() => { setPlaying(false); advance(true); }}
        onError={() => { if (scenes[current.current]?.clip) { setPlaying(false); setError(t('Audio could not load. You can read or move on.', 'No se pudo cargar el audio. Puedes leer o continuar.')); } }} />
    </div>
  );
}
