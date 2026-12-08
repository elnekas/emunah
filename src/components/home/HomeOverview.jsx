import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import HomeLessonRows from '@/components/home/HomeLessonRows';
import useStudyLink from '@/hooks/useStudyLink';

export default function HomeOverview({ units, lessons, overview, language='en' }) {
  const link=useStudyLink();
  const es=language==='es';
  const t=(en,spanish)=>es?spanish:en;
  const rows=unit=>lessons.filter(lesson=>!lesson.lesson_key?.startsWith('S')&&unit.lessons.some(item=>item.n===lesson.lesson_number));
  const extras=lessons.filter(lesson=>lesson.lesson_key?.startsWith('S')||!units.some(u=>u.lessons.some(x=>x.n===lesson.lesson_number)));
  const unitLabel=n=>t('Unit ','Unidad ')+String(n).padStart(2,'0');
  return <>
    {overview&&<section aria-labelledby="study-units">
      <div className="study-section-heading"><span className="study-kicker">{t('Course map','Mapa del curso')}</span>
        <h2 id="study-units">{t('Course architecture','Arquitectura del curso')}</h2>
        <p>{t('Choose a unit to see its lessons, or follow the full syllabus below.','Elige una unidad para ver sus lecciones o consulta el programa completo abajo.')}</p>
      </div>
      <div className="study-unit-grid">
        {units.map(unit=><Link className="study-unit-card" to={link('/curriculum?unit='+unit.num)} key={unit.num}>
          <span className="study-unit-accent" aria-hidden="true"/>
          <span className="study-unit-label">{unitLabel(unit.num)} <ArrowUpRight size={16} aria-hidden="true"/></span>
          <h3>{(es&&unit.title_es)||unit.title}</h3>
          <p>{(es&&unit.description_es)||unit.description}</p>
          <span className="study-unit-count">{rows(unit).filter(l=>l.publication_status==='published').length} {t('published','publicadas')}</span>
        </Link>)}
      </div>
    </section>}
    <section className="study-syllabus" aria-labelledby="study-syllabus">
      {overview&&<div className="study-section-heading"><span className="study-kicker">{t('Reading order','Orden de lectura')}</span><h2 id="study-syllabus">{t('The syllabus','El programa')}</h2></div>}
      {!overview&&<h2 id="study-syllabus" className="sr-only">{t('The syllabus','El programa')}</h2>}
      {units.map(unit=><section key={unit.num} className="study-syllabus-unit">
        <div className="study-syllabus-header"><span className="study-kicker">{unitLabel(unit.num)}</span><h3>{(es&&unit.title_es)||unit.title}</h3></div>
        <HomeLessonRows lessons={rows(unit)} language={language}/>
      </section>)}
      {extras.length>0&&<section className="study-syllabus-unit">
        <div className="study-syllabus-header"><span className="study-kicker">{t('Reading room','Sala de lectura')}</span><h3>{t('Supplementary lessons','Lecciones complementarias')}</h3></div>
        <HomeLessonRows lessons={extras} language={language}/>
      </section>}
    </section>
  </>;
}
