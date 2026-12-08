import React from 'react';
import { Link } from 'react-router-dom';
import { libraryPath } from '@/data/source-library';
import { locateLessonExcerpt } from '@/lib/lesson-excerpt-origin';

export default function OriginalExcerptLink({ clip, heading, language }) {
  const origin=locateLessonExcerpt(clip,heading);
  if (!origin) return null;
  const seconds=Math.floor(origin.start);
  const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  return <Link className="mb-4 inline-block text-xs text-muted-foreground underline underline-offset-4"
    to={libraryPath({source:origin.source,time:origin.start})}>
    {language==='es' ? 'Ver este momento en la clase original' : 'Watch this moment in the original class'} · {time}
  </Link>;
}
