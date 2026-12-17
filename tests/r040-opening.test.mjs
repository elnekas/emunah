import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { compileRecordingFilm, recordingVisualAt, validateRecordingFilm } from '../src/lib/recording-first.js';
import { combineReviewedPrefix, intervalAt, sourceIntervals } from '../src/lib/source-watch.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { citationsForRecording } from '../src/lib/torah-citations.js';
import { sourceEditPlayback } from '../src/data/source-edit-playback.js';

test('R040 opens in space and time and returns to the Ark measurement without rewriting later topics', () => {
  const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url),'utf8')).filter(l=>['A02','A14'].includes(l.lesson_key)).map(l=>{
    for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');
    return [l.lesson_key,l];
  }));
  const key='EMU-L26-R040', f=recordingFilms[key];
  assert.equal(sourceEditPlayback[key],undefined);
  assert.equal(f.duration,3151.104);
  const audit=validateRecordingFilm(f);
  assert.ok(audit.ok); assert.equal(audit.mapped,6); assert.equal(audit.pending,5); assert.equal(audit.noninstructional,1);
  const old=sourceIntervals(key,lessons);
  const play=combineReviewedPrefix(compileRecordingFilm(f,lessons),old,f.reviewedThrough,f.reviewedBeatIds);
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
  assert.equal(intervalAt(play,120).type,'unreviewed'); // No forced illustration of the preceding discussion.
  const ark=intervalAt(play,197);
  assert.deepEqual([ark.start,ark.end,ark.key,ark.language,ark.scene.explanatory.id],
    [170.34,221.46,'A14','en','R040-ARK-MEASURE']);
  for(const [t,id] of [[176,'room'],[197,'ark'],[206,'clearances'],[177,'room']]){
    const cue=recordingVisualAt(ark,t-ark.start);
    assert.equal(cue.view,'diagram');assert.equal(ark.scene.explanatory.labels[cue.highlight].id,id);
  }
  assert.equal(intervalAt(play,221.47).type,'unreviewed');
  assert.equal(intervalAt(play,254).type,'unreviewed');
  const tzvi=intervalAt(play,281);
  assert.deepEqual([tzvi.start,tzvi.end,tzvi.key,tzvi.language,tzvi.scene.explanatory.id],
    [255.04,289.22,'A14','en','R040-ERETZ-TZVI']);
  for(const [t,id] of [[262,'deer'],[264,'fold'],[281,'inhabitants'],[262,'deer']]){
    const cue=recordingVisualAt(tzvi,t-tzvi.start);
    assert.equal(cue.view,'diagram');assert.equal(tzvi.scene.explanatory.labels[cue.highlight].id,id);
  }
  assert.match(tzvi.scene.explanatory.en.note,/not a wildlife claim, a map, or a prediction/);
  const tzviSource=citationsForRecording(key).find(c=>c.id==='gittin-57a-13-eretz-tzvi');
  assert.equal(tzviSource.at,277.84);assert.equal(tzviSource.parallel,true);
  assert.match(tzviSource.url,/Gittin[.]57a[.]13/);
  assert.match(tzviSource.notes.en,/without naming the tractate/);
  assert.equal(intervalAt(play,290).type,'unreviewed');
  assert.equal(intervalAt(play,302).type,'unreviewed');
  const bowing=intervalAt(play,312);
  assert.deepEqual([bowing.start,bowing.end,bowing.key,bowing.language,bowing.scene.explanatory.id],
    [308.40,327.06,'A14','en','R040-ROOM-TO-BOW']);
  for(const [t,id] of [[311,'standing'],[312,'standing'],[320,'bowing'],[312,'standing']]){
    const cue=recordingVisualAt(bowing,t-bowing.start);
    assert.equal(cue.view,'diagram');assert.equal(bowing.scene.explanatory.labels[cue.highlight].id,id);
  }
  assert.equal(intervalAt(play,327.08),null);
  const bowingSource=citationsForRecording(key).find(c=>c.id==='avot-5-5-room-to-bow');
  assert.equal(bowingSource.at,317.98);assert.equal(bowingSource.parallel,true);
  assert.match(bowingSource.url,/Pirkei_Avot[.]5[.]5/);
  assert.match(bowingSource.notes.en,/without naming the text/);
  const bowingSvg=readFileSync(new URL('../public'+bowing.scene.explanatory.url,import.meta.url),'utf8');
  assert.equal(bowingSvg.match(/href="#frame"/g).length,2);
  const positions=type=>[...bowingSvg.matchAll(new RegExp('href="#'+type+'" x="([^"]+)" y="([^"]+)" color="([^"]+)"','g'))].map(m=>m.slice(1));
  assert.equal(positions('standing').length,4);
  assert.deepEqual(positions('standing'),positions('bowed'));
  const source=citationsForRecording(key).find(c=>c.id==='t20-ark-measure');
  assert.equal(source.at,196.40);assert.equal(source.parallel,true);
  assert.match(source.notes.en,/without naming a tractate/);
  assert.doesNotMatch(source.notes.en,/different figure/);
  const svg=readFileSync(new URL('../public'+ark.scene.explanatory.url,import.meta.url),'utf8');
  const bar=id=>svg.match(new RegExp('id="'+id+'" d="M([0-9]+) [0-9]+h([0-9]+)v')).slice(1).map(Number);
  const [wholeX,wholeWidth]=bar('room-strip'),[leftX,leftWidth]=bar('left-strip'),[rightX,rightWidth]=bar('right-strip');
  assert.equal(wholeX,leftX);assert.equal(leftX+leftWidth,rightX);
  assert.equal(rightX+rightWidth,wholeX+wholeWidth);
  assert.equal(leftWidth+rightWidth,wholeWidth);
  assert.ok(old.some(r=>r.start>=443));
  const later=old.filter(r=>r.start>=443);
  assert.deepEqual(later.map(r=>r.start),[443.5,1114.86,2322.14,2543.98,2727.82]);
  assert.deepEqual(play.filter(r=>r.start>=443 && r.id!=='EMU-L26-R040-B11'),later);
  assert.equal(intervalAt(play,410),null);
  assert.equal(intervalAt(play,578.73),null);
  assert.equal(intervalAt(play,634.68),null);
  const heart=intervalAt(play,599);
  assert.deepEqual([heart.start,heart.end,heart.key,heart.scene.explanatory.id],[578.74,634.68,'A14','R040-HEART-AND-ACTION']);
  for(const [t,pin] of [[581,'intention'],[602,'effect'],[619,'pause'],[601.5,'effect'],[592,'intention']]){
    const cue=recordingVisualAt(heart,t-heart.start);
    assert.equal(cue.view,'diagram');
    assert.equal(heart.scene.explanatory.labels[cue.highlight].id,pin);
  }
  assert.equal(heart.scene.explanatory.labels.every(l=>l.detail.en && l.detail.es),true);
  assert.ok(readFileSync(new URL('../public'+heart.scene.explanatory.url,import.meta.url),'utf8').includes('id="ripple"'));
  // An opted-in row must not displace any existing fallback. Unselected and pending rows cannot enter gaps.
  const staged=compileRecordingFilm(f,lessons);
  const collision={...heart,start:480,end:500};
  const guarded=combineReviewedPrefix(staged.map(r=>r.id===heart.id?collision:r),old,f.reviewedThrough,[heart.id,'EMU-L26-R040-B08']);
  assert.deepEqual(guarded,combineReviewedPrefix(staged,old,f.reviewedThrough));
  for(const lang of ['en','es']){
    const scene=buildWatchScenes(lessons.get('A14'),lang)[3];
    assert.equal(scene.explanatory?.id,'A14-S04-D01');
    assert.equal(buildWatchScenes(lessons.get('A14'),lang)[4].explanatory?.id,'A14-S05-D01');
    assert.deepEqual(scene.cues,[]);
    assert.equal(buildWatchScenes(lessons.get('A14'),lang)[2].explanatory.id,'A14-S03-D01');
  }
});
