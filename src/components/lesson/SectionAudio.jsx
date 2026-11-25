import React, { useId } from 'react';
import { sectionAudioCaption } from '@/lib/section-audio';

export default function SectionAudio({ clip }) {
  const captionId = useId();
  return (
    <figure className="section-audio">
      <figcaption id={captionId} className="section-audio-label">
        <span aria-hidden="true">▶</span>{' '}{sectionAudioCaption(clip)}
      </figcaption>
      <audio controls preload="none" playsInline src={clip.clip_url}
        aria-labelledby={captionId} className="section-audio-player" />
    </figure>
  );
}