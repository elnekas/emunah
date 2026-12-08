import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import LessonWatchScene from '@/components/lesson/LessonWatchScene';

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
  const [skip, setSkip] = useState(false);
  const scene = scenes[index];
  const stage = useRef(null);
  useEffect(() => {
    stage.current?.scrollTo({ top: 0 });
  }, [index]);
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
    let next = from + 1;
    if (skip) while (next < scenes.length && !scenes[next].clip) next++;
    if (next < scenes.length) playAt(next, autoplay);
    else { setPlaying(false); setDone(true); }
  };
  const toggle = () => {
    const audio = element.current;
    if (playing) { ++command.current; audio.pause(); return; }
    if (done) { playAt(0, true); return; }
    if (!scene.clip) { advance(true); return; }
    playAt(index, true, audio.ended || audio.getAttribute('src') !== scene.clip.clip_url);
  };
  const length = duration || scene.clip?.duration_seconds || 0;
  const state = done ? t('End of lesson', 'Fin de la lección') :
    !scene.clip ? t('No audio for this section. Read the text or continue.', 'Esta sección no tiene audio. Lee el texto o continúa.') :
    error || t('Section audio', 'Audio de la sección');
  return (
    <div className="lesson-watch-layout">
      <div className="lesson-watch-rail">
        <div className="lesson-watch-controls">
          <div className="lesson-watch-transport">
            <button type="button" aria-label={t('Previous section', 'Sección anterior')} disabled={!index} onClick={() => playAt(index - 1, playing)}><ChevronLeft aria-hidden="true" size={22} /></button>
            <button type="button" className="lesson-watch-primary" aria-label={done ? t('Replay', 'Repetir') : playing ? t('Pause', 'Pausar') : !scene.clip ? t('Continue', 'Continuar') : t('Play', 'Reproducir')} onClick={toggle}>
              {done ? <RotateCcw aria-hidden="true" size={21} /> : playing ? <Pause aria-hidden="true" size={21} /> : <Play aria-hidden="true" size={21} />}
            </button>
            <button type="button" aria-label={t('Next section', 'Sección siguiente')} disabled={index >= scenes.length - 1} onClick={() => playAt(index + 1, playing)}><ChevronRight aria-hidden="true" size={22} /></button>
          </div>
          <label className="lesson-watch-seek">
            <span className="sr-only">{t('Seek within section', 'Posición en el audio')}</span>
            <input type="range" min="0" max={length || 1} step="0.25" disabled={!duration || !scene.clip} value={Math.min(time, length)} onChange={e => { element.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }} />
            <span>{timeLabel(time)} / {timeLabel(length)}</span>
          </label>
          <p className="lesson-watch-status" role="status">{state}</p>
          <label className="lesson-watch-skip"><input type="checkbox" checked={skip} onChange={e => setSkip(e.target.checked)} /> {t('Skip sections without audio during playback', 'Omitir secciones sin audio al reproducir')}</label>
        </div>
        <label className="lesson-watch-select"><span>{t('Section', 'Sección')} {index + 1} / {scenes.length}</span>
          <select value={index} onChange={e => playAt(Number(e.target.value), false)}>
            {scenes.map((item, i) => <option key={i} value={i}>{i + 1}. {item.heading || t('Section', 'Sección')} {item.clip ? '' : t('(no audio)', '(sin audio)')}</option>)}
          </select>
        </label>
      </div>
      <div className="lesson-watch-stage" ref={stage}>
        <LessonWatchScene scene={scene} index={index} language={language} />
      </div>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- No timing-aligned caption track is available. Alternate source lesson text is labeled above. */}
      <audio ref={element} preload="metadata" onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
        onEnded={() => { setPlaying(false); advance(true); }}
        onError={() => { if (scenes[current.current]?.clip) { setPlaying(false); setError(t('Audio could not load. You can read or move on.', 'No se pudo cargar el audio. Puedes leer o continuar.')); } }} />
    </div>
  );
}
