import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { compileRecordingFilm, recordingVisualAt, validateRecordingFilm } from '../src/lib/recording-first.js';
import { combineReviewedPrefix, intervalAt, sourceIntervals } from '../src/lib/source-watch.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { sourceEditPlayback } from '../src/data/source-edit-playback.js';

test('the original R040 introductory teaching gains two exact scenes without rewriting later topics', () => {
  const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url),'utf8')).filter(l=>['A02','A14'].includes(l.lesson_key)).map(l=>{
    for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
    return [l.lesson_key,l];
  }));
  const key='EMU-L26-R040', f=recordingFilms[key];
  assert.equal(sourceEditPlayback[key],undefined);
  assert.equal(f.duration,3151.104);
  const audit=validateRecordingFilm(f);
  assert.ok(audit.ok); assert.equal(audit.mapped,2); assert.equal(audit.pending,1); assert.equal(audit.noninstructional,1);
  const old=sourceIntervals(key,lessons);
  const play=combineReviewedPrefix(compileRecordingFilm(f,lessons),old,f.reviewedThrough);
  assert.equal(intervalAt(play,20).type,'noninstructional');
  const first=intervalAt(play,45);
  assert.equal(first.key,'A02'); assert.equal(first.scene.explanatory?.id,'A02-S07-D01');
  const second=intervalAt(play,80);
  assert.equal(second.key,'A14'); assert.equal(second.language,'en'); assert.equal(second.scene.explanatory?.id,'R040-SANCTUARY-TIME');
  assert.deepEqual([second.start,second.end],[51.68,99.92]);
  assert.equal(second.scene.explanatory?.url,'/visuals/r040-sanctuary-time.svg');
  for(const [t,id] of [[53,'mishkan'],[65,'work'],[95,'shabbat'],[63,'mishkan'],[65,'work']]){
    const row=intervalAt(play,t), cue=recordingVisualAt(row,t-row.start);
    assert.equal(cue.view,'diagram');
    assert.equal(row.scene.explanatory.labels[cue.highlight]?.id,id);
  }
  assert.equal(intervalAt(play,120),null); // No forced visual for the following off-scope material.
  assert.ok(old.some(r=>r.start>=443));
  assert.deepEqual(play.filter(r=>r.start>=443),old.filter(r=>r.start>=443));
  for(const lang of ['en','es']){
    const scene=buildWatchScenes(lessons.get('A14'),lang)[3];
    assert.equal(scene.explanatory?.id,'A14-S04-D01');
    assert.deepEqual(scene.cues,[]);
  }
});
