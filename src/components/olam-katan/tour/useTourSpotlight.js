import { useLayoutEffect } from 'react';

// Measure the visible control, not a fixed screen position. The desktop docks
// and the compact transport trade places when the viewport changes shape.
function positionTour(frame, controls) {
  const control = controls.find(node => node.getClientRects().length);
  if (!control) return;
  const bounds = frame.getBoundingClientRect();
  const rect = control.getBoundingClientRect();
  const card = frame.querySelector('.ok-tour-card');
  const above = rect.top - bounds.top;
  const below = bounds.bottom - rect.bottom;
  const center = rect.left + rect.width / 2 - bounds.left;
  const left = Math.max(0, Math.min(center - card.offsetWidth / 2, bounds.width - card.offsetWidth));
  Object.assign(frame.querySelector('.ok-tour-spot').style, {
    left: `${rect.left - bounds.left - 4}px`, top: `${above - 4}px`,
    width: `${rect.width + 8}px`, height: `${rect.height + 8}px`,
  });
  Object.assign(card.style, {
    left: `${left}px`, maxHeight: `${Math.max(above, below) - 16}px`,
    top: below >= above ? `${rect.bottom - bounds.top + 16}px` : 'auto',
    bottom: above > below ? `${bounds.bottom - rect.top + 16}px` : 'auto',
  });
}

export default function useTourSpotlight(dialogRef, selector) {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const reader = document.querySelector('#atlas-reader .mr-shell');
    const scroll = reader?.scrollTop;
    dialog.showModal();
    return () => {
      dialog.close();
      if (reader) reader.scrollTop = scroll;
    };
  }, [dialogRef]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const frame = dialog.querySelector('.ok-tour-bounds');
    const controls = [...document.querySelectorAll(selector)];
    const place = () => {
      const entry = controls.find(node => node.closest('#atlas-reader'));
      if (entry) entry.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      positionTour(frame, controls);
    };
    place();
    dialog.querySelector('.ok-tour-next').focus({ preventScroll: true });
    dialog.querySelector('.ok-tour-card').scrollTop = 0;
    const sizes = new ResizeObserver(place);
    [frame, ...controls].forEach(node => sizes.observe(node));
    return () => sizes.disconnect();
  }, [dialogRef, selector]);
}