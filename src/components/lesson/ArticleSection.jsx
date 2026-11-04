import React, { useMemo, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, useScroll } from 'framer-motion';
import GlossaryTerm from '@/components/lesson/GlossaryTerm';
import SectionVisual from '@/components/lesson/immersive/SectionVisual';
import useWide from '@/components/lesson/immersive/useWide';
import useParagraphFocus from '@/components/lesson/immersive/useParagraphFocus';
import useChapterStep from '@/components/lesson/immersive/useChapterStep';
import { pad } from '@/components/lesson/immersive/motion';

export default function ArticleSection({ id, index, total, heading, body, glossary = [], visual, image, language, onJump }) {
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const visualRef = useRef(null);
  const wide = useWide(sectionRef);
  const focus = useParagraphFocus(textRef);
  const count = visual?.items?.length || 0;
  const [step, setStep] = useChapterStep({ wide, focus, count, visualRef });
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 85%', 'end 40%'] });
  const immersive = wide && count > 0;
  // Stable renderers so paragraphs keep their DOM nodes (and lit state) across re-renders.
  const components = useMemo(() => ({
    a: ({ href, children }) => {
      const match = /^#g-(\d+)$/.exec(href || '');
      if (match && glossary[match[1]]) return <GlossaryTerm entry={glossary[match[1]]}>{children}</GlossaryTerm>;
      return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    },
    p: ({ children }) => <p data-beat="">{children}</p>,
  }), [glossary]);
  const [lead, ...rest] = (body || '').split(/\n\s*\n/);
  const visualCard = count > 0 && (
    <SectionVisual visual={visual} image={image} step={step} onStep={setStep} progress={scrollYProgress} phrase={focus.phrase} index={index} total={total} onJump={onJump} language={language} />
  );

  return (
    <section id={id} ref={sectionRef} className={`chapter ${immersive ? 'is-immersive' : ''}`}>
      <motion.header initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7 }} className="chapter-head">
        <span className="chapter-num" aria-hidden="true">{pad(index + 1)}</span>
        <h2 className="chapter-title">{heading}</h2>
      </motion.header>
      <div className={immersive ? 'chapter-grid' : ''}>
        <div ref={textRef} className="chapter-text lesson-sec-body prose-emunah">
          <motion.span className="chapter-thread" style={{ scaleY: scrollYProgress }} aria-hidden="true" />
          {immersive || !visualCard ? <ReactMarkdown components={components}>{body}</ReactMarkdown> : (
            <>
              <ReactMarkdown components={components}>{lead}</ReactMarkdown>
              <div ref={visualRef} className="my-7">{visualCard}</div>
              <ReactMarkdown components={components}>{rest.join('\n\n')}</ReactMarkdown>
            </>
          )}
        </div>
        {immersive && <div className="chapter-aside"><div ref={visualRef} className="chapter-sticky">{visualCard}</div></div>}
      </div>
    </section>
  );
}