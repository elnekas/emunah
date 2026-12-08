// Shared state helpers for chapter figures: a step is "ghost" until the reader reaches its paragraph,
// and "current" when it is the latest part revealed.
export const stepClass = ({ shown, current }) => `${shown ? '' : 'is-ghost'} ${current ? 'is-current' : ''}`;

export function scrollToBlock(root, index) {
  const el = root?.querySelectorAll('[data-beat]')[index];
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  el.classList.add('is-flash');
  setTimeout(() => el.classList.remove('is-flash'), 1600);
}