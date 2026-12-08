import React from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';

export function WatchChrome({ closeRef, onClose, closeLabel, typeLabel, children }) {
  return <header className="explainer-chrome">
    <button ref={closeRef} type="button" className="explainer-exit" onClick={onClose} aria-label={closeLabel}><X size={21} aria-hidden="true" /></button>
    <span className="explainer-brand">Emunah <small>{typeLabel}</small></span>
    <div className="explainer-actions">{children}</div>
  </header>;
}

export function WatchTransport({ playing, done, playLabel, backLabel, nextLabel, onPlay, onBack, onNext }) {
  const Icon = done ? RotateCcw : playing ? Pause : Play;
  return <div className="lesson-watch-transport">
    <button type="button" aria-label={backLabel} onClick={onBack} disabled={!onBack}><ChevronLeft size={21} aria-hidden="true" /></button>
    <button type="button" className="lesson-watch-primary" aria-label={playLabel} onClick={onPlay}><Icon size={18} aria-hidden="true" fill={done ? 'none' : 'currentColor'} /></button>
    <button type="button" aria-label={nextLabel} onClick={onNext} disabled={!onNext}><ChevronRight size={21} aria-hidden="true" /></button>
  </div>;
}

export function WatchLaunch({ buttonRef, open, controls, onClick, children }) {
  return <button ref={buttonRef} type="button" className="lesson-watch-launch" aria-expanded={open} aria-controls={open ? controls : undefined} onClick={onClick}>
    <span className="lesson-watch-play-icon"><Play size={15} aria-hidden="true" fill="currentColor" /></span>
    <strong>{children}</strong>
  </button>;
}
