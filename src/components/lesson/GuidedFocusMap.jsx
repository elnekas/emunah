import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const label = (role, index) => role?.replaceAll('_', ' ') || `Step ${index + 1}`;
const point = (index, total) => {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return { x: 50 + Math.cos(angle) * 40, y: 50 + Math.sin(angle) * 39 };
};

export default function GuidedFocusMap({ value, activeIndex, onSelect }) {
  const blocks = value.blocks.slice(0, 10);
  const active = blocks[activeIndex] || blocks[0];
  return (
    <div className="grid overflow-hidden rounded-2xl border border-ig-bdr bg-ig-bg2 shadow-xl lg:grid-cols-[1.15fr_.85fr]">
      <div className="relative min-h-[500px] bg-ig-bg p-6">
        <div className="absolute left-6 top-5 z-20"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-ig-gold">Argument map</p><h2 className="mt-1 font-heading text-2xl font-semibold text-ig-tx">{value.title || 'The flow of the argument'}</h2></div>
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          {blocks.map((_, index) => { const p = point(index, blocks.length); return <motion.line key={index} x1="50%" y1="53%" x2={`${p.x}%`} y2={`${p.y}%`} stroke="hsl(var(--ig-gold))" strokeWidth={index <= activeIndex ? 2 : 1} animate={{ opacity: index <= activeIndex ? .42 : .1 }} />; })}
        </svg>
        <div className="absolute left-1/2 top-[53%] z-10 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-ig-gold/30 bg-ig-bg2 p-4 text-center shadow-lg">
          <span className="text-[9px] font-bold uppercase tracking-widest text-ig-gold">Central thesis</span><span className="mt-2 font-heading text-lg font-semibold leading-tight text-ig-tx">{active.heading}</span>
        </div>
        {blocks.map((block, index) => { const p = point(index, blocks.length); const selected = index === activeIndex; return <button key={block.id || index} onClick={() => onSelect(index)} className={`absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition-all ${selected ? 'scale-110' : 'opacity-55 hover:opacity-100'}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}><span className={`flex h-11 w-11 items-center justify-center rounded-full border-4 border-ig-bg text-xs font-bold shadow-md ${selected ? 'bg-ig-gold text-white' : 'bg-ig-bg2 text-ig-tx'}`}>{index + 1}</span><span className="max-w-20 text-center text-[9px] font-bold uppercase leading-tight tracking-wide text-ig-tx">{label(block.role, index)}</span></button>; })}
      </div>
      <AnimatePresence mode="wait"><motion.article key={activeIndex} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .35 }} className="flex min-h-[500px] flex-col bg-ig-bg2">
        {active.image_url && <img src={active.image_url} alt="" className="h-52 w-full object-cover" />}
        <div className="flex flex-1 flex-col justify-center p-8"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-ig-gold">{label(active.role, activeIndex)}</p><h3 className="mt-3 font-heading text-3xl font-semibold leading-tight text-ig-tx">{active.heading}</h3><p className="mt-4 text-sm leading-7 text-ig-tx2">{active.body}</p>{active.relation_to_next && <p className="mt-6 border-l-2 border-ig-gold pl-4 text-xs font-semibold leading-5 text-ig-tx">Therefore: {active.relation_to_next}</p>}</div>
      </motion.article></AnimatePresence>
    </div>
  );
}