export function studyLanguage(search, hash = '') {
  const lang = new URLSearchParams(search).get('lang');
  if (lang === 'en' || lang === 'es' || lang === 'both') return lang;
  return /^#es-/i.test(hash) ? 'es' : 'en';
}

export function withStudyLanguage(href, lang) {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//')) return href;
  const [target, fragment] = href.split(/#(.*)/s, 2);
  const [pathname, search] = target.split(/\?(.*)/s, 2);
  const params = new URLSearchParams(search);
  if (lang === 'es' || lang === 'both') params.set('lang', lang);
  else params.delete('lang');
  const query = params.toString();
  return pathname + (query ? '?' + query : '') + (fragment ? '#' + fragment : '');
}

export function activeStudyArea(pathname, search) {
  const view = new URLSearchParams(search).get('view');
  if (pathname === '/lexicon' || pathname === '/glossary') return 'lexicon';
  if (pathname === '/emunah') return view === 'sources' ? 'sources' : 'curriculum';
  if (pathname === '/courses' || pathname.startsWith('/courses/')) return 'courses';
  if (pathname.startsWith('/editor')) return 'editor';
  if (pathname.startsWith('/lesson/')) return 'lesson';
  if (pathname === '/curriculum' || (pathname === '/' && (view === 'lessons' || view === 'overview'))) return 'curriculum';
  if (pathname === '/' && view === 'sources') return 'sources';
  if (pathname === '/') return 'home';
  return '';
}
