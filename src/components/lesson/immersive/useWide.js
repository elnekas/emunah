import { useEffect, useState } from 'react';

export default function useWide(ref, min = 860) {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= min));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, min]);
  return wide;
}