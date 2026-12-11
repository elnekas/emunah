import React, { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import ChapterPlate from '@/components/lesson/chapter/ChapterPlate';
import ChapterText from '@/components/lesson/chapter/ChapterText';
import FigureCard from '@/components/lesson/chapter/FigureCard';
import { scrollToBlock } from '@/components/lesson/chapter/figureState';
import useWide from '@/components/lesson/immersive/useWide';
import useParagraphFocus from '@/components/lesson/immersive/useParagraphFocus';
import { getChapterVisual } from '@/lib/chapter-visual-review';
import SectionAudio from '@/components/lesson/SectionAudio';
import OriginalExcerptLink from '@/components/lesson/OriginalExcerptLink';

import ExplanatoryVisual from '@/components/lesson/ExplanatoryVisual';

export default function ArticleSection({ id, index, heading, body, glossary = [], chapter, figureLabel, language, clip, explanatory, importedArt }) {
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const wide = useWide(sectionRef);
  const focus = useParagraphFocus(textRef);
  const blocks = useMemo(() => (body || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean), [body]);
  const reviewedChapter = getChapterVisual(chapter, language);
  const figure = reviewedChapter?.figure?.steps?.length ? reviewedChapter.figure : null;
  const image = importedArt || (chapter?.image?.url ? chapter.image : null);
  const side = wide && !!(explanatory || figure);
  const card = explanatory ? <ExplanatoryVisual visual={explanatory} language={language} /> : figure && (
    <FigureCard figure={figure} label={figureLabel} reveal={side} active={focus.active} onPick={(p) => scrollToBlock(textRef.current, p)} language={language} />
  );

  return (
    <section id={id} ref={sectionRef} className="chapter">
      <motion.header initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7 }} className="chapter-head">
        <span className="chapter-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h2 className="chapter-title">{heading}</h2>
      </motion.header>
      {clip && <><SectionAudio key={clip.clip_url} clip={clip} /><OriginalExcerptLink clip={clip} heading={heading} language={language} /></>}
      {image && <ChapterPlate image={image} />}
      <div className={side ? 'chapter-grid' : ''}>
        <ChapterText ref={textRef} blocks={blocks} glossary={glossary} figure={explanatory ? null : figure} after={!side && card} />
        {side && <div><div className="chapter-sticky">{card}</div></div>}
      </div>
    </section>
  );
}
