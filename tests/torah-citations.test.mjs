import test from 'node:test';
import assert from 'node:assert/strict';
import { citationsForLesson, citationsForRecording } from '../src/lib/torah-citations.js';

test('Issue 5 lesson sources keep bilingual context and do not invent recording timestamps', () => {
 const a08 = citationsForLesson('A08');
 const a15 = citationsForLesson('A15');
 for (const [refs,ids] of [
  [a08,['yerushalmi-orlah-proverb','ramchal-daat-tevunot-earned-good','likutei-halakhot-gifting-objection']],
  [a15,['bereshit-rabbah-8-5-angels','ramchal-daat-tevunot-earned-good','likutei-halakhot-gifting-objection']],
 ]) for (const id of ids) {
  const citation = refs.find(x => x.id === id);
  assert(citation?.url && citation.he && citation.en && citation.es);
  assert(citation.notes?.en && citation.notes?.es);
  assert.deepEqual(citation.mentions,[]);
  const match = citationsForRecording('EMU-DRIVE-CATALOG-48').find(x=>x.id===id);
  if (id==='yerushalmi-orlah-proverb') assert(!match);
  else assert(match?.parallel && match?.relatedReading && match.at===undefined);
 }
});

test('Native 35 keeps the recognizable Shabbat citation timed and written parallels untimed',()=>{
 const src=citationsForRecording('EMU-NATIVE-2026-11-03-R35');
 assert.equal(src.find(c=>c.id==='shabbat-10b-known-shabbat').at,1390.9);
 for(const id of ['tanya-retied-cord','likutei-halakhot-gifting-objection']){
   const c=src.find(q=>q.id===id);
   assert(c?.relatedReading && c?.parallel && c.at===undefined);
 }
 const foot=citationsForLesson('A15').find(c=>c.id==='tanya-retied-cord');
 assert(foot?.he&&foot?.en&&foot?.es&&foot.mentions.length===0);
});
