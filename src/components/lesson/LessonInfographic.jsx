import React from 'react';
import { motion } from 'framer-motion';
import OrbitingArgumentNode from '@/components/lesson/OrbitingArgumentNode';

const positions = [
  { x: '27%', y: '31%', tx: '4%', ty: '23%', tw: '18%', ix: '42%', iy: '12%', size: 82, drift: 5, color: 'hsl(var(--u5))' },
  { x: '23%', y: '53%', tx: '4%', ty: '48%', tw: '17%', ix: '26%', iy: '64%', size: 82, drift: 7, color: 'hsl(var(--u3))' },
  { x: '31%', y: '73%', tx: '4%', ty: '70%', tw: '18%', ix: '18%', iy: '77%', size: 72, drift: 5, color: 'hsl(var(--u7))' },
  { x: '48%', y: '80%', tx: '39%', ty: '84%', tw: '22%', ix: '57%', iy: '77%', size: 68, drift: 6, color: 'hsl(var(--u1))' },
  { x: '77%', y: '31%', tx: '82%', ty: '22%', tw: '15%', ix: '65%', iy: '12%', size: 82, drift: 5, color: 'hsl(var(--u2))' },
  { x: '80%', y: '53%', tx: '84%', ty: '47%', tw: '14%', ix: '72%', iy: '65%', size: 82, drift: 7, color: 'hsl(var(--u6))' },
  { x: '72%', y: '72%', tx: '82%', ty: '70%', tw: '16%', ix: '67%', iy: '77%', size: 72, drift: 5, color: 'hsl(var(--u4))' },
  { x: '63%', y: '79%', tx: '62%', ty: '85%', tw: '17%', ix: '52%', iy: '74%', size: 64, drift: 4, color: 'hsl(var(--u8))' },
  { x: '61%', y: '27%', tx: '62%', ty: '8%', tw: '17%', ix: '70%', iy: '12%', size: 64, drift: 6, color: 'hsl(var(--u1))' },
  { x: '40%', y: '27%', tx: '24%', ty: '8%', tw: '17%', ix: '34%', iy: '12%', size: 64, drift: 5, color: 'hsl(var(--u5))' },
];

function OrbitCanvas({ value }) {
  const imageNodeIndexes = value.blocks.reduce((indexes, block, index) => {
    if (block.image_url && indexes.length < 3) indexes.push(index);
    return indexes;
  }, []);

  return (
    <div className="relative hidden min-h-[760px] bg-cover bg-center md:block" style={{ backgroundImage: "url('https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/cbaf19ad4_generated_image.png')" }}>
      <header className="absolute left-[4%] top-[6%] z-30 max-w-md">
        <h2 className="font-heading text-4xl font-semibold leading-none text-ig-tx">The flow of the argument</h2>
        {value.subtitle && <p className="mt-3 max-w-sm text-sm leading-5 text-ig-tx2">{value.subtitle}</p>}
      </header>
      <svg className="absolute inset-[15%_17%_9%_18%] h-[70%] w-[65%] overflow-visible" viewBox="0 0 700 500" aria-hidden="true">
        <motion.ellipse cx="350" cy="255" rx="300" ry="116" fill="none" stroke="hsl(var(--u5))" strokeWidth="18" opacity=".38" strokeDasharray="360 80" animate={{ strokeDashoffset: [0, -440] }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} transform="rotate(12 350 255)" />
        <motion.ellipse cx="350" cy="255" rx="285" ry="128" fill="none" stroke="hsl(var(--u6))" strokeWidth="16" opacity=".32" strokeDasharray="290 90" animate={{ strokeDashoffset: [0, 380] }} transition={{ duration: 10, repeat: Infinity, ease: 'linear' }} transform="rotate(-18 350 255)" />
        <motion.ellipse cx="350" cy="255" rx="245" ry="180" fill="none" stroke="hsl(var(--u2))" strokeWidth="15" opacity=".30" strokeDasharray="250 110" animate={{ strokeDashoffset: [0, -360] }} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }} transform="rotate(-48 350 255)" />
        <motion.ellipse cx="350" cy="255" rx="176" ry="72" fill="none" stroke="hsl(var(--u5))" strokeWidth="2" opacity=".62" animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '350px 255px' }} />
      </svg>
      <motion.div animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="absolute left-1/2 top-[49%] z-20 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ig-bdr bg-ig-bg2 p-5 text-center font-heading text-2xl font-semibold text-ig-tx shadow-xl">Thesis</motion.div>
      {value.blocks.slice(0, 10).map((block, index) => <OrbitingArgumentNode key={block.id || index} block={block} index={index} position={positions[index]} showImage={imageNodeIndexes.includes(index)} />)}
    </div>
  );
}

export default function LessonInfographic({ value }) {
  if (!value?.blocks?.length) return null;
  return (
    <section className="mb-8 overflow-hidden border border-ig-bdr bg-ig-bg2 shadow-sm">
      <OrbitCanvas value={value} />
      <div className="space-y-4 bg-ig-bg px-5 py-7 md:hidden">
        <h2 className="font-heading text-3xl font-semibold text-ig-tx">The flow of the argument</h2>
        {value.subtitle && <p className="text-sm text-ig-tx2">{value.subtitle}</p>}
        {value.blocks.map((block, index) => <article key={block.id || index} className="rounded-xl border border-ig-bdr bg-ig-bg2 p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-ig-gold">{block.role || `Step ${index + 1}`}</p><h3 className="mt-1 font-heading text-xl font-semibold text-ig-tx">{block.heading}</h3><p className="mt-2 text-sm leading-6 text-ig-tx2">{block.body}</p></article>)}
      </div>
    </section>
  );
}