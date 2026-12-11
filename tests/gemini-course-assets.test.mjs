import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {geminiCourseDiagrams,geminiCoursePlacements,geminiCourseArt,geminiCourseApplications} from '../src/data/gemini-course-assets.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';
import {explanatoryVisual,lessonExplanatoryVisual} from '../src/data/explanatory-visuals.js';
import {importedLessonArt} from '../src/data/imported-lesson-assets.js';
const lang=['en','es'];
test('all 317 visual assets are matched by exact stable lesson or application keys',()=>{
  assert.deepEqual([Object.keys(geminiCourseDiagrams).length,Object.keys(geminiCoursePlacements).length,Object.keys(geminiCourseApplications).length,Object.keys(geminiCourseArt).length],[215,153,62,102]);
  for(const [slot,p] of Object.entries(geminiCoursePlacements)){
    const [key,idx]=slot.split(':');
    for(const l of lang){
      const v=lessonExplanatoryVisual(key,+idx,l,p[l]);
      assert.equal(v?.id,p.concept);
      assert.ok(statSync('public'+v.url).size>0);
      assert.equal(lessonExplanatoryVisual(key,+idx,l,p[l]+' unverified different heading'),null);
    }
  }
  const concepts=new Set(Object.values(lessonLedgerAdditions).flat().map(item=>item.concept));
  for(const [concept,id] of Object.entries(geminiCourseApplications)){
    assert.ok(concepts.has(concept));
    assert.equal(explanatoryVisual(concept)?.id,id);
    assert.ok(statSync('public'+explanatoryVisual(concept).url).size>0);
  }
  for(const [slot,p] of Object.entries(geminiCourseArt)){
    const [key,idx]=slot.split(':');
    for(const l of lang){
      const art=importedLessonArt(key,+idx,l,p[l]);
      assert.equal(art?.url,p.url);
      assert.ok(art.alt && statSync('public'+art.url).size>0);
      assert.equal(importedLessonArt(key,+idx,l,p[l]+' unverified different heading'),null);
    }
  }
});
