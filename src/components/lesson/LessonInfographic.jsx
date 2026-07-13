import React from 'react';

export default function LessonInfographic({ value }) {
  if (!value?.blocks?.length) return null;
  return (
    <section className="mb-8 overflow-hidden rounded-[1.25rem] border border-ig-bdr bg-ig-bg2 shadow-sm">
      <header className="border-b border-ig-bdr bg-ig-bg4 px-6 py-7 text-center">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ig-gold">Lesson at a glance</p>
        <h2 className="font-heading text-3xl font-semibold text-ig-tx">{value.title}</h2>
        {value.subtitle && <p className="mx-auto mt-2 max-w-2xl text-sm text-ig-tx2">{value.subtitle}</p>}
      </header>
      <div className="grid gap-px bg-ig-bdr md:grid-cols-2">
        {value.blocks.map((block, index) => (
          <article key={block.id || index} className="bg-ig-bg2 p-6">
            {block.image_url && <img src={block.image_url} alt={block.heading || ''} className="mb-4 aspect-[4/3] w-full rounded-lg object-cover" />}
            <span className="text-[10px] font-bold tracking-[0.16em] text-ig-gold">{String(index + 1).padStart(2, '0')}</span>
            <h3 className="mt-2 font-heading text-xl font-semibold text-ig-tx">{block.heading}</h3>
            {block.body && <p className="mt-2 text-sm leading-6 text-ig-tx2">{block.body}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}