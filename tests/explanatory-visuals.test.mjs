import test from 'node:test';
import assert from 'node:assert/strict';
import {explanatoryVisuals} from '../src/data/explanatory-visuals.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {filterSourceScenesForEdit,resolveSourceEditPlayback} from '../src/lib/source-edit-timeline.js';
import {compileRecordingFilm,getRecordingFilm,recordingVisualAt} from '../src/lib/recording-first.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';

test('authored explanations have a bilingual lesson home and verified cues that survive recording edits',()=>{
 for (const [concept,visual] of Object.entries(explanatoryVisuals)){
  const rows=compileRecordingFilm(getRecordingFilm(visual.source),new Map());
  const edit=resolveSourceEditPlayback(sourceEditPlayback[visual.source]);
  const row=filterSourceScenesForEdit(rows,edit.timeline).find(r=>r.id===visual.beat);
  assert.ok(row); assert.equal(row.scene.explanatory,visual);
  assert.ok(Object.values(lessonLedgerAdditions).flat().some(x=>x.concept===concept&&x.source===visual.source));
  assert.equal(recordingVisualAt(row,0).highlight,undefined);
  for(const locale of [visual.en,visual.es]) assert.equal(locale.labels.length,3);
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
