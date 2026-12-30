import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import OlamKatanDialogue from '@/pages/OlamKatanDialogue';
import {AuthProvider} from '@/lib/AuthContext';
import host from '@/components/olam-katan/dialogue-host.css?inline';
import dialogue from '@/styles/olam-katan-dialogue.css?inline';
import reading from '@/styles/dialogue-reading.css?inline';
import '@/components/olam-katan/tour/TourHost';

const styles = [host, dialogue, reading].join('\n');

// Keep chat styles, keyboard input and navigation local to each world panel.
export default class DialogueHost extends HTMLElement {
  static get observedAttributes() { return ['data-query']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.addEventListener('keydown', event => {
      if (event.key !== 'Escape') event.stopPropagation();
    });
  }

  connectedCallback() {
    this.root = createRoot(this.shadowRoot);
    this.renderChat();
  }

  attributeChangedCallback(_, before, after) {
    if (this.root && before !== after) this.renderChat();
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
  }

  renderChat() {
    const query = this.dataset.query;
    const dismiss = () => this.dispatchEvent(new Event('ok-dialogue-close', { bubbles: true }));
    this.root.render(query ? <>
      <style>{styles}</style>
      <AuthProvider><MemoryRouter key={query} initialEntries={[`/olam-katan-dialogue?${query}`]}>
        <OlamKatanDialogue onDismiss={dismiss} />
      </MemoryRouter></AuthProvider>
    </> : null);
  }
}

if (!customElements.get('ok-dialogue')) customElements.define('ok-dialogue', DialogueHost);