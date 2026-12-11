import test from 'node:test';
import assert from 'node:assert/strict';
import {explanatoryVisuals,explanatoryVisual} from '../src/data/explanatory-visuals.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {filterSourceScenesForEdit,resolveSourceEditPlayback} from '../src/lib/source-edit-timeline.js';
import {compileRecordingFilm,getRecordingFilm,recordingVisualAt} from '../src/lib/recording-first.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';

test('authored explanations have a bilingual lesson home and verified cues that survive recording edits',()=>{
 for (const [concept,visual] of Object.entries(explanatoryVisuals)){
  const rows=compileRecordingFilm(getRecordingFilm(visual.source),new Map());
  const edit=resolveSourceEditPlayback(sourceEditPlayback[visual.source]);
  const row=filterSourceScenesForEdit(rows,edit.timeline).find(r=>r.id===visual.beat);
  assert.ok(row);
  const replacement=explanatoryVisual(concept);
  assert.equal(row.scene.explanatory,replacement);
  assert.ok(Object.values(lessonLedgerAdditions).flat().some(x=>x.concept===concept&&x.source===visual.source));
  assert.equal(recordingVisualAt(row,0).highlight,undefined);
  for(const locale of [visual.en,visual.es]) assert.equal(locale.labels.length,3);
  if (replacement!==visual) {
    assert.equal(replacement.variant,'imported');
    assert.ok(row.scene.cues.every(c=>c.highlight==null));
    continue;
  }
  assert.equal(row.scene.cues.length,visual.cues.length);
  visual.cues.forEach(([at,highlight],i)=>{
    const edited=edit.timeline.sourceToEdited(at);
    assert.ok(Number.isFinite(edited));
    assert.ok(at>=row.start&&at<row.end);
    assert.ok(!i||visual.cues[i-1][0]<at);
    assert.equal(recordingVisualAt(row,edit.timeline.editedToSource(edited+.10)-row.start).highlight,highlight);
  });
 }
});

test('the replacement cup diagram follows the canonical bilingual lesson without the older source clock',async()=>{
 const {buildWatchScenes,sectionVisualAt}=await import('../src/lib/lesson-watch.js');
 const lesson={lesson_key:'A04',ordered_sections_en:[{heading:'One'},{heading:'Two'},{heading:'Shalem: The Affirmative Center'}],ordered_sections_es:[{heading:'Uno'},{heading:'Dos'},{heading:'Shalem: El centro afirmativo'}]};
 for(const language of ['en','es']){
  const watch=buildWatchScenes(lesson,language);
  assert.equal(watch[2].explanatory?.id,'A04-S03-D01');
  assert.deepEqual(watch[2].cues,[]);
  assert.equal(sectionVisualAt(watch[2],0).view,'diagram');
  assert.equal(watch[1].explanatory,null);
  const wrong={...lesson,['ordered_sections_'+language]:[{heading:'Other'},{heading:'Other'},{heading:'Incorrect'}]};
  assert.equal(buildWatchScenes(wrong,language)[2].explanatory,null);
 }
});
