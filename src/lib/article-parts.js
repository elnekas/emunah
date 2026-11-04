const GLOSSARY = /^(glossary|glosario)$/i;
const REFLECTION = /reflection|reflexi[oó]n/i;

export const stripMarks = (text = '') => text.replace(/[*_`]/g, '').trim().replace(/\.$/, '');

export function parseGlossary(body = '') {
  return body.split('\n')
    .map((line) => /^\s*[-*]\s+\*\*(.+?)\*\*\s*[—–:-]+\s*(.+)$/.exec(line))
    .filter(Boolean)
    .map((m) => ({ term: m[1].trim(), definition: m[2].trim() }));
}

export function splitArticle(markdown) {
  const result = { intro: '', sections: [], glossary: [], reflection: '', words: 0 };
  if (!markdown) return result;
  result.words = markdown.split(/\s+/).filter(Boolean).length;
  markdown.split(/\n(?=## )/).map((part) => part.trim()).filter(Boolean).forEach((part) => {
    const match = /^## (.+)\n?([\s\S]*)$/.exec(part);
    if (!match) { result.intro = part.replace(/^# .*$/gm, '').trim(); return; }
    const heading = stripMarks(match[1]);
    const body = match[2].trim();
    if (GLOSSARY.test(heading)) result.glossary = parseGlossary(body);
    else if (REFLECTION.test(heading)) result.reflection = body;
    else result.sections.push({ heading, body });
  });
  return result;
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LINK = /(\[[^\]]*\]\([^)]*\))/;

// Turns the first mention of each glossary term into a tappable definition link.
export function linkGlossaryTerms(sections, glossary) {
  const bodies = sections.map((s) => s.body);
  glossary
    .map((entry, index) => ({ index, term: entry.term.replace(/\s*\(.*\)\s*$/, '').trim() }))
    .filter((g) => g.term.length > 2)
    .sort((a, b) => b.term.length - a.term.length)
    .forEach(({ index, term }) => {
      const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(term)}(?![\\p{L}\\p{N}])`, 'iu');
      for (let s = 0; s < bodies.length; s++) {
        const lines = bodies[s].split('\n');
        const li = lines.findIndex((line) => !line.startsWith('#') && line.split(LINK).some((seg, i) => i % 2 === 0 && re.test(seg)));
        if (li < 0) continue;
        const segs = lines[li].split(LINK);
        const si = segs.findIndex((seg, i) => i % 2 === 0 && re.test(seg));
        segs[si] = segs[si].replace(re, (m) => `[${m}](#g-${index})`);
        lines[li] = segs.join('');
        bodies[s] = lines.join('\n');
        return;
      }
    });
  return bodies;
}

export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}