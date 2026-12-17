import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { compileRecordingFilm, recordingVisualAt, validateRecordingFilm } from '../src/lib/recording-first.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { recordingFilms } from '../src/data/recording-first.js';

const a01Url = new URL('../data/ledger/lessons.json', import.meta.url);
const l = JSON.parse(readFileSync(a01Url, 'utf8')).find(l => l.lesson_key === 'A01');
for (const lang of ['en', 'es']) {
  l['article_markdown_' + lang] = readFileSync(new URL('../data/lessons/A01_' + lang + '.md', import.meta.url), 'utf8');
}

test('A01 uses the same Daat pipeline for reading + EN/ES lesson Watch, walls off axiom boundary', () => {
  for (const lang of ['en', 'es']) {
    const scenes = buildWatchScenes(l, lang);
    assert.equal(scenes[1].heading, lang === 'en' ? 'How Daat Builds a Logical World' : 'Cómo Daat construye un mundo lógico');
    assert.equal(scenes[1].explanatory?.id, 'A01-S02-D01');
    assert.equal(scenes[3].explanatory?.id, 'A01-S04-D01');
    assert.deepEqual(scenes[1].cues, []); // original-class cues must never leak into a condensed lesson clip
    assert.ok(scenes[1].image?.url);
  }
});

test('T25 carries only the four verified A01 source beats and seeks by stable Gemini labels', () => {
  const f = recordingFilms.T25;
  assert.ok(validateRecordingFilm(f).ok);
  const rows = compileRecordingFilm(f, new Map([['A01', l]]));
  const chosen = rows.filter(r => r.scene.cues.some(c => c.highlight != null)).map(r => r.id);
  assert.deepEqual(chosen, ['T25-B19', 'T25-B20', 'T25-B21', 'T25-B22']);
  const samples = [[890, null], [894.2, 'sense_input'], [909, 'relevance_sorting'], [926, 'background_noise'], [
    939, 'background_noise'], [942, 'relevance_sorting'], [946, 'relevance_sorting'], [954, 'memory_categorization'], [
    963, 'memory_categorization'], [943, 'relevance_sorting'], [894.2, 'sense_input']];
  for (const [absolute, expected] of samples) {
    const row = rows.find(r => r.start <= absolute && r.end > absolute);
    assert.equal(row.type, 'mapped');
    assert.equal(row.scene.explanatory?.id, 'T25-DAAT-PIPELINE');
    assert.equal(row.scene.explanatory?.url, '/visuals/t25-daat-pipeline.svg');
    const cue = recordingVisualAt(row, absolute - row.start);
    assert.equal(cue.view, 'diagram');
    assert.equal(row.scene.explanatory.labels[cue.highlight]?.id ?? null, expected);
  }
  const peer = compileRecordingFilm(recordingFilms.T04, new Map([['A01',l]])).find(r => r.id === 'T04-B10');
  assert.equal(peer.scene.explanatory?.id,'A01-S02-D01'); // same lesson, different class
  const axiom = rows.find(r => r.id === 'T25-B23');
  assert.equal(axiom.start, 966.24);
  assert.equal(axiom.scene.explanatory?.id, 'A01-S04-D01');
  assert.ok(!axiom.scene.cues.some(c => c.highlight != null));
  const b20 = rows.find(r => r.id === 'T25-B20');
  const d = b20.scene.explanatory;
  assert.match(d.labels.find(l=>l.id==='background_noise').detail.es, /calcetín/);
  assert.match(d.labels.find(l=>l.id==='memory_categorization').detail.es, /computadora/);
  assert.deepEqual(importedRecordingCues(d, 'T04', b20.id, b20.start, b20.end), []);
  assert.deepEqual(importedRecordingCues({...d, id:'other'}, 'T25', b20.id, b20.start, b20.end), []);
  assert.deepEqual(importedRecordingCues(d, 'T25', b20.id, 915, b20.end), []);
  const reversed = {...d, labels:[...d.labels].reverse()};
  const result = importedRecordingCues(reversed, 'T25', b20.id, b20.start, b20.end);
  assert.deepEqual(result.map(x => reversed.labels[x.highlight].id), ['relevance_sorting', 'background_noise']);
});
