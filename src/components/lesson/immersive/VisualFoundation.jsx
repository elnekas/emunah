import React from 'react';
import { motion } from 'framer-motion';
import { spring } from '@/components/lesson/immersive/motion';

// What rests on what: each stone is set in place from the base upward until the top is supported.
export default function VisualFoundation({ v, step, onStep }) {
  const n = v.items.length;
  const complete = step >= n - 1;
  return (
    <div className="flex h-full flex-col-reverse items-center justify-start gap-1.5 pb-1">
      {v.items.map((it, i) => {
        const placed = i <= step;
        return (
          <motion.button
            key={i} type="button" onClick={() => onStep(i)} initial={false}
            animate={{ y: placed ? 0 : -6, opacity: placed ? 1 : 0.4 }} transition={spring}
            style={{ width: `${100 - i * (42 / Math.max(n - 1, 1))}%` }}
            className={`rounded-md border px-3 py-2 text-xs font-semibold leading-tight transition-colors duration-500 ${i === step ? 'border-ig-gold bg-ig-gold text-ig-bg2 shadow-md' : placed ? 'border-ig-gold/40 bg-ig-gold/10 text-ig-tx' : 'border-dashed border-ig-bdr2 text-ig-tx3'}`}
          >
            {it.label}
          </motion.button>
        );
      })}
      {v.center && (
        <motion.div animate={{ opacity: complete ? 1 : 0.25, scale: complete ? 1 : 0.9, y: complete ? 0 : 6 }} transition={spring} className="mb-2.5 rounded-full border border-ig-gold px-3 py-1 text-center font-heading text-sm leading-tight text-ig-gold">
          {v.center}
        </motion.div>
      )}
    </div>
  );
}