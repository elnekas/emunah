import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { compileRecordingFilm, recordingVisualAt } from '../src/lib/recording-first.js';
import { recordingImportedVisual } from '../src/data/imported-recording-cues.js';
import { recordingFilms } from '../src/data/recording-first.js';

test('one T27 ownership example uses the original-clock cue track without changing A07 in either edition', () => {
  const a07 = JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).find(l=>l.lesson_key==='A07');
  for(const lang of ['en','es']) {
    a07['article_markdown_'+lang] = readFileSync(new URL('../data/lessons/A07_'+lang+'.md',import.meta.url),'utf8');
    const scenes=buildWatchScenes(a07,lang);
    assert.equal(scenes[7].explanatory?.id,'A07-S08-D01');
    assert.deepEqual(scenes[7].cues,[]);
    assert.equal(recordingImportedVisual(scenes[7].explanatory,'T25','T27-B34'),null);
  }
  const rows=compileRecordingFilm(recordingFilms.T27,new Map([['A07',a07]]));
  const only=rows.filter(r=>r.scene.explanatory?.id==='T27-CUP-OWNERSHIP');
  assert.deepEqual(only.map(r=>r.id),['T27-B34']);
  const row=only[0];
  assert.equal(row.type,'mapped');
  assert.equal(row.key,'A07');
  assert.equal(row.language,'en');
  assert.deepEqual([row.start,row.end],[1824.17,1930.87]);
  assert.equal(row.scene.explanatory?.url,'/visuals/t27-cup-ownership.svg');
  for(const [t,pin] of [[1825,null],[1835,'ownership'],[1854,'same_cup'],[1865,'responsibility'],[1888,'responsibility'],[1892,'ownership'],[1857,'same_cup']]){
    const cue=recordingVisualAt(row,t-row.start);
    assert.equal(cue.view,'diagram');
    assert.equal(row.scene.explanatory.labels[cue.highlight]?.id??null,pin);
  }
  assert.equal(rows.find(r=>r.id==='T27-B32').scene.explanatory?.id,'T27-MARKS-AND-MEANING');
  assert.equal(rows.find(r=>r.id==='T27-B33').scene.explanatory?.id,'A07-S08-D01');
  assert.equal(rows.find(r=>r.id==='T27-B35').scene.explanatory?.id,'A07-S07-D01');
});

test('T27 marks and meaning follows one original occurrence without bleeding into other scenes', () => {
  const a07=JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).find(l=>l.lesson_key==='A07');
  for(const lang of ['en','es']) {
    a07['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/A07_'+lang+'.md',import.meta.url),'utf8');
    assert.equal(buildWatchScenes(a07,lang)[7].explanatory?.id,'A07-S08-D01');
  }
  const rows=compileRecordingFilm(recordingFilms.T27,new Map([['A07',a07]]));
  const chosen=rows.filter(r=>r.scene.explanatory?.id==='T27-MARKS-AND-MEANING');
  assert.deepEqual(chosen.map(r=>r.id),['T27-B32']);
  const row=chosen[0];
  assert.equal(row.key,'A07'); assert.equal(row.language,'en'); assert.equal(row.type,'mapped');
  assert.deepEqual([row.start,row.end],[1724.46,1765.15]);
  assert.equal(row.scene.explanatory?.url,'/visuals/t27-marks-and-meaning.svg');
  for(const [t,pin] of [[1730,null],[1737,'physical_marks'],[1744,'idea_understood'],[1753,'conveys_meaning'],[1737,'physical_marks']]){
    const cue=recordingVisualAt(row,t-row.start);
    assert.equal(cue.view,'diagram');
    assert.equal(row.scene.explanatory.labels[cue.highlight]?.id??null,pin);
  }
  assert.equal(rows.find(r=>r.id==='T27-B31').type,'unreviewed');
  assert.equal(rows.find(r=>r.id==='T27-B33').scene.explanatory?.id,'A07-S08-D01');
  assert.equal(rows.find(r=>r.id==='T27-B34').scene.explanatory?.id,'T27-CUP-OWNERSHIP');
});
