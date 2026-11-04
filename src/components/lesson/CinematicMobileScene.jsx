import React from 'react';
import { motion } from 'framer-motion';
import { Image } from '@/components/ui/image';

export default function CinematicMobileScene({ block, index }) {
  return (
    <motion.article initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden rounded-2xl border border-ig-bdr bg-ig-bg2 shadow-[0_20px_50px_-30px_rgba(20,30,80,.4)]">
      {block.image_url && (
        <div className="relative h-56 overflow-hidden bg-ig-bg4">
          <motion.div initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
            <Image src={block.image_url} alt="" className="h-full w-full" />
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ig-bg2 to-transparent" />
        </div>
      )}
      <div className="relative px-6 pb-7 pt-2">
        <p className="font-mono text-[9px] tracking-[.22em] text-ig-gold">SCENE {String(index + 1).padStart(2, '0')} · {block.role?.replaceAll('_', ' ') || 'Argument step'}</p>
        <h3 className="mt-3 font-heading text-3xl font-semibold leading-tight text-ig-tx">{block.heading}</h3>
        <p className="mt-3 text-sm leading-6 text-ig-tx2">{block.body}</p>
        {block.relation_to_next && <p className="mt-5 border-l-2 border-ig-gold pl-4 text-xs font-semibold leading-5 text-ig-tx">{block.relation_to_next}</p>}
      </div>
    </motion.article>
  );
}