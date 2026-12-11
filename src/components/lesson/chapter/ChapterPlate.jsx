import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Image } from '@/components/ui/image';

// The chapter's illustration, shown large with a slow settle as it scrolls into view.
export default function ChapterPlate({ image }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.1, 1]);
  return (
    <motion.figure ref={ref} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8 }} className="chapter-plate" data-portrait={!!image.portrait}>
      <div className="chapter-plate-frame">
        <motion.div style={{ scale }} className="absolute inset-0">
          <Image src={image.url} alt={image.caption || ''} className="block h-full w-full" />
        </motion.div>
      </div>
      {image.caption && <figcaption className="chapter-plate-caption">{image.caption}</figcaption>}
    </motion.figure>
  );
}