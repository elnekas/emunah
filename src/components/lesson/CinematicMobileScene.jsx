import React from 'react';
import { Image } from '@/components/ui/image';

export default function CinematicMobileScene({ block, index }) {
  return (
    <article className="relative min-h-[520px] overflow-hidden rounded-2xl bg-ig-tx">
      {block.image_url && <Image src={block.image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />}
      <div className="absolute inset-0 bg-gradient-to-t from-ig-tx via-ig-tx/70 to-ig-tx/20" />
      <div className="relative z-10 p-7 pt-32">
        <p className="font-mono text-[9px] tracking-[.22em] text-ig-gold-l">SCENE {String(index + 1).padStart(2, '0')}</p>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[.18em] text-ig-gold-l">{block.role?.replaceAll('_', ' ') || 'Argument step'}</p>
        <h3 className="mt-3 font-heading text-4xl font-semibold leading-none text-ig-bg2">{block.heading}</h3>
        <p className="mt-4 text-sm leading-6 text-ig-bg2/75">{block.body}</p>
        {block.relation_to_next && <p className="mt-5 border-l border-ig-gold pl-4 text-xs font-semibold leading-5 text-ig-bg2">{block.relation_to_next}</p>}
      </div>
    </article>
  );
}