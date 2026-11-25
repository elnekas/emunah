import React, { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import ChapterPlate from '@/components/lesson/chapter/ChapterPlate';
import ChapterText from '@/components/lesson/chapter/ChapterText';
import FigureCard from '@/components/lesson/chapter/FigureCard';
import { scrollToBlock } from '@/components/lesson/chapter/figureState';
import useWide from '@/components/lesson/immersive/useWide';
import useParagraphFocus from '@/components/lesson/immersive/useParagraphFocus';
import SectionAudio from '@/components/lesson/SectionAudio';
import { getSectionClip } from '@/lib/section-audio';

export default function ArticleSection({ id, index, heading, body, glossary = [], chapter, figureLabel, language, lessonKey }) {
  const clip = getSectionClip(lessonKey, language, heading);
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const wide = useWide(sectionRef);
  const focus = useParagraphFocus(textRef);
  const blocks = useMemo(() => (body || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean), [body]);
  const figure = chapter?.figure?.steps?.length ? chapter.figure : null;
  const image = chapter?.image?.url ? chapter.image : null;
  const side = wide && !!figure;
  const card = figure && (
    <FigureCard figure={figure} label={figureLabel} reveal={side} active={focus.active} onPick={(p) => scrollToBlock(textRef.current, p)} language={language} />
  );

  return (
    <section id={id} ref={sectionRef} className="chapter">
      <motion.header initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7 }} className="chapter-head">
        <span className="chapter-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h2 className="chapter-title">{heading}</h2>
      </motion.header>
      {clip && <SectionAudio clip={clip} />}
      {image && <ChapterPlate image={image} />}
      <div className={side ? 'chapter-grid' : ''}>
        <ChapterText ref={textRef} blocks={blocks} glossary={glossary} figure={figure} after={!side && card} />
        {side && <div><div className="chapter-sticky">{card}</div></div>}
      </div>
    </section>
  );
}