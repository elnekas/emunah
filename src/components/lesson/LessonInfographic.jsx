import React from 'react';
import { motion } from 'framer-motion';
import ArgumentFlowNode from '@/components/lesson/ArgumentFlowNode';

export default function LessonInfographic({ value }) {
  if (!value?.blocks?.length) return null;
  return (
    <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="relative mb-8 overflow-hidden rounded-[1.25rem] border border-ig-bdr bg-ig-bg shadow-sm">
      <motion.div animate={{ x: [0, 55, -18, 0], y: [0, -32, 24, 0], scale: [1, 1.25, 0.9, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} className="absolute -right-16 top-20 h-52 w-52 rounded-full bg-ig-gold opacity-20 blur-3xl" />
      <motion.div animate={{ x: [0, -35, 18, 0], y: [0, 40, -12, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} className="absolute -left-20 bottom-32 h-44 w-44 rounded-full bg-ig-gold opacity-10 blur-3xl" />
      <motion.header initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true }} className="relative border-b border-ig-bdr bg-ig-bg4 px-6 py-10 text-center md:px-12">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ig-gold">The flow of the argument</p>
        <h2 className="font-heading text-3xl font-semibold text-ig-tx md:text-4xl">{value.title}</h2>
        {value.subtitle && <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ig-tx2">{value.subtitle}</p>}
      </motion.header>
      <div className="relative space-y-8 px-5 py-10 md:space-y-12 md:px-10 md:py-14">
        <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} animate={{ opacity: [0.25, 0.85, 0.25] }} viewport={{ once: true }} transition={{ scaleY: { duration: 1.5, ease: 'easeInOut' }, opacity: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } }} className="absolute bottom-12 left-1/2 top-12 hidden w-1 origin-top rounded-full bg-ig-gold md:block" />
        {value.blocks.map((block, index) => <ArgumentFlowNode key={block.id || index} block={block} index={index} />)}
      </div>
    </motion.section>
  );
}