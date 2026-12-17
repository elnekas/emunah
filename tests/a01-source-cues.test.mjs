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
  const chosen = rows.filter(r => r.scene.explanatory?.id === 'T25-DAAT-PIPELINE' && r.scene.cues.some(c => c.highlight != null)).map(r => r.id);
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


test('only T25-B17/B18 play the source-specific stage, voice-over and cutaway cues', () => {
  for (const lang of ['en','es']) {
    const lessonScene = buildWatchScenes(l,lang)[4];
    assert.equal(lessonScene.explanatory?.id,'A01-S05-D01'); // Do not replace the lesson image or its translations.
    assert.deepEqual(lessonScene.cues, []);
  }
  const f=recordingFilms.T25;
  const rows=compileRecordingFilm(f,new Map([['A01',l]]));
  const stageRows=rows.filter(r=>r.scene.explanatory?.id==='T25-INNER-STAGE');
  assert.deepEqual(stageRows.map(r=>r.id),['T25-B17','T25-B18']);
  assert.ok(stageRows.every(r=>r.key==='A01'&&r.type==='mapped'&&r.language==='es'));
  const samples=[[812,null], [821,'unseen_voice'],[830,'visible_dialogue'],[841,'unseen_voice'],[
    843,'unseen_voice'],[849,'cutaway'],[856,'viewer'],[870,'inner_rehearsal'],[886,'inner_rehearsal'],[849,'cutaway'],[822,'unseen_voice']];
  for (const [t,id] of samples) {
    const r = stageRows.find(r=>r.start<=t && t<r.end);
    const c = recordingVisualAt(r,t-r.start);
    assert.equal(c.view,'diagram');
    assert.equal(r.scene.explanatory.labels[c.highlight]?.id ?? null,id);
  }
  const b16=rows.find(r=>r.id==='T25-B16'), b19=rows.find(r=>r.id==='T25-B19');
  assert.equal(b16.scene.explanatory?.id, 'A01-S05-D01');
  assert.equal(b19.start,888.19);
  assert.equal(b19.scene.explanatory?.id,'T25-DAAT-PIPELINE');
  assert.deepEqual(importedRecordingCues(stageRows[0].scene.explanatory,'T25',b19.id,b19.start,b19.end),[]);
});
