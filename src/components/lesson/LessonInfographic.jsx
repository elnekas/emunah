import React, { useState } from 'react';
import GuidedFocusMap from '@/components/lesson/GuidedFocusMap';
import InfographicScrollStep from '@/components/lesson/InfographicScrollStep';

export default function LessonInfographic({ value }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!value?.blocks?.length) return null;
  const blocks = value.blocks.slice(0, 10);

  return (
    <section className="mb-10">
      <div className="mb-6 md:hidden">
        <h2 className="font-heading text-3xl font-semibold text-ig-tx">{value.title || 'The flow of the argument'}</h2>
        {value.subtitle && <p className="mt-2 text-sm leading-6 text-ig-tx2">{value.subtitle}</p>}
      </div>
      <div className="hidden gap-8 md:grid md:grid-cols-[minmax(0,1fr)_220px]">
        <div className="sticky top-20 h-fit"><GuidedFocusMap value={{ ...value, blocks }} activeIndex={activeIndex} onSelect={setActiveIndex} /></div>
        <div>{blocks.map((block, index) => <InfographicScrollStep key={block.id || index} block={block} index={index} active={index === activeIndex} onActivate={setActiveIndex} />)}</div>
      </div>
      <div className="space-y-4 md:hidden">{blocks.map((block, index) => <article key={block.id || index} className="rounded-xl border border-ig-bdr bg-ig-bg2 p-5">{block.image_url && <img src={block.image_url} alt="" className="mb-4 h-44 w-full rounded-lg object-cover" />}<p className="text-[10px] font-bold uppercase tracking-wider text-ig-gold">{block.role || `Step ${index + 1}`}</p><h3 className="mt-1 font-heading text-xl font-semibold text-ig-tx">{block.heading}</h3><p className="mt-2 text-sm leading-6 text-ig-tx2">{block.body}</p></article>)}</div>
    </section>
  );
}