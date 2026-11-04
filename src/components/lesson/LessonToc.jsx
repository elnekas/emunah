import React, { useEffect, useState } from 'react';
import { scrollToSection } from '@/lib/article-parts';

export default function LessonToc({ sections, idPrefix, language }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const elements = sections.map((_, i) => document.getElementById(`${idPrefix}-s${i + 1}`)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number(entry.target.id.split('-s').pop()) - 1);
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections, idPrefix]);

  return (
    <aside className="lesson-toc">
      <nav aria-label={language === 'es' ? 'Contenido' : 'Contents'}>
        <p className="lesson-kicker">{language === 'es' ? 'En esta lección' : 'In this lesson'}</p>
        <ol>
          {sections.map((section, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => scrollToSection(`${idPrefix}-s${index + 1}`)}
                className={`lesson-toc-link ${index === active ? 'is-active' : ''}`}
                aria-current={index === active ? 'location' : undefined}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>{section.heading}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}