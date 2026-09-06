import React from 'react';
import { Image } from '@/components/ui/image';

export default function HomeHero({ course, publishedCount }) {
  return <div className="cur-header">
    <div className="cur-header-text">
      <h1 className="cur-header-title">The Architecture<br />of <em>Emunah</em></h1>
      <div className="cur-header-eyebrow">Curriculum | Rabbi Daniel Elnecave | Jerusalem</div>
      <div className="cur-stats">{[{ num: course?.lesson_count || '—', label: 'Planned lessons' }, { num: publishedCount, label: 'Published lessons' }].map(stat => <div key={stat.label} className="cur-stat"><div className="cur-stat-num">{stat.num}</div><div className="cur-stat-label">{stat.label}</div></div>)}</div>
    </div>
    <div className="cur-hero-art"><Image src="https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/23124932e_Mikdashfinal.png" alt="Architecture of Emunah" className="relative z-10 w-full h-[410px]" /></div>
  </div>;
}