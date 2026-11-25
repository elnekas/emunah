// Verified audio cuts, keyed by lesson, language and section heading.
// Add an entry only after the cut has been reviewed; sections without an entry get no player.
const normalize = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

const CLIPS = {
  'A01:en:emunahisdirectfoundationalawarenessnotproof': {
    src: 'https://media.base44.com/files/public/69b7ce97ba10383cab6b7215/8a1f8ecc377712f409a42bc81341db3c_A01_C21_EN_daniel_emunah-not-faith_144150-149245.mp3',
    label: 'Hear Daniel explain: trusting versus knowing (English, 51 seconds)',
  },
};

export function getSectionClip(lessonKey, language, heading) {
  return CLIPS[`${lessonKey}:${language}:${normalize(heading)}`] || null;
}