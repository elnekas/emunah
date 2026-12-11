import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Diagram from '@/components/lesson/Diagram';
import LessonExplainerDiagram from '@/components/lesson/LessonExplainerDiagram';

import ExplanatoryVisual from '@/components/lesson/ExplanatoryVisual';

const t = (language, en, es) => language === 'es' ? es : en;

function Motif({ variant }) {
  return <svg className="explainer-motif" data-variant={variant || 'ripple'} aria-hidden="true" viewBox="0 0 340 270" fill="none">
    <ellipse cx="170" cy="135" rx="130" ry="65" transform="rotate(-24 170 135)" />
    <ellipse cx="170" cy="135" rx="130" ry="65" transform="rotate(24 170 135)" />
    <circle cx="170" cy="135" r="100" />
    <circle cx="170" cy="135" r="71" />
    <circle cx="170" cy="135" r="43" />
    <circle cx="170" cy="135" r="9" className="explainer-core" />
    <circle cx="280" cy="89" r="4" className="explainer-core" />
    <circle cx="75" cy="193" r="5" className="explainer-core" />
  </svg>;
}


function Artwork({ source, alt = '', className = '' }) {
  const original = source.replace(/\/v1\/(?:fit|fill|crop)\/.*$/, '');
  const [url, setUrl] = useState(source);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return <figure className={`explainer-art ${className}`} data-loaded={loaded}>
    {!loaded && <Motif />}
    {!failed && <img src={url} alt={alt} decoding="async" loading="eager" onLoad={() => setLoaded(true)}
      onError={() => { if (url !== original) setUrl(original); else setFailed(true); }} />}
  </figure>;
}

function readLegacy(item) {
  if (!item) return null;
  let diagram;
  try { diagram = typeof item.diagram_json === 'string' ? JSON.parse(item.diagram_json) : item.diagram_json; } catch { /* prefer the older raster when JSON is invalid */ }
  return Array.isArray(diagram?.shapes) && diagram.shapes.length ? { diagram } :
    item.diagram_url ? { url: item.diagram_url } : null;
}


export default function LessonWatchScene({ scene, cue, visualOverride, diagramProgress, onPickVisual, title, index, total, language, badge }) {
  const reduce = useReducedMotion();
  const keepsPairedPillars = cue?.highlight != null && scene.figure?.kind === 'analogy' && scene.figure.steps?.length === cue?.labels?.length;
  const fig = cue?.labels && !keepsPairedPillars
    ? { kind: cue.flow ? 'chain' : 'group', steps: cue.labels.map(primary => ({ primary })) }
    : scene.figure;
  const legacy = readLegacy(scene.diagram);
  const hasDiagram = !!scene.explanatory || !!fig?.steps?.length || !!legacy;
  const hasArt = !!scene.image?.url;
  const kind = visualOverride || cue?.view || (hasArt && hasDiagram ? 'diagram' : hasArt ? 'art' : hasDiagram ? 'diagram' : 'idea');
  const showFigure = hasDiagram && (kind === 'diagram' || !hasArt);
  const visual = showFigure ? 'diagram' : hasArt ? 'art' : 'idea';
  const visualText = scene.explanatory?.[language] || scene.explanatory?.en;
  const words = showFigure && visualText ? visualText.title : cue?.text || scene.heading || title;
  const transform = reduce ? {} : { y: 13, scale: .985 };
  const fade = { duration: reduce ? 0 : .42, ease: [.21,.65,.27,1] };
  const image = scene.image?.url;
  const canPick = hasArt && hasDiagram && !!onPickVisual;
  return <div className="explainer-screen" lang={language} data-view={visual}>
    <AnimatePresence initial={false}>
      {image && <motion.div key={image} className="reel-image-layer" initial={{opacity:0}} animate={{opacity:1}}
        exit={{opacity:0}} transition={fade} aria-hidden="true">
        <Artwork source={image} />
      </motion.div>}
    </AnimatePresence>
    <div className="reel-film" aria-hidden="true" />
    <div className="explainer-scene-toolbar">
    <div className="explainer-screen-top">
      <span>{badge || t(language, 'SCENE', 'ESCENA')}</span>
      {index >= 0 && <span>{String(index + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(total).padStart(2, '0')}</span>}
    </div>
    {canPick && <div className="reel-visual-options" role="group" aria-label={t(language, 'Scene visuals', 'Visuales de la escena')}>
      <button type="button" aria-pressed={visual === 'art'} onClick={() => onPickVisual('art')}>{t(language, 'Artwork', 'Imagen')}</button>
      <button type="button" aria-pressed={visual === 'diagram'} onClick={() => onPickVisual('diagram')}>{t(language, 'Diagram', 'Diagrama')}</button>
    </div>}
    </div>
    <div className="explainer-scene-window">
    <AnimatePresence initial={false}>
      <motion.article key={index + ':' + visual} className="explainer-frame" data-view={visual} data-cue={kind} data-authored-visual={showFigure && !!scene.explanatory}
        initial={{ opacity: 0, ...transform }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, visibility: 'hidden' }}
        transition={fade}>
        {visual === 'art' && <Artwork key={image} className="explainer-gallery" source={image} alt={scene.image.alt || scene.image.caption || ''} />}
        <div className="explainer-caption">
          <div className="explainer-title">
            {cue?.tag && <span className="explainer-kicker">{cue.tag}</span>}
            <motion.h3 key={words} initial={{ opacity: reduce ? 1 : .68 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : .32 }}>{words}</motion.h3>
          </div>
          {!showFigure && cue?.note && <p className="explainer-note">{cue.note}</p>}
        </div>
        {showFigure && <div className="explainer-visual">
          {scene.explanatory ? <ExplanatoryVisual visual={scene.explanatory} language={language} highlight={visualOverride ? null : cue?.highlight} /> :
          fig?.steps?.length ? <LessonExplainerDiagram figure={fig} language={language}
            progress={visualOverride ? null : diagramProgress}
            highlight={visualOverride ? undefined : cue?.highlight} /> :
            legacy?.diagram ? <Diagram diagramJson={legacy.diagram} caption={scene.diagram.diagram_caption} /> :
              <Artwork key={legacy.url} source={legacy.url} alt={scene.diagram.diagram_caption || words} />}
        </div>}
        {!showFigure && !hasArt && <Motif variant={cue?.variant} />}
        {showFigure && cue?.note && <p className="explainer-note">{cue.note}</p>}
      </motion.article>
    </AnimatePresence>
    </div>
  </div>;
}
