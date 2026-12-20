import test from 'node:test';
import assert from 'node:assert/strict';
import { citationsForLesson, citationsForRecording } from '../src/lib/torah-citations.js';
test('R061 jumps to the two recognizable scriptural references and separates related commentary',()=>{
 const refs=citationsForRecording('EMU-L26-R061');
 const timed=refs.filter(r=>Number.isFinite(r.at));
 assert.deepEqual(timed.map(r=>[r.id,r.at,r.url]),[
   ['exodus-20-15-sounds',333.25,'https://www.sefaria.org/Exodus.20.15'],
   ['exodus-20-16-speak',391.09,'https://www.sefaria.org/Exodus.20.16'],
 ]);
 assert.ok(timed.every(r=>!r.parallel&&r.notes.en&&r.notes.es));
 assert.ok(refs.every(r=>r.he&&r.en&&r.es));
 assert.deepEqual(refs.filter(r=>r.relatedReading).map(r=>r.id),['rashi-exodus-20-15-seeing','makkot-24a-1-first-two']);
 assert.ok(refs.filter(r=>r.relatedReading).every(r=>r.parallel&&r.at===undefined));
 assert.ok(!citationsForLesson('A01').some(r=>r.mentions.some(m=>m.sourceKey==='EMU-L26-R061')));
 const earlier=citationsForRecording('EMU-L26-R058').filter(r=>r.id==='exodus-20-16-speak'||r.id==='makkot-24a-1-first-two');
 assert.deepEqual(earlier.map(r=>r.at),[2084.5,2087.04]);
});
