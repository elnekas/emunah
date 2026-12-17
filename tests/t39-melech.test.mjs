import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { compileRecordingFilm, recordingVisualAt, validateRecordingFilm } from '../src/lib/recording-first.js';
import { combineReviewedPrefix, intervalAt, sourceIntervals } from '../src/lib/source-watch.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { sourceEditPlayback } from '../src/data/source-edit-playback.js';

const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url),'utf8')).map(l=>{
  for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
  return [l.lesson_key,l];
}));

test('T39 first exact Melech teaching uses its original clock and preserves the legacy tail', () => {
  const f=recordingFilms.T39;
  assert.ok(!sourceEditPlayback.T39);
  const v=validateRecordingFilm(f);
  assert.ok(v.ok);
  assert.equal(v.mapped,2);
  assert.equal(v.pending,4);
  assert.equal(f.reviewedThrough,377.58);
  const draft=compileRecordingFilm(f,lessons);
  const old=sourceIntervals('T39',lessons);
  const play=combineReviewedPrefix(draft,old,f.reviewedThrough);
  const resolved=play.find(r=>r.type==='mapped');
  assert.equal(resolved.id,'T39-B04');
  assert.equal(resolved.key,'A17');
  assert.equal(resolved.language,'es');
  assert.deepEqual([resolved.start,resolved.end],[266.89,315.73]);
  assert.equal(resolved.scene.explanatory?.id,'T39-MELECH-KINGDOM');
  assert.equal(resolved.scene.explanatory?.url,'/visuals/t39-melech-kingdom.svg');
  for(const [t,id] of [[278,null],[282,'moach'],[286,'lev'],[289,'kaved'],[293,'kingdom'],[307,'kingdom'],[282,'moach']]){
    const r=intervalAt(play,t);
    const q=recordingVisualAt(r,t-r.start);
    assert.equal(q.view,'diagram');
    assert.equal(r.scene.explanatory.labels[q.highlight]?.id??null,id);
  }
  assert.equal(intervalAt(play,249).type,'unreviewed');
  assert.equal(intervalAt(play,316).id,'T39-B05');
  assert.equal(intervalAt(play,390).type,'passage');
  const oldExact=old.filter(r=>r.type==='passage');
  assert.ok(oldExact.length>0);
  assert.deepEqual(play.filter(r=>r.type==='passage'),oldExact);
  for(const lang of ['en','es']){
    const s=buildWatchScenes(lessons.get('A17'),lang)[6];
    assert.equal(s.explanatory?.id,'A17-S07-D01');
    assert.deepEqual(s.cues,[]);
  }
});

test('T39 transition compares models without swapping any original canonical excerpts', () => {
  const f=recordingFilms.T39, draft=compileRecordingFilm(f,lessons), old=sourceIntervals('T39',lessons);
  const play=combineReviewedPrefix(draft,old,f.reviewedThrough);
  const chapter=play.find(r=>r.id==='T39-B05');
  assert.equal(chapter.type,'mapped');
  assert.deepEqual([chapter.start,chapter.end],[315.73,377.58]);
  assert.equal(chapter.key,'A17');
  assert.equal(chapter.scene.explanatory?.id,'T39-NOTICING-AUTOPILOT');
  assert.equal(chapter.scene.explanatory?.url,'/visuals/t39-noticing-autopilot.svg');
  for(const [t,pin] of [[321,null],[339,'psychology'],[357,'comparison'],[370,'seeing_habits'],[340,'psychology']]){
    const row=intervalAt(play,t);
    const cue=recordingVisualAt(row,t-row.start);
    assert.equal(cue.view,'diagram');
    assert.equal(row.scene.explanatory.labels[cue.highlight]?.id??null,pin);
  }
  assert.equal(intervalAt(play,310).scene.explanatory?.id,'T39-MELECH-KINGDOM');
  assert.equal(intervalAt(play,380),null); // old broad tail < 10s falls back to the class overview by design
  assert.equal(intervalAt(play,390).scene.explanatory?.id,'A17-S01-D01');
  for (const lang of ['en','es']) assert.equal(buildWatchScenes(lessons.get('A17'),lang)[0].explanatory?.id,'A17-S01-D01');
});
