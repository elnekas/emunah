import React from 'react';
import '@/styles/lesson-figure-review.css';
import useSceneProgress from '@/components/lesson/useSceneProgress';
import CinematicInfographicStage from '@/components/lesson/CinematicInfographicStage';
import CinematicMobileScene from '@/components/lesson/CinematicMobileScene';
import InfographicScrollStep from '@/components/lesson/InfographicScrollStep';

export default function LessonInfographic({ value, compact = false, language = 'en' }) {
  const blocks = Array.isArray(value?.blocks) ? value.blocks.filter(Boolean) : [];
  const { containerRef, steps, wide, activeIndex, select } = useSceneProgress(blocks.length, compact);
  const englishFallback = language === 'es' && value?.language !== 'es';
  const es = language === 'es';


  return (
    <section ref={containerRef} className={blocks.length ? 'lesson-atlas-overview mb-16 mt-10 min-w-0' : 'hidden'}>
      {englishFallback && blocks.length > 0 && <p className="mb-3 text-sm text-muted-foreground">La infografía está disponible en inglés; su traducción aún está pendiente.</p>}
      <header className="lesson-atlas-masthead mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-ig-gold">{es ? 'Un argumento visual' : 'A visual argument'}</p>
        <h2 className="mt-3 font-heading text-4xl font-semibold leading-none text-ig-tx md:text-5xl">{value?.title || (es ? 'El recorrido del argumento' : 'The flow of the argument')}</h2>
        <p className="mt-3 text-xs text-ig-tx3">{es ? (wide || compact ? 'Elige una escena para recorrer las ideas.' : 'Sigue las ideas en orden.') : (wide || compact ? 'Choose a scene to follow the argument.' : 'Follow the ideas in order.')}</p>
        {value?.subtitle && <p className="mt-4 max-w-xl text-sm leading-7 text-ig-tx2">{value.subtitle}</p>}
      </header>
      {compact ? (
        <CinematicInfographicStage value={{ ...value, blocks }} language={englishFallback ? 'en' : language} activeIndex={activeIndex} onSelect={select} />
      ) : wide ? (
        <div className="lesson-atlas-grid grid grid-cols-[minmax(0,1fr)_230px] gap-6">
          <div className="sticky top-[68px] h-fit"><CinematicInfographicStage value={{ ...value, blocks }} language={englishFallback ? 'en' : language} activeIndex={activeIndex} onSelect={select} /></div>
          <div>{blocks.map((block, index) => <div key={block.id || index} ref={el => { steps.current[index] = el; }}><InfographicScrollStep block={block} index={index} active={index === activeIndex} onActivate={select} language={englishFallback ? 'en' : language} /></div>)}</div>
        </div>
      ) : <div className="lesson-atlas-mobile-list">{blocks.map((block, index) => <CinematicMobileScene key={block.id || index} block={block} index={index} language={englishFallback ? 'en' : language} />)}</div>}
    </section>
  );
}