import { useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { indexSectionClips } from '@/lib/section-audio';

const empty = [];
async function loadVerifiedClips(lessonKey) {
  const query = { lesson_key: lessonKey, status: 'verified' };
  const records = [];
  let cursor;
  do {
    const page = await base44.entities.SectionAudio.filter(query, {
      sort: '-updated_date', limit: 50, ...(cursor ? { cursor } : {}),
      fields: ['id', 'section_key', 'clip_url', 'label', 'duration_seconds', 'status'],
    });
    records.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return records;
}

export default function useSectionClipLookup(lessonKey, masterUrl) {
  const cache = useQueryClient();
  const queryKey = useMemo(() => ['verified-section-audio', lessonKey], [lessonKey]);
  const { data = empty } = useQuery({
    queryKey, queryFn: () => loadVerifiedClips(lessonKey), enabled: Boolean(lessonKey),
    refetchOnWindowFocus: true,
  });
  useEffect(() => {
    if (!lessonKey) return;
    let timer;
    const unsubscribe = base44.entities.SectionAudio.subscribe(({ id, data: row }) => {
      if (row?.lesson_key !== lessonKey && !cache.getQueryData(queryKey)?.some((clip) => clip.id === id)) return;
      clearTimeout(timer);
      timer = setTimeout(() => cache.invalidateQueries({ queryKey, exact: true }), 150);
    });
    return () => { clearTimeout(timer); unsubscribe(); };
  }, [lessonKey, queryKey, cache]);
  return useMemo(() => indexSectionClips(data, masterUrl), [data, masterUrl]);
}