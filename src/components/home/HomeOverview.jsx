import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import HomeLessonRows from '@/components/home/HomeLessonRows';

const art = ['https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/679e1c675_generated_image.png', 'https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/4b469d31b_generated_image.png', 'https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/41a20fe18_generated_image.png'];
export default function HomeOverview({ units, lessons, overview }) {
  const rows = unit => lessons.filter(lesson => unit.lessons.some(item => item.n === lesson.lesson_number));
  return <>
    {overview && <><h2 className="sec-heading">Course Architecture</h2><p className="sec-sub">{units.length} thematic units — open a unit to see its available lessons.</p>
      <div className="units-grid">{units.map((unit, index) => <Link to={`/curriculum?unit=${unit.num}`} key={unit.num} className="unit-card overflow-hidden bg-card">
        <Image src={art[index % art.length]} alt="" className="absolute inset-0 w-full h-full opacity-20" />
        <div className="relative"><div className="unit-card-header"><div><div className="unit-number">Unit {unit.num}</div><div className="unit-title">{unit.title}</div></div></div><div className="unit-card-body"><p className="unit-desc">{unit.description}</p><div className="unit-meta"><span className="unit-count">{rows(unit).filter(l => l.publication_status === 'published').length} published</span></div></div></div>
      </Link>)}</div>
      <div className="syl-header"><h2 className="gallery-title">Syllabus at a Glance</h2><p className="sec-sub">Published lessons are available below; administrators can also open draft previews.</p></div>
    </>}
    <div className={overview ? 'syllabus' : 'space-y-8'}>{units.map(unit => <section key={unit.num} className={overview ? 'syl-unit' : 'unit-section'}>
      <div className={overview ? 'syl-unit-head' : 'unit-section-header'}><span className={overview ? 'syl-unit-title' : 'unit-section-title'}>Unit {unit.num}: {unit.title}</span></div>
      <HomeLessonRows lessons={rows(unit)} compact={overview} />
    </section>)}</div>
  </>;
}