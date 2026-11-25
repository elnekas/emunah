import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { getSectionClip } from '@/lib/section-audio';

async function loadVerifiedClips(lessonKey, lang) {
  const query = { lesson_key: lessonKey, lang, status: 'verified' };
  const records = [];
  let cursor;
  do {
    const page = await base44.entities.SectionAudio.filter(query, {
      sort: '-updated_date', limit: 50, ...(cursor ? { cursor } : {}),
    });
    records.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return records;
}

export default function useSectionClipLookup(lessonKey, lang, masterUrl) {
  const { data = [] } = useQuery({
    queryKey: ['verified-section-audio', lessonKey, lang],
    queryFn: () => loadVerifiedClips(lessonKey, lang),
    enabled: Boolean(lessonKey && (lang === 'en' || lang === 'es')),
    refetchOnWindowFocus: true,
  });
  return (ordinal, heading) => getSectionClip(data, lessonKey, lang, ordinal, heading, masterUrl);
}