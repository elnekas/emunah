import { useEffect, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

// Wide: the diagram advances with the paragraph being read. Narrow: it plays itself once in view. A tap always takes over.
export default function useChapterStep({ wide, focus, count, visualRef }) {
  const [manual, setManual] = useState(null);
  const [auto, setAuto] = useState(0);
  const inView = useInView(visualRef, { amount: 0.6 });
  const reduced = useReducedMotion();

  useEffect(() => { if (wide) setManual(null); }, [focus.active, wide]);
  useEffect(() => {
    if (wide || !inView || manual !== null || reduced || auto >= count - 1) return;
    const timer = setTimeout(() => setAuto((a) => a + 1), 1900);
    return () => clearTimeout(timer);
  }, [wide, inView, manual, reduced, auto, count]);

  const fromReading = focus.count > 1 ? Math.round((focus.active / (focus.count - 1)) * (count - 1)) : 0;
  const step = manual ?? (wide ? fromReading : auto);
  return [Math.max(0, Math.min(step, count - 1)), setManual];
}