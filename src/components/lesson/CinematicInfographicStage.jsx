import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';

const roleLabel = (role) => role?.replaceAll('_', ' ') || 'Argument step';

export default function CinematicInfographicStage({ value, activeIndex, onSelect }) {
  const reducedMotion = useReducedMotion();
  const blocks = value.blocks;
  if (!blocks.length) return null;
  const active = blocks[activeIndex] || blocks[0];
  const images = blocks.filter((block) => block.image_url).map((block) => block.image_url);
  const imageIndex = blocks.length > 1 ? Math.round((activeIndex / (blocks.length - 1)) * Math.max(images.length - 1, 0)) : 0;
  const activeImage = active.image_url || images[imageIndex];
  return (
    <div className="relative flex h-[min(720px,calc(100svh-82px))] min-h-[380px] flex-col overflow-hidden rounded-[28px] bg-ig-tx shadow-2xl">
      <AnimatePresence mode="sync">{activeImage && <motion.div key={activeImage} initial={{ opacity: 0 }} animate={{ opacity: .62 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .8 }} className="absolute inset-0"><Image src={activeImage} alt="" className="h-full w-full" /></motion.div>}</AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-ig-tx via-ig-tx/80 to-ig-tx/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-ig-tx via-transparent to-ig-tx/50" />
      <motion.div animate={reducedMotion ? {} : { x: [-20, 30, -20], y: [0, -24, 0] }} transition={{ duration: 16, repeat: Infinity }} className="absolute -right-20 top-20 h-72 w-72 rounded-full bg-ig-gold/20 blur-3xl" />
      <header className="relative z-20 mx-6 mt-6 flex shrink-0 items-start justify-between gap-4 border-b border-ig-bg2/15 pb-4">
        <div><p className="text-[9px] font-bold uppercase tracking-[.25em] text-ig-gold-l">Visual argument</p><h2 className="mt-1 font-heading text-xl text-ig-bg2">{value.title || 'The flow of the argument'}</h2></div>
        <p className="font-mono text-[10px] tracking-widest text-ig-bg2/55">{String(activeIndex + 1).padStart(2, '0')} / {String(blocks.length).padStart(2, '0')}</p>
      </header>
      <AnimatePresence mode="wait"><motion.article key={activeIndex} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: reducedMotion ? 0 : .35, ease: [0.22, 1, 0.36, 1] }} className="relative z-20 my-6 min-h-0 flex-1 overflow-y-auto px-6">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-ig-gold-l">{roleLabel(active.role)}</p>
        <h3 className="mt-4 font-heading text-3xl font-semibold leading-tight text-ig-bg2">{active.heading}</h3>
        <p className="mt-5 max-w-lg text-sm leading-7 text-ig-bg2/75">{active.body}</p>
        {active.relation_to_next && <p className="mt-5 max-w-md border-l border-ig-gold pl-4 text-xs font-semibold leading-5 text-ig-bg2">{active.relation_to_next}</p>}
      </motion.article></AnimatePresence>
      <nav className="relative z-30 mx-6 mb-4 flex shrink-0 items-center gap-2 overflow-x-auto" aria-label="Infographic scenes">
        {blocks.map((block, index) => <button key={block.id || index} onClick={() => onSelect(index)} aria-label={`Scene ${index + 1}: ${block.heading}`} aria-current={index === activeIndex ? 'step' : undefined} className="group min-w-7 flex-1 py-3"><span className={`block h-px transition-all ${index <= activeIndex ? 'bg-ig-gold-l' : 'bg-ig-bg2/25'}`} /><span className={`mt-2 block text-left font-mono text-[8px] ${index === activeIndex ? 'text-ig-bg2' : 'text-ig-bg2/35'}`}>{String(index + 1).padStart(2, '0')}</span></button>)}
      </nav>
    </div>
  );
}