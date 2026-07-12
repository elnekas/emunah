import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function LessonBody({ lesson, language, accentColor }) {
  const t = (en, es) => (language === 'es' ? (es || en) : (en || es));

  const paradigmShift = t(lesson.paradigm_shift_en, lesson.paradigm_shift_es);
  const article = language === 'es' ? lesson.article_es : lesson.article_en;
  const orderedSections = language === 'es' ? lesson.ordered_sections_es : lesson.ordered_sections_en;
  const pullQuote = t(lesson.pull_quote_en, lesson.pull_quote_es);
  const takeHome = t(lesson.take_home_en, lesson.take_home_es);
  const tieIn = t(lesson.tie_in_en, lesson.tie_in_es);
  const glossary = language === 'es' ? lesson.glossary_es : lesson.glossary_en;

  const sections = Array.isArray(orderedSections) ? orderedSections : null;
  const emptyText = language === 'es'
    ? 'El contenido de esta lección se está preparando a partir de las transcripciones originales. Vuelve pronto.'
    : "This lesson's content is being prepared from the source transcripts. Check back soon.";

  return (
    <>
      {paradigmShift && (
        <div className="breakthrough" style={{ borderColor: `${accentColor}55`, background: `linear-gradient(135deg, ${accentColor}12, ${accentColor}05)` }}>
          <div className="bt-label" style={{ color: accentColor }}>✦ Paradigm Shift</div>
          <div className="bt-text">{paradigmShift}</div>
        </div>
      )}

      {sections && sections.length > 0 ? (
        sections.map((sec, idx) => (
          <div key={idx} className="section">
            <div className="section-header">
              <div className="section-num" style={{ color: accentColor, borderColor: `${accentColor}55`, background: `${accentColor}1a` }}>
                {idx + 1}
              </div>
              <div className="section-title">
                {language === 'es' ? (sec.heading_es || sec.heading || sec.title_es) : (sec.heading || sec.title_en)}
              </div>
            </div>
            <div className="section-body">
              {sec.illustration_url && (
                <div className="sec-fig">
                  <img src={sec.illustration_url} alt="" loading="lazy" />
                </div>
              )}
              {sec.body_html ? (
                <div dangerouslySetInnerHTML={{ __html: sec.body_html }} />
              ) : sec.body || sec.body_en ? (
                <p>{sec.body || sec.body_en}</p>
              ) : null}
              {sec.diagram_url && (
                <figure className="diag">
                  <div className="diag-frame">
                    <img src={sec.diagram_url} alt="" loading="lazy" />
                  </div>
                  {sec.diagram_caption && <figcaption className="diag-cap">{sec.diagram_caption}</figcaption>}
                </figure>
              )}
              {sec.pull_quote && (
                <div className="th-quote">{sec.pull_quote}</div>
              )}
              {sec.glossary && Array.isArray(sec.glossary) && sec.glossary.length > 0 && (
                <div className="mt-3">
                  {sec.glossary.map((g, gi) => (
                    <div key={gi} className="gloss-item">
                      <span className="gloss-term">{g.term}</span>
                      <span className="gloss-def">{g.definition}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))
      ) : article ? (
        <div className="section">
          <div className="section-body">
            <ReactMarkdown className="prose-emunah">{article}</ReactMarkdown>
          </div>
        </div>
      ) : (
        <div className="section">
          <div className="section-body">
            <p style={{ color: 'hsl(var(--ig-tx3))', fontStyle: 'italic' }}>{emptyText}</p>
          </div>
        </div>
      )}

      {pullQuote && !sections && (
        <div className="th-quote">{pullQuote}</div>
      )}

      {takeHome && (
        <div className="takehome" style={{ borderColor: `${accentColor}55`, background: `${accentColor}1a` }}>
          <div className="th-label" style={{ color: accentColor }}>✦ Take Home</div>
          <div dangerouslySetInnerHTML={{ __html: takeHome }} />
        </div>
      )}

      {tieIn && (
        <div className="course-tie">
          <div className="th-label" style={{ color: accentColor }}>→ How this moves the course along</div>
          <div dangerouslySetInnerHTML={{ __html: tieIn }} />
        </div>
      )}

      {glossary && typeof glossary === 'object' && !Array.isArray(glossary) && Object.keys(glossary).length > 0 && (
        <div className="section mt-5">
          <div className="section-header">
            <div className="section-title">Glossary</div>
          </div>
          <div className="section-body">
            {Object.entries(glossary).map(([term, def]) => (
              <div key={term} className="gloss-item">
                <span className="gloss-term">{term}</span>
                <span className="gloss-def">{def}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}