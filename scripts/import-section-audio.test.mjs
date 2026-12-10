import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateBatch, attachBatch } from './import-section-audio.mjs';
import { indexSectionClips, teachingSectionClips } from '../src/lib/section-audio.js';
import { splitArticle } from '../src/lib/article-parts.js';

const clips = await validateBatch(fileURLToPath(new URL('../data/audio/ready/manifest.json', import.meta.url)));
const lessons = JSON.parse(await readFile(new URL('../data/ledger/lessons.json', import.meta.url)));
const existing = JSON.parse(await readFile(new URL('../data/audio/section_audio.json', import.meta.url)));

function fake({ seed = [], role = 'admin', drift = false } = {}) {
  const records = [...seed];
  const uploads = [];
  const data = structuredClone(lessons);
  if (drift) data.find(x => x.lesson_key === clips.at(-1).lesson_key)[`section_visuals_${clips.at(-1).lang}`]
    .sections[clips.at(-1).ordinal - 1].heading = 'Changed';
  return { records, uploads, client: {
    auth: { me: async () => ({ role }) },
    entities: {
      LessonContent: { filter: async ({ lesson_key }) => ({ items: data.filter(x => x.lesson_key === lesson_key) }) },
      SectionAudio: {
        filter: async ({ section_key }) => ({ items: records.filter(x => x.section_key === section_key) }),
        create: async (row) => { records.push(row); return row; },
      },
    },
    integrations: { Core: { UploadFile: async ({ file }) => {
      uploads.push(file);
      return { file_url: `https://media.example.test/${encodeURIComponent(file.name)}` };
    } } },
  } };
}
const options = { checkMedia: async () => {}, report: () => {} };

test('uploads only missing keys, reads them back, and reruns without duplicate uploads', async () => {
  const { client, records, uploads } = fake({ seed: existing });
  assert.deepEqual(await attachBatch(client, clips, options), { attached: clips.length, skipped: 0, conflicts: [] });
  assert.equal(records.length, existing.length + clips.length);
  assert.deepEqual(await attachBatch(client, clips, options), { attached: 0, skipped: clips.length, conflicts: [] });
  assert.equal(uploads.length, clips.length);
  const byKey = indexSectionClips(records);
  for (const clip of clips) {
    const lesson = lessons.find(x => x.lesson_key === clip.lesson_key);
    const visuals = lesson[`section_visuals_${clip.lang}`].sections;
    const article = await readFile(new URL(`../data/lessons/${clip.lesson_key}_${clip.lang}.md`, import.meta.url), 'utf8');
    const headings = splitArticle(article).sections.map(s => s.heading);
    const inPageOrder = teachingSectionClips(byKey, clip.lesson_key, clip.lang, visuals, headings);
    assert.equal(inPageOrder[clip.ordinal - 1].section_key, clip.section_key);
  }
});

test('refuses non-admins and stale live headings before writing anything', async () => {
  for (const settings of [{ role: 'student' }, { drift: true }]) {
    const { client, records, uploads } = fake(settings);
    await assert.rejects(attachBatch(client, clips, options));
    assert.equal(uploads.length, 0);
    assert.equal(records.length, 0);
  }
});
test('preserves an existing unverified clip as a conflict', async () => {
  const existingDraft = { section_key: clips[0].section_key, status: 'unverified' };
  const { client, uploads } = fake({ seed: [existingDraft] });
  assert.deepEqual(await attachBatch(client, [clips[0]], options), { attached: 0, skipped: 0, conflicts: [existingDraft.section_key] });
  assert.equal(uploads.length, 0);
});
test('does not attach an upload that failed the media check', async () => {
  const { client, records } = fake();
  await assert.rejects(attachBatch(client, clips.slice(0, 1), { ...options, checkMedia: async () => { throw new Error('checksum'); } }), /checksum/);
  assert.equal(records.length, 0);
});
