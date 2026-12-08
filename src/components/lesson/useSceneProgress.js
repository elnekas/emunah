import { useEffect, useRef, useState } from 'react';

// The reader controls the selected scene; ordinary page scrolling never changes it.
export default function useSceneProgress(count) {
  const containerRef = useRef(null);
  const [wide, setWide] = useState(false);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 820));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const activeIndex = Math.min(index, Math.max(0, count - 1));
  const select = (next) => {
    if (Number.isInteger(next) && next >= 0 && next < count) setIndex(next);
  };
  return { containerRef, wide, activeIndex, select };
}
