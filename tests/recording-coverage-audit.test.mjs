import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

test('the coverage audit counts shipped explanatory SVGs without counting unreviewed spans',()=>{
 const audit=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/audit-recording-coverage.mjs',import.meta.url)),'--json'],{encoding:'utf8'}));
 const r37=audit.rows.find(row=>row.source==='EMU-NATIVE-2026-11-04-R37');
 assert.equal(r37.unreviewed,3);
 assert.equal(r37.reviewedApplicationOccurrences,13);
 assert.equal(r37.draftHomeOccurrences,0);
 assert.ok(r37.placements.some(row=>row.beat.endsWith('-B23')&&row.lesson==='A09'));
 assert.ok(!r37.placements.some(row=>row.beat.endsWith('-B26')));
 const r31=audit.rows.find(row=>row.source==='EMU-NATIVE-2026-10-28-R31');
 assert.equal(r31.unreviewed,0);
 assert.equal(r31.reviewedApplicationOccurrences,1);
 assert.ok(r31.placements.some(row=>row.beat.endsWith('-B13')&&row.lesson==='A08'&&row.end===1492.47));
 const r22=audit.rows.find(row=>row.source==='EMU-NATIVE-2026-07-27-R22');
 assert.equal(r22.reviewedApplicationOccurrences,11);
 assert.equal(r22.unreviewed,2);
});
