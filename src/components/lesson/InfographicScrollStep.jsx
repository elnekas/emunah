import React from 'react';
import { motion } from 'framer-motion';

export default function InfographicScrollStep({ block, index, active, onActivate }) {
  return (
    <motion.button
      onViewportEnter={() => onActivate(index)}
      viewport={{ amount: .65 }}
      onClick={() => onActivate(index)}
      animate={{ opacity: active ? 1 : .28 }}
      transition={{ duration: .35 }}
      className="relative flex min-h-[72vh] w-full items-center border-l border-ig-bdr2 pl-7 text-left"
    >
      <span className={`absolute -left-[5px] h-[9px] w-[9px] rounded-full transition-all ${active ? 'scale-150 bg-ig-gold shadow-lg' : 'bg-ig-bdr2'}`} />
      <span><span className="font-mono text-[9px] tracking-[.2em] text-ig-gold">SCENE {String(index + 1).padStart(2, '0')}</span><strong className="mt-3 block font-heading text-2xl font-semibold leading-tight text-ig-tx">{block.heading}</strong><span className="mt-3 block text-xs leading-5 text-ig-tx2">{block.body}</span></span>
    </motion.button>
  );
}