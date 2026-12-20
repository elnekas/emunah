import React, { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { readerStops, worldStops } from '@/components/olam-katan/tour/tourContent';
import useTourSpotlight from '@/components/olam-katan/tour/useTourSpotlight';

export default function TourDialog({ reader, copy, onEnd }) {
  const dialog = useRef(null);
  const [step, setStep] = useState(0);
  const stops = reader ? readerStops : worldStops;
  const [selector, Icon, topic] = stops[step];
  const [title, text] = copy[topic];
  const last = step === stops.length - 1;
  const next = () => last ? onEnd() : setStep(step + 1);
  const back = () => setStep(Math.max(0, step - 1));
  useTourSpotlight(dialog, selector);

  function handleKey(event) {
    event.stopPropagation(); // Don't advance the stage behind the tour.
    if (event.altKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const forward = document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    if (event.key === forward) next(); else back();
  }

  return <dialog className="ok-tour-dialog" ref={dialog} aria-labelledby="ok-tour-title" aria-describedby="ok-tour-count ok-tour-text"
    onKeyDown={handleKey} onCancel={event => { event.preventDefault(); onEnd(); }}>
    <div className="ok-tour-bounds">
      <div className="ok-tour-spot" aria-hidden="true" />
      <section className="ok-tour-card">
        <div className="ok-tour-top">
          <Icon aria-hidden="true" size={16} /><span id="ok-tour-count">{copy.count(step + 1, stops.length)}</span>
          {!last && <button type="button" className="ok-tour-skip" onClick={onEnd}>{copy.skip}</button>}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="ok-tour-title">{title}</h2><p id="ok-tour-text">{text}</p>
        </div>
        <div className="ok-tour-actions">
          <div className="ok-tour-progress" aria-hidden="true">
            {stops.map(([key], i) => <span key={key} aria-current={step === i ? 'step' : undefined} />)}
          </div>
          {step > 0 && <button type="button" onClick={back}>{copy.back}</button>}
          <button type="button" className="ok-tour-next" onClick={next}>
            {last ? copy.done : copy.next}{!last && <ChevronRight size={15} aria-hidden="true" />}
          </button>
        </div>
      </section>
    </div>
  </dialog>;
}