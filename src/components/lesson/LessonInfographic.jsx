import React from 'react';
import useSceneProgress from '@/components/lesson/useSceneProgress';
import CinematicInfographicStage from '@/components/lesson/CinematicInfographicStage';
import CinematicMobileScene from '@/components/lesson/CinematicMobileScene';
import InfographicScrollStep from '@/components/lesson/InfographicScrollStep';

export default function LessonInfographic({ value, compact = false, language = 'en' }) {
  const blocks = Array.isArray(value?.blocks) ? value.blocks.filter(Boolean) : [];
  const { containerRef, steps, wide, activeIndex, select } = useSceneProgress(blocks.length, compact);
  const englishFallback = language === 'es' && value?.language !== 'es';

  return (
    <section ref={containerRef} className={blocks.length ? 'mb-16 mt-10 min-w-0' : 'hidden'}>
      {englishFallback && blocks.length > 0 && <p className="mb-3 text-sm text-muted-foreground">La infografía está disponible en inglés; su traducción aún está pendiente.</p>}
      <header className="mb-10 max-w-2xl">
        <p className="text-[10px] font-bold uppercase tracking-[.22em] text-ig-gold">A visual argument</p>
        <h2 className="mt-3 font-heading text-4xl font-semibold leading-none text-ig-tx md:text-5xl">{value?.title || 'The flow of the argument'}</h2>
        {value?.subtitle && <p className="mt-4 max-w-xl text-sm leading-7 text-ig-tx2">{value.subtitle}</p>}
      </header>
      {compact ? (
        <CinematicInfographicStage value={{ ...value, blocks }} activeIndex={activeIndex} onSelect={select} />
      ) : wide ? (
        <div className="grid grid-cols-[minmax(0,1fr)_220px] gap-8">
          <div className="sticky top-[68px] h-fit"><CinematicInfographicStage value={{ ...value, blocks }} activeIndex={activeIndex} onSelect={select} /></div>
          <div>{blocks.map((block, index) => <div key={block.id || index} ref={el => { steps.current[index] = el; }}><InfographicScrollStep block={block} index={index} active={index === activeIndex} onActivate={select} /></div>)}</div>
        </div>
      ) : <div className="space-y-5">{blocks.map((block, index) => <CinematicMobileScene key={block.id || index} block={block} index={index} />)}</div>}
    </section>
  );
}