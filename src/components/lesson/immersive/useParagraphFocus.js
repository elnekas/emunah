import { useEffect, useState } from 'react';

// Tracks which paragraph of a chapter sits at the reader's focus line, lights it, and exposes its key phrase.
export default function useParagraphFocus(ref) {
  const [state, setState] = useState({ active: 0, count: 0, phrase: '' });
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const beats = [...root.querySelectorAll('[data-beat]')];
        const box = root.getBoundingClientRect();
        if (!beats.length || box.bottom < 0 || box.top > window.innerHeight) return;
        const target = window.innerHeight * 0.45;
        let active = 0, best = Infinity;
        beats.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const d = r.top > target ? r.top - target : r.bottom < target ? target - r.bottom : 0;
          if (d < best) { best = d; active = i; }
        });
        beats.forEach((el, i) => el.classList.toggle('is-lit', i === active));
        const phrase = beats[active].querySelector('strong')?.textContent || '';
        setState((s) => (s.active === active && s.count === beats.length && s.phrase === phrase ? s : { active, count: beats.length, phrase }));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [ref]);
  return state;
}