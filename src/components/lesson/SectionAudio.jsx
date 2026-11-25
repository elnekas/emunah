import React, { useState } from 'react';
import { Headphones } from 'lucide-react';
import { sectionAudioCaption } from '@/lib/section-audio';

export default function SectionAudio({ clip }) {
  const [measured, setMeasured] = useState(null);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const caption = sectionAudioCaption(clip, measured ?? clip.duration_seconds);
  const checkMedia = ({ currentTarget: audio }) => {
    const seconds = audio.duration;
    // A full recording or a replaced file is not the verified cut.
    if (!Number.isFinite(seconds) || seconds <= 0 || Math.abs(seconds - clip.duration_seconds) > 2) {
      audio.pause();
      setFailed(true);
    } else {
      setMeasured(seconds);
    }
  };
  return (
    <figure className="section-audio">
      <figcaption className="section-audio-label">
        <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{caption}</span>
      </figcaption>
      <audio controls playsInline preload="metadata" src={clip.clip_url} aria-label={caption}
        className="section-audio-player" onLoadedMetadata={checkMedia} onError={() => setFailed(true)}>
        <a href={clip.clip_url}>{caption}</a>
      </audio>
    </figure>
  );
}