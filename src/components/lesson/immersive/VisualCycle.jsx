import React from 'react';
import { motion } from 'framer-motion';
import { spring } from '@/components/lesson/immersive/motion';

// Ideas orbiting one source: the orbit turns so the idea being read rises to the top, linked to the hub.
export default function VisualCycle({ v, step, onStep }) {
  const n = v.items.length;
  const rot = -(360 / n) * step;
  return (
    <div className="relative mx-auto h-[226px] w-[226px] max-w-full">
      <motion.div className="absolute inset-[14%] rounded-full border border-dashed border-ig-gold/50" animate={{ rotate: rot }} transition={spring} />
      <span className="absolute left-1/2 top-[16%] h-[34%] w-px bg-gradient-to-b from-ig-gold to-transparent" />
      <motion.div className="absolute inset-0" animate={{ rotate: rot }} transition={spring}>
        {v.items.map((it, i) => {
          const a = (i / n) * 2 * Math.PI - Math.PI / 2;
          return (
            <motion.button key={i} type="button" onClick={() => onStep(i)} className="absolute h-0 w-0" style={{ left: `${50 + 36 * Math.cos(a)}%`, top: `${50 + 36 * Math.sin(a)}%` }} animate={{ rotate: -rot }} transition={spring}>
              <span className={`absolute left-0 top-0 block w-max max-w-[96px] -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 text-center text-[10.5px] font-semibold leading-tight transition-colors duration-500 ${i === step ? 'border-ig-gold bg-ig-gold text-ig-bg2 shadow-lg' : 'border-ig-bdr2 bg-ig-bg2 text-ig-tx2'}`}>{it.label}</span>
            </motion.button>
          );
        })}
      </motion.div>
      <div className="absolute inset-[33%] flex items-center justify-center rounded-full border border-ig-gold/40 bg-ig-gold/10 p-2 text-center font-heading text-[12px] leading-tight text-ig-tx">
        {v.center || v.title}
      </div>
    </div>
  );
}