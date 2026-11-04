import React from 'react';
import { AnimatePresence, motion, useReducedMotion, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';
import VisualDiagram from '@/components/lesson/immersive/VisualDiagram';
import VisualDetail from '@/components/lesson/immersive/VisualDetail';
import { ease, pad } from '@/components/lesson/immersive/motion';

export default function SectionVisual({ visual, image, step, onStep, progress, phrase, index, total, onJump, language }) {
  const reduced = useReducedMotion();
  const scale = useTransform(progress, [0, 1], reduced ? [1.05, 1.05] : [1.25, 1.03]);
  const y = useTransform(progress, [0, 1], reduced ? ['0%', '0%'] : ['-9%', '9%']);
  const es = language === 'es';
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease }} className="visual-card">
      {image && (
        <div className="visual-image">
          <motion.div style={{ scale, y }} className="absolute inset-0">
            <Image src={image} alt="" className="h-full w-full" focalPointX={index % 2 ? 0.7 : 0.3} focalPointY={0.5} />
          </motion.div>
          <div className="visual-image-fade" />
          <AnimatePresence mode="wait">
            {phrase && <motion.p key={phrase} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease }} className="visual-phrase">“{phrase}”</motion.p>}
          </AnimatePresence>
        </div>
      )}
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="lesson-kicker">{es ? 'Capítulo' : 'Chapter'} {pad(index + 1)} / {pad(total)}</p>
          <div className="flex flex-wrap justify-end gap-1">
            {Array.from({ length: total }).map((_, k) => (
              <button key={k} type="button" onClick={() => onJump(k)} aria-label={`${es ? 'Ir al capítulo' : 'Go to chapter'} ${k + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${k === index ? 'w-5 bg-ig-gold' : 'w-1.5 bg-ig-bdr2 hover:bg-ig-gold/50'}`} />
            ))}
          </div>
        </div>
        <h3 className="mt-1.5 font-heading text-xl font-semibold leading-tight text-ig-tx">{visual.title}</h3>
        <p className="mt-0.5 text-[11px] text-ig-tx3">{visual.prompt}</p>
      </div>
      <VisualDiagram visual={visual} step={step} onStep={onStep} />
      <VisualDetail visual={visual} step={step} onStep={onStep} language={language} />
    </motion.div>
  );
}