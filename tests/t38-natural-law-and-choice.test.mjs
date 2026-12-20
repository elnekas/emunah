import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {getRecordingFilm,compileRecordingFilm,recordingVisualAt} from '../src/lib/recording-first.js';
import {geminiCourseDiagrams} from '../src/data/gemini-course-assets.js';
import {recordingImportedVisual} from '../src/data/imported-recording-cues.js';
const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).map(l=>{
  for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');return [l.lesson_key,l];
}));
test('T38 B10 reuses the exact A19 art and highlights the original Spanish contrast; neighboring scenes are not opted in',()=>{
  const rows=compileRecordingFilm(getRecordingFilm('T38'),lessons);
  const row=rows.find(r=>r.id==='T38-B10'), art=row.scene.explanatory, canonical=geminiCourseDiagrams['A19-S05-D01'];
  assert.deepEqual([row.start,row.end,row.language,row.key,art.id,art.url],[277.78,306.24,'es','A19','T38-NATURAL-LAW-AND-CHOICE',canonical.url]);
  assert.deepEqual(row.scene.cues.map(c=>[+(c.at+row.start).toFixed(2),art.labels[c.highlight].id]),[[278.86,'physical_law'],[295.10,'moral_agent'],[301.70,'real_paths']]);
  assert.deepEqual([283,296,303].map(t=>art.labels[recordingVisualAt(row,t-row.start).highlight].id),['physical_law','moral_agent','real_paths']);
  assert.ok(art.labels.every(x=>x.detail.es&&x.detail.en));
  assert.equal(recordingImportedVisual(canonical,'T38','T38-B09'),null);
  assert.equal(recordingImportedVisual(canonical,'T38','T38-B11'),null);
  assert.equal(rows.find(r=>r.id==='T38-B11').start,306.24);
  assert.equal(buildWatchScenes(lessons.get('A19'),'es').find(s=>s.explanatory?.id===canonical.id).explanatory,canonical);
  assert.ok(canonical.labels.every(x=>!x.detail));
});
