import React from 'react';
import { ArrowDown, ArrowRight, BookOpen } from 'lucide-react';
import { olamKatanHref } from '@/lib/olam-katan-link';
import { Image } from '@/components/ui/image';

const TEMPLE_ART='https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/23124932e_Mikdashfinal.png';
export default function HomeHero({ activeView, publishedCount, language='en' }) {
  const es=language==='es';
  const t=(en,spanish)=>es?spanish:en;
  const compact=activeView!=='overview';
  const source=activeView==='sources';
  if(compact) return <header className="study-index-header">
    <span className="study-kicker"><span className="study-mark"><BookOpen size={18} aria-hidden="true"/></span>{t('The Architecture of Emunah','La arquitectura de la Emuná')}</span>
    <h1>{source?t('Source Library','Biblioteca de fuentes'):t('All lessons','Todas las lecciones')}</h1>
    <p>{source?t('Original classes, in the order they were taught.','Clases originales, en el orden en que se enseñaron.'):t('Read, listen, or watch the lessons in course order.','Lee, escucha o mira las lecciones en el orden del curso.')}</p>
  </header>;
  return <header className="study-hero">
    <div className="study-hero-copy">
      <div className="study-kicker"><span className="study-mark"><BookOpen size={20} aria-hidden="true"/></span>{t('English & Spanish · A course in Emunah','Inglés y español · Un curso de Emuná')}</div>
      <h1>{t('The Architecture of','La arquitectura de la')} <em>{t('Emunah','Emuná')}</em></h1>
      <p className="study-deck">{t('How do we know what we know? What changes when we live by it?','¿Cómo sabemos lo que sabemos? ¿Qué cambia al vivir de acuerdo con ello?')}</p>
      <div className="study-hero-actions">
        <a className="study-action study-action-primary" href="#study-main">{t('Explore the course','Explorar el curso')} <ArrowDown size={15} aria-hidden="true"/></a>
        <a className="study-action study-action-world" href={olamKatanHref(language)}>{t('Olam Katan','Olam Katán')} <ArrowRight size={15} aria-hidden="true"/></a>
      </div>
      <p className="study-credit">Rabbi Daniel Elnecave <span>·</span> {t('Jerusalem','Jerusalén')}{publishedCount>0&&<> <span>·</span> {publishedCount} {t('published lessons','lecciones publicadas')}</>}</p>
    </div>
    <figure className="study-hero-art">
      <Image src={TEMPLE_ART} alt={t('Illustration of the Beit Hamikdash','Ilustración del Beit Hamikdash')} fittingType="fit" loading="eager" fetchPriority="high" className="study-hero-asset"/>
      <figcaption><span className="study-art-line"/>Beit Hamikdash</figcaption>
    </figure>
  </header>;
}