import React from 'react';
import { motion } from 'framer-motion';
import { spring } from '@/components/lesson/immersive/motion';

// Two poles on a balance: the beam leans toward whichever side the reader is weighing.
export default function VisualContrast({ v, step, onStep }) {
  const sides = v.items.map((_, i) => (v.sides?.[i] === 'a' || v.sides?.[i] === 'b' ? v.sides[i] : i % 2 ? 'b' : 'a'));
  const leaning = sides[step];
  return (
    <div className="flex h-full flex-col">
      <div className="mx-auto mb-3 mt-1 w-[82%]">
        <motion.div animate={{ rotate: leaning === 'a' ? -5 : 5 }} transition={spring} className="h-[3px] rounded-full bg-ig-gold" />
        <div className="mx-auto h-0 w-0 border-x-[9px] border-b-[12px] border-x-transparent border-b-ig-gold" />
        {v.center && <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ig-tx3">{v.center}</p>}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
        {['a', 'b'].map((side, k) => (
          <div key={side} className={`overflow-hidden rounded-xl p-2.5 transition-colors duration-500 ${leaning === side ? 'bg-ig-gold/10' : 'bg-ig-bg3'}`}>
            <p className="mb-2 text-[10px] font-bold uppercase leading-tight tracking-wider text-ig-gold">{v.poles?.[k] || (k ? 'B' : 'A')}</p>
            {v.items.map((it, i) => sides[i] === side && (
              <motion.button key={i} type="button" onClick={() => onStep(i)} initial={false} animate={{ opacity: i <= step ? 1 : 0.3, y: i <= step ? 0 : 6 }} transition={spring} className={`mb-1.5 block w-full rounded-lg border px-2 py-1.5 text-left text-xs leading-snug ${i === step ? 'border-ig-gold bg-ig-bg2 font-semibold text-ig-tx shadow-sm' : 'border-ig-bdr bg-ig-bg2/60 text-ig-tx2'}`}>
                {it.label}
              </motion.button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}