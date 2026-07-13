import React from 'react';
import { motion } from 'framer-motion';
import ArgumentFlowNode from '@/components/lesson/ArgumentFlowNode';

export default function LessonInfographic({ value }) {
  if (!value?.blocks?.length) return null;
  return (
    <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="relative mb-8 overflow-hidden rounded-[1.25rem] border border-ig-bdr bg-ig-bg shadow-sm">
      <motion.div animate={{ x: [0, 24, 0], y: [0, -18, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} className="absolute -right-16 top-20 h-52 w-52 rounded-full bg-ig-gold opacity-10 blur-3xl" />
      <motion.header initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true }} className="relative border-b border-ig-bdr bg-ig-bg4 px-6 py-10 text-center md:px-12">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-ig-gold">The flow of the argument</p>
        <h2 className="font-heading text-3xl font-semibold text-ig-tx md:text-4xl">{value.title}</h2>
        {value.subtitle && <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-ig-tx2">{value.subtitle}</p>}
      </motion.header>
      <div className="relative space-y-8 px-5 py-10 md:space-y-12 md:px-10 md:py-14">
        <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, ease: 'easeInOut' }} className="absolute bottom-12 left-1/2 top-12 hidden w-px origin-top bg-ig-gold opacity-40 md:block" />
        {value.blocks.map((block, index) => <ArgumentFlowNode key={block.id || index} block={block} index={index} />)}
      </div>
    </motion.section>
  );
}