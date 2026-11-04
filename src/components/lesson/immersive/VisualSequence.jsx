import React from 'react';
import { motion } from 'framer-motion';
import { spring } from '@/components/lesson/immersive/motion';

export default function VisualSequence({ v, step, onStep }) {
  const n = v.items.length;
  return (
    <div className="relative flex h-full flex-col justify-between py-1 pl-1">
      <span className="absolute bottom-4 left-[19px] top-4 w-px bg-ig-bdr2" />
      <motion.span className="absolute left-[19px] top-4 w-px origin-top bg-ig-gold" style={{ height: 'calc(100% - 32px)' }} animate={{ scaleY: n > 1 ? step / (n - 1) : 1 }} transition={spring} />
      {v.items.map((it, i) => (
        <button key={i} type="button" onClick={() => onStep(i)} className="relative z-10 flex items-center gap-3 text-left">
          <motion.span animate={{ scale: i === step ? 1.18 : 1 }} transition={spring} className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors duration-500 ${i <= step ? 'border-ig-gold bg-ig-gold text-ig-bg2' : 'border-ig-bdr2 bg-ig-bg2 text-ig-tx3'}`}>{i + 1}</motion.span>
          <motion.span animate={{ x: i === step ? 6 : 0, opacity: i <= step ? 1 : 0.45 }} transition={spring} className={`text-sm leading-tight ${i === step ? 'font-semibold text-ig-tx' : 'text-ig-tx2'}`}>{it.label}</motion.span>
        </button>
      ))}
    </div>
  );
}