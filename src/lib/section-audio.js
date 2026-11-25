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

// Records arrive newest first. Resolve once per heading, never one player per row.
export function getSectionClip(records, lessonKey, lang, ordinal, heading, masterUrl) {
  const key = `${lessonKey}#s${ordinal}@${lang}`;
  return records.find((row) => row.section_key === key && row.lesson_key === lessonKey
    && row.lang === lang && row.ordinal === ordinal && row.heading === heading
    && row.status === 'verified' && row.label?.trim() && row.source_language?.trim()
    && Number.isFinite(row.duration_seconds) && row.duration_seconds > 0
    && isExcerptUrl(row.clip_url, masterUrl)) || null;
}

export function sectionAudioCaption(clip, seconds = clip.duration_seconds) {
  const spoken = clip.source_language.trim();
  const es = clip.lang === 'es';
  const language = /^(en|english|inglés)$/i.test(spoken) ? (es ? 'inglés' : 'English')
    : /^(es|spanish|español)$/i.test(spoken) ? (es ? 'español' : 'Spanish') : spoken;
  const whole = Math.floor(seconds);
  const time = `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  return `${clip.label} · ${es ? 'Audio original:' : 'Original audio:'} ${language} · ${time}`;
}