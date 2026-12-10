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
