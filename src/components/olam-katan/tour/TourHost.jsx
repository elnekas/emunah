import React from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Compass } from 'lucide-react';
import TourDialog from '@/components/olam-katan/tour/TourDialog';
import { tourCopy } from '@/components/olam-katan/tour/tourContent';
import styles from '@/components/olam-katan/tour/tour.css?inline';

export default class TourHost extends HTMLElement {
  connectedCallback() {
    this.reader = document.querySelector('#atlas-reader .mr-shell');
    this.active = this.hasAttribute('first-visit') && !document.querySelector('dialog[open], #ok-dialogue-overlay:not(.hidden), ok-dialogue:focus-within');
    this.root = createRoot(this);
    this.changes = new MutationObserver(() => this.renderTour());
    this.changes.observe(document.documentElement, { attributeFilter: ['lang'] });
    // The reader replaces its header on every page, unlike the 3D controls.
    if (this.reader) this.changes.observe(this.reader, { childList: true });
    this.renderTour();
  }

  disconnectedCallback() {
    this.changes.disconnect();
    this.root.unmount();
  }

  setActive(active) {
    this.active = active;
    if (!active) this.dispatchEvent(new Event('ok-tour-end'));
    this.renderTour();
  }

  renderTour() {
    const copy = tourCopy[document.documentElement.lang] || tourCopy.en;
    const toolbar = document.querySelector(this.reader ? '.aw-baracts' : '.top-actions');
    if (!toolbar) return;
    this.root.render(<>
      <style>{styles}</style>
      {createPortal(<button id="ok-tour-launch" type="button" data-no-localize="" aria-haspopup="dialog"
        aria-label={copy.label} title={copy.label} onClick={() => this.setActive(true)}>
        <Compass size={16} aria-hidden="true" /><span>{copy.tour}</span>
      </button>, toolbar)}
      {this.active && <TourDialog reader={!!this.reader} copy={copy} onEnd={() => this.setActive(false)} />}
    </>);
  }
}

if (!customElements.get('ok-tour')) customElements.define('ok-tour', TourHost);