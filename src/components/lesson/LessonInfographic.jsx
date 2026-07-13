import React, { useState } from 'react';
import CinematicInfographicStage from '@/components/lesson/CinematicInfographicStage';
import CinematicMobileScene from '@/components/lesson/CinematicMobileScene';
import InfographicScrollStep from '@/components/lesson/InfographicScrollStep';

export default function LessonInfographic({ value }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!value?.blocks?.length) return null;
  const blocks = value.blocks.slice(0, 10);

  return (
    <section className="mb-16 mt-10">
      <header className="mb-10 max-w-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-ig-gold">A visual argument</p>
        <h2 className="mt-3 font-heading text-4xl font-semibold leading-none text-ig-tx md:text-5xl">{value.title || 'The flow of the argument'}</h2>
        {value.subtitle && <p className="mt-4 max-w-xl text-sm leading-7 text-ig-tx2">{value.subtitle}</p>}
      </header>
      <div className="hidden gap-10 md:grid md:grid-cols-[minmax(0,1fr)_260px]">
        <div className="sticky top-[68px] h-fit"><CinematicInfographicStage value={{ ...value, blocks }} activeIndex={activeIndex} onSelect={setActiveIndex} /></div>
        <div>{blocks.map((block, index) => <InfographicScrollStep key={block.id || index} block={block} index={index} active={index === activeIndex} onActivate={setActiveIndex} />)}</div>
      </div>
      <div className="space-y-5 md:hidden">{blocks.map((block, index) => <CinematicMobileScene key={block.id || index} block={block} index={index} />)}</div>
    </section>
  );
}