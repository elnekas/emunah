import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';

import { sceneRole } from '@/lib/infographic-scene-copy';

export default function CinematicMobileScene({ block, index, language = 'en' }) {
  const reduce = useReducedMotion();
  return (
    <motion.article initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }} className="lesson-atlas-mobile-scene overflow-hidden rounded-2xl border border-ig-bdr bg-ig-bg2 shadow-[0_20px_50px_-30px_rgba(20,30,80,.4)]">
      {block.image_url && (
        <div className="relative aspect-[16/9] overflow-hidden bg-ig-bg4">
          <motion.div initial={reduce ? false : { scale: 1.035 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
            <Image src={block.image_url} alt="" className="h-full w-full" />
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ig-bg2 to-transparent" />
        </div>
      )}
      <div className="lesson-atlas-mobile-copy relative px-5 py-6">
        <p className="lesson-atlas-mobile-kicker"><b aria-hidden="true">{String(index + 1).padStart(2, '0')}</b><span>{sceneRole(block.role, language)}</span></p>
        <h3 className="mt-3 font-heading text-3xl font-semibold leading-tight text-ig-tx">{block.heading}</h3>
        <p className="mt-3 text-base leading-7 text-ig-tx2">{block.body}</p>
        {block.relation_to_next && <p className="lesson-atlas-relation mt-5 text-sm leading-6 text-ig-tx">{block.relation_to_next}</p>}
      </div>
    </motion.article>
  );
}