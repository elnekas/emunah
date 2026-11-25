// Verified audio cuts, keyed by lesson, language and section heading.
// Add an entry only after the cut has been reviewed; sections without an entry get no player.
const normalize = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

const CLIPS = {
  'A01:en:emunahisdirectfoundationalawarenessnotproof': {
    src: 'https://media.base44.com/files/public/69b7ce97ba10383cab6b7215/3e33b23301cd218f5b83b1bc7a16fa2d_A01_s7_trust_and_knowledge_complete.mp3',
    label: 'Hear Daniel explain: trusting versus knowing (English, 2:02)',
  },
};

export function getSectionClip(lessonKey, language, heading) {
  return CLIPS[`${lessonKey}:${language}:${normalize(heading)}`] || null;
}