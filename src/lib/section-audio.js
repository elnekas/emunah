function isExcerptUrl(value, masterUrl) {
  if (typeof value !== 'string' || !/^https:\/\/\S+$/i.test(value)) return false;
  let url;
  try { url = new URL(value); } catch { return false; }
  const file = url.origin + url.pathname;
  return !url.username && !url.password && file !== masterUrl?.split(/[?#]/)[0]
    && !/^(drive|docs)\.google\.com$/i.test(url.hostname)
    && !/^#t=/i.test(url.hash) && !url.searchParams.has('t')
    && !/(?:^|[/_. -])(?:master|full[-_ ]?(?:class|lesson|recording))(?:$|[/_. -])/i.test(url.pathname);
}

// The query is newest first: even if an import repeats a key, it gets one player.
export function indexSectionClips(records, masterUrl) {
  const byKey = new Map();
  for (const row of records) {
    if (row.status !== 'verified' || !row.section_key || byKey.has(row.section_key)) continue;
    if (!isExcerptUrl(row.clip_url, masterUrl) || !row.label?.trim()
      || !Number.isFinite(row.duration_seconds) || row.duration_seconds <= 0) continue;
    byKey.set(row.section_key, row);
  }
  return byKey;
}

const headingId = (text) => String(text || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export function teachingSectionClips(byKey, lessonKey, lang, visuals, headings) {
  const at = (ordinal) => byKey.get(`${lessonKey}#s${ordinal}@${lang}`) ?? null;
  if (!visuals.length) return headings.map((_, i) => at(i + 1));

  // Align rendered teaching sections with the visual order. A clip's heading is never consulted.
  const slots = new Map();
  visuals.forEach((visual, i) => {
    const name = headingId(visual?.heading);
    if (!name) return;
    if (!slots.has(name)) slots.set(name, []);
    slots.get(name).push(i + 1);
  });
  const ordinals = headings.map((h) => slots.get(headingId(h))?.shift());
  const assigned = new Set(ordinals);
  // Edited headings still use the remaining visual slots in order, without reusing a slot.
  const remaining = visuals.length === headings.length
    ? visuals.map((_, i) => i + 1).filter((ordinal) => !assigned.has(ordinal)) : [];
  return ordinals.map((match) => {
    const ordinal = match ?? remaining.shift();
    return ordinal ? at(ordinal) : null;
  });
}

export function sectionAudioCaption(clip) {
  const whole = Math.floor(clip.duration_seconds);
  return `${clip.label} · ${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}