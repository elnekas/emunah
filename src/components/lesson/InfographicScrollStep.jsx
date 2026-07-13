import React from 'react';
import { motion } from 'framer-motion';

export default function InfographicScrollStep({ block, index, active, onActivate }) {
  return (
    <motion.button
      onViewportEnter={() => onActivate(index)}
      viewport={{ amount: .7 }}
      onClick={() => onActivate(index)}
      animate={{ opacity: active ? 1 : .42, x: active ? 0 : 8 }}
      className="flex min-h-[44vh] w-full items-center py-8 text-left"
    >
      <span className={`mr-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${active ? 'bg-ig-gold text-white' : 'border border-ig-bdr2 bg-ig-bg2 text-ig-tx3'}`}>{index + 1}</span>
      <span><span className="text-[9px] font-bold uppercase tracking-[.16em] text-ig-gold">{block.role?.replaceAll('_', ' ') || 'Argument step'}</span><strong className="mt-1 block font-heading text-xl leading-tight text-ig-tx">{block.heading}</strong></span>
    </motion.button>
  );
}