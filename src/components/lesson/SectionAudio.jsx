import React from 'react';
import { Headphones } from 'lucide-react';

export default function SectionAudio({ clip }) {
  return (
    <figure className="section-audio">
      <figcaption className="section-audio-label">
        <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{clip.label}</span>
      </figcaption>
      <audio controls playsInline preload="metadata" src={clip.src} aria-label={clip.label} className="section-audio-player">
        <a href={clip.src}>{clip.label}</a>
      </audio>
    </figure>
  );
}