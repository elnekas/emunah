import React from 'react';
import { motion } from 'framer-motion';

const labels = { opening: 'Opening question', premise: 'Premise', development: 'Development', tension: 'Tension', bridge: 'Logical bridge', resolution: 'Resolution', takeaway: 'Takeaway' };

export default function OrbitingArgumentNode({ block, index, position, showImage }) {
  return (
    <>
      <motion.div
        initial={false}
        animate={{ opacity: 1, scale: [1, 1.12, 1], x: [-position.drift, position.drift * 2, -position.drift], y: [position.drift, -position.drift * 2, position.drift] }}
        transition={{ scale: { duration: 3.4 + index * .15, repeat: Infinity, ease: 'easeInOut' }, x: { duration: 4 + index * .2, repeat: Infinity, ease: 'easeInOut' }, y: { duration: 4 + index * .2, repeat: Infinity, ease: 'easeInOut' } }}
        className="absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-ig-bg text-center text-xs font-semibold leading-tight text-white shadow-lg md:flex"
        style={{ left: position.x, top: position.y, width: position.size, height: position.size, background: position.color }}
      >{block.role === 'tension' ? 'Tension' : 'Argument node'}</motion.div>
      <motion.article initial={false} animate={{ opacity: 1, y: [0, -3, 0] }} transition={{ duration: 6 + index * .25, repeat: Infinity, ease: 'easeInOut' }} className="absolute z-10 hidden md:block" style={{ left: position.tx, top: position.ty, width: position.tw }}>
        <h3 className="font-body text-lg font-bold leading-tight text-ig-tx">{labels[block.role] || 'Argument step'}</h3>
        <p className="mt-1 text-xs leading-[1.3] text-ig-tx2">{block.body}</p>
        {block.relation_to_next && <p className="mt-2 text-[11px] font-semibold leading-tight text-ig-tx">Therefore: {block.relation_to_next}</p>}
      </motion.article>
      {showImage && block.image_url && <motion.img initial={false} animate={{ y: [8, -16, 8], x: [-6, 8, -6], rotate: [-3, 3, -3], scale: [1, 1.08, 1] }} transition={{ duration: 4.8 + index * .25, repeat: Infinity, ease: 'easeInOut' }} src={block.image_url} alt="" className="absolute z-10 hidden h-28 w-32 rounded-[42%_58%_50%_46%] object-cover opacity-95 mix-blend-multiply drop-shadow-lg md:block" style={{ left: position.ix, top: position.iy }} />}
    </>
  );
}