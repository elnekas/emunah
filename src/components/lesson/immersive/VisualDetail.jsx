import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pad } from '@/components/lesson/immersive/motion';

export default function VisualDetail({ visual, step, onStep, language }) {
  const n = visual.items.length;
  const item = visual.items[step];
  const es = language === 'es';
  return (
    <div className="border-t border-ig-bdr px-5 pb-4 pt-3">
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
          <p className="font-mono text-[10px] tracking-widest text-ig-gold">{pad(step + 1)} / {pad(n)} · {item?.label}</p>
          <p className="mt-1.5 text-[13px] leading-6 text-ig-tx2">{item?.detail}</p>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {step === n - 1 && visual.insight && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden border-l-2 border-ig-gold pl-3 font-heading text-[15px] italic leading-snug text-ig-tx">
            {visual.insight}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className="visual-nav" disabled={step === 0} onClick={() => onStep(step - 1)} aria-label={es ? 'Anterior' : 'Previous'}><ChevronLeft className="h-4 w-4" /></button>
        <span className="text-center text-[10px] text-ig-tx3">{es ? 'Desplázate o toca para explorar' : 'Scroll or tap to explore'}</span>
        <button type="button" className="visual-nav" disabled={step >= n - 1} onClick={() => onStep(step + 1)} aria-label={es ? 'Siguiente' : 'Next'}><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}