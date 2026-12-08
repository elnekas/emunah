import React from 'react';

// A small non-interactive key to the relationship the reader will see below.
const P = {
  contrast: <><rect x="8" y="6" width="23" height="27" rx="4"/><rect x="41" y="6" width="23" height="27" rx="4"/><path d="M36 4v32M16 13h8m-8 7h8m-8 7h5m28-14h8m-8 7h8m-8 7h5"/></>,
  analogy: <><circle cx="18" cy="20" r="12"/><rect x="44" y="8" width="24" height="24" rx="6"/><path d="M27 15c6-6 12-6 21 0M27 25c6 6 12 6 21 0"/></>,
  chain: <><path d="M12 20h48m-5-4 5 4-5 4"/><circle cx="12" cy="20" r="5"/><circle cx="34" cy="20" r="5"/><circle cx="60" cy="20" r="5"/></>,
  stages: <><path d="M8 32h16V22h16V12h24m-5-5 5 5-5 5"/><circle cx="15" cy="26" r="3"/><circle cx="31" cy="16" r="3"/><circle cx="48" cy="6" r="3"/></>,
  branches: <><path d="M36 10v9m-22 9v-9h44v9"/><circle cx="36" cy="8" r="5"/><circle cx="14" cy="31" r="5"/><circle cx="58" cy="31" r="5"/></>,
  facets: <><path d="M18 12l13 5m10 0 13-5M18 28l13-5m10 0 13 5"/><circle cx="36" cy="20" r="7"/><circle cx="14" cy="10" r="5"/><circle cx="58" cy="10" r="5"/><circle cx="14" cy="30" r="5"/><circle cx="58" cy="30" r="5"/></>,
  levels: <><path d="M28 5h16l5 8H23zm-6 12h28l5 8H17zm-7 12h42l5 8H10z"/></>,
};

export default function FigureRelationshipGlyph({ kind }) {
  return <svg viewBox="0 0 72 40" className="figure-relationship-glyph" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{P[kind]}</svg>;
}
