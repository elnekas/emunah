import { useEffect, useRef, useState } from 'react';

export default function useSceneProgress(count, compact) {
  const containerRef = useRef(null);
  const steps = useRef([]);
  const [wide, setWide] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 820));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!wide || compact || !count) return;
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = window.innerHeight * .5;
        let closest = 0, distance = Infinity;
        steps.current.slice(0, count).forEach((element, index) => {
          if (!element) return;
          const rect = element.getBoundingClientRect();
          const delta = Math.abs(rect.top + rect.height / 2 - target);
          if (delta < distance) { distance = delta; closest = index; }
        });
        setActiveIndex(closest);
      });
    };
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [wide, compact, count]);
  const select = index => {
    setActiveIndex(index);
    if (wide && !compact) steps.current[index]?.scrollIntoView({ block: 'center', behavior: 'auto' });
  };
  return { containerRef, steps, wide, activeIndex: Math.min(activeIndex, Math.max(0, count - 1)), select };
}