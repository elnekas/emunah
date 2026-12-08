import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';

import { sceneRole } from '@/lib/infographic-scene-copy';
const ease = [0.22, 1, 0.36, 1];

export default function CinematicInfographicStage({ value, activeIndex, onSelect, language = 'en' }) {
  const reducedMotion = useReducedMotion();
  const blocks = value.blocks;
  if (!blocks.length) return null;
  const active = blocks[activeIndex] || blocks[0];
  const activeImage = active.image_url;
  const es = language === 'es';
  return (
    <div className="lesson-atlas-stage relative flex h-[min(660px,calc(100svh-100px))] min-h-[440px] flex-col overflow-hidden rounded-[28px] border border-ig-bdr bg-ig-bg2 shadow-[0_30px_80px_-40px_rgba(20,30,80,.45)]">
      <div className={`lesson-atlas-art relative shrink-0 overflow-hidden bg-ig-bg4 ${activeImage ? 'h-[46%]' : 'h-24'}`}>
        <AnimatePresence mode="sync">{activeImage && <motion.div key={activeImage} initial={{ opacity: 0, scale: 1.14 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 1.4, ease }} className="absolute inset-0"><Image src={activeImage} alt="" className="h-full w-full" /></motion.div>}</AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ig-bg2 to-transparent" />
        {!activeImage && <span className="lesson-atlas-art-index" aria-hidden="true">{String(activeIndex + 1).padStart(2, '0')}</span>}
        <header className="absolute inset-x-5 top-5 z-10 flex items-start justify-between gap-4">
          <p className="rounded-full bg-ig-bg2/85 px-3 py-1.5 font-heading text-sm text-ig-tx shadow-sm backdrop-blur">{value.title || (es ? 'El recorrido del argumento' : 'The flow of the argument')}</p>
          <p className="rounded-full bg-ig-bg2/85 px-3 py-1.5 font-mono text-[10px] tracking-widest text-ig-tx2 shadow-sm backdrop-blur">{String(activeIndex + 1).padStart(2, '0')} / {String(blocks.length).padStart(2, '0')}</p>
        </header>
      </div>
      <AnimatePresence mode="wait"><motion.article key={activeIndex} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: reducedMotion ? 0 : .45, ease }} className="lesson-atlas-stage-copy relative z-10 min-h-0 flex-1 overflow-y-auto px-7">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-ig-gold">{sceneRole(active.role, language)}</p>
        <h3 className="mt-2 font-heading text-3xl font-semibold leading-tight text-ig-tx">{active.heading}</h3>
        <p className="mt-4 max-w-xl text-base leading-7 text-ig-tx2">{active.body}</p>
        {active.relation_to_next && <p className="lesson-atlas-relation mt-5 max-w-md text-sm leading-6 text-ig-tx">{active.relation_to_next}</p>}
      </motion.article></AnimatePresence>
      <nav className="relative z-30 mx-7 mb-4 flex shrink-0 items-center gap-2 overflow-x-auto" aria-label={es ? 'Escenas de la infografía' : 'Infographic scenes'}>
        {blocks.map((block, index) => <button key={block.id || index} onClick={() => onSelect(index)} aria-label={`${es ? 'Escena' : 'Scene'} ${index + 1}: ${block.heading}`} aria-current={index === activeIndex ? 'step' : undefined} className="lesson-atlas-stage-button group min-w-9 flex-1 py-3"><span className={`block h-[2px] rounded-full transition-all duration-500 ${index <= activeIndex ? 'bg-ig-gold' : 'bg-ig-bdr2'}`} /><span className={`mt-2 block text-left font-mono text-[8px] ${index === activeIndex ? 'text-ig-tx' : 'text-ig-tx3'}`}>{String(index + 1).padStart(2, '0')}</span></button>)}
      </nav>
    </div>
  );
}