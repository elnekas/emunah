import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {citationsForRecording} from '../src/lib/torah-citations.js';
import {r060SourceRows,r060RelationLabels} from '../src/lib/r060-source-panel.js';
const native=citationsForRecording('EMU-L26-R060'),rows=r060SourceRows(native);
test('R060: all 21 native works, edition text and notes retained by reference, no spoken attribution or new quotation',()=>{
  assert.equal(rows.length,21);assert.equal(new Set(native.map(x=>x.id)).size,21);
  assert(rows.every((row,i)=>row.citation===native[i]&&Object.hasOwn(r060RelationLabels,row.kind)&&r060RelationLabels[row.kind].length===2));
  assert.equal(rows.filter(r=>r.relatedAt!==null).length,20);
  assert.equal(rows.find(r=>r.citation.id==='isaiah-49-6-light-to-nations').relatedAt,null);
  assert.equal(rows.find(r=>r.citation.id==='genesis-2-17-do-not-eat').relatedAt,466.07);
  assert.equal(rows.find(r=>r.citation.id==='sanhedrin-11b-intercalation').relatedAt,1463.99);
  assert.equal(r060SourceRows([{id:'hypothetical-future-reading',at:100}])[0].relatedAt,null);
});
test('R060: related texts distinguished from spoken quotations in both languages, only ready original clock and validated onSeek',()=>{
  const panel=readFileSync(new URL('../src/components/home/R060TorahMentions.jsx',import.meta.url),'utf8');
  assert.match(panel,/if\(!ready\|\|!rows\.length\) return null/);assert.match(panel,/onSeek\(relatedAt\)/);
  assert.match(panel,/Related readings/);assert.match(panel,/Lecturas relacionadas/);assert.doesNotMatch(panel,/Jump to mention|Selected references verified/);
});
