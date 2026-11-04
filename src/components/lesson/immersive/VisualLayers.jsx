import React from 'react';
import { motion } from 'framer-motion';
import { spring } from '@/components/lesson/immersive/motion';

// Nested rings, innermost first: each ring is revealed outward as the reader moves through the idea.
export default function VisualLayers({ v, step, onStep }) {
  const n = v.items.length;
  return (
    <div className="relative mx-auto h-[226px] w-[226px] max-w-full">
      {v.items.map((it, i) => {
        const size = n > 1 ? 44 + (i * 56) / (n - 1) : 100;
        const lit = i <= step;
        return (
          <motion.button
            key={i} type="button" onClick={() => onStep(i)} aria-label={it.label}
            initial={false} animate={{ scale: lit ? 1 : 0.88, opacity: lit ? 1 : 0.3 }} transition={spring}
            style={{ width: `${size}%`, height: `${size}%`, left: `${(100 - size) / 2}%`, top: `${(100 - size) / 2}%`, zIndex: n - i }}
            className={`absolute rounded-full border transition-colors duration-500 ${i === step ? 'border-ig-gold bg-ig-gold/10 shadow-[0_0_40px_hsl(var(--ig-gold)/0.25)]' : 'border-ig-bdr2 bg-ig-bg2/50'}`}
          >
            <span className={`absolute inset-x-2 top-1.5 text-center text-[9.5px] font-bold uppercase leading-tight tracking-wider ${i === step ? 'text-ig-gold' : 'text-ig-tx3'}`}>{it.label}</span>
          </motion.button>
        );
      })}
      {v.center && (
        <div className="pointer-events-none absolute left-[36%] top-[42%] z-20 flex h-[24%] w-[28%] items-center justify-center rounded-full bg-ig-gold text-center font-heading text-[11px] leading-tight text-ig-bg2 shadow-lg">
          <span className="px-1">{v.center}</span>
        </div>
      )}
    </div>
  );
}