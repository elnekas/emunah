import React from 'react';
import { motion } from 'framer-motion';

const roleLabels = {
  opening: 'Opening question',
  premise: 'Premise',
  development: 'Development',
  tension: 'Tension',
  bridge: 'Logical bridge',
  resolution: 'Resolution',
  takeaway: 'Takeaway',
};

export default function ArgumentFlowNode({ block, index }) {
  const isEven = index % 2 === 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 42, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.22 }}
      transition={{ duration: 0.62, delay: Math.min(index * 0.06, 0.3) }}
      className="relative grid items-center gap-5 md:grid-cols-[1fr_72px_1fr]"
    >
      <div className={`overflow-hidden rounded-2xl border border-ig-bdr bg-ig-bg2 shadow-sm transition-transform duration-500 hover:-translate-y-1 hover:shadow-lg ${isEven ? 'md:col-start-1' : 'md:col-start-3'}`}>
        {block.image_url && (
          <motion.img whileHover={{ scale: 1.035 }} transition={{ duration: 0.5 }} src={block.image_url} alt={block.heading || ''} className="aspect-[4/3] w-full object-cover" />
        )}
        <div className="p-5 md:p-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ig-gold">{roleLabels[block.role] || 'Argument step'}</p>
          <h3 className="mt-2 font-heading text-2xl font-semibold leading-tight text-ig-tx">{block.heading}</h3>
          {block.body && <p className="mt-3 text-sm leading-6 text-ig-tx2">{block.body}</p>}
          {block.relation_to_next && <p className="mt-4 border-l-2 border-ig-gold pl-3 text-xs italic leading-5 text-ig-tx3">Therefore: {block.relation_to_next}</p>}
        </div>
      </div>
      <motion.div whileInView={{ scale: [0.8, 1.12, 1] }} viewport={{ once: true }} className="absolute left-1/2 top-0 z-10 hidden h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-ig-bg bg-ig-gold font-heading text-lg font-semibold text-white shadow-md md:flex">
        {String(index + 1).padStart(2, '0')}
      </motion.div>
    </motion.article>
  );
}