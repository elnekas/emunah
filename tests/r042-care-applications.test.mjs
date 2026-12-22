import {draftCareRows,refineR042CareApplications} from '../src/data/recording-r042-care-applications.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source='EMU-L26-R042';
const current=[{id:'care',start:1699.75,end:1769.65},{id:'late-hunger',start:2169.77,end:2198.26}];
const locate=(rows,s)=>rows.find(r=>r.start<=s&&s<r.end);
const active=(row,seconds)=>row?.scene.explanatory.labels[row.scene.cues.filter(c=>c.at<=seconds-row.start).at(-1)?.highlight]?.id;
test('draft only inserts two isolated intervals and is idempotent',()=>{
 const rows=refineR042CareApplications(source,current);
 assert.deepEqual(rows.map(r=>r.id),['care','R042-HORSE-RETURN-179369','R042-REST-CONNECTION-189648','late-hunger']);
 assert.strictEqual(rows[0],current[0]);assert.strictEqual(rows.at(-1),current[1]);
 assert.strictEqual(refineR042CareApplications(source,rows),rows);
 assert.strictEqual(refineR042CareApplications('EMU-L26-R041',current),current);
});
test('avoids competing exact scene, keeps nonconflicting scene',()=>{
 const exact={id:'competing',start:1820,end:1821};
 const result=refineR042CareApplications(source,[exact,...current]);
 assert.ok(result.includes(exact));
 assert.ok(!result.some(x=>x.id==='R042-HORSE-RETURN-179369'));
 assert.ok(result.some(x=>x.id==='R042-REST-CONNECTION-189648'));
});
test('half-open bounds and backwards seek',()=>{
 const [horse,rest]=draftCareRows();
 assert.ok(!locate([horse,rest],1793.68));assert.ok(!locate([horse,rest],1843.37));
 assert.ok(!locate([horse,rest],1896.47));assert.ok(!locate([horse,rest],1927.59));
 assert.deepEqual([1800,1806,1815,1830,1806].map(t=>active(horse,t)),['wander','care','return','structure','care']);
 assert.deepEqual([1902,1906,1918,1924,1902].map(t=>active(rest,t)),['rest','connection','options','routes','rest']);
});
test('art, IDs, labels, and cue lengths are present and consistent',()=>{
 for(const r of draftCareRows()){
  const v=r.scene.explanatory;assert.equal(r.lesson,'A09');assert.equal(r.ordinal,undefined);
  const name=v.url.split('/').at(-1);assert.ok(fs.readFileSync(new URL('../public/visuals/source-watch/'+name,import.meta.url),'utf8').includes('viewBox="0 0 420 300"'));
  assert.equal(v.order.length,v.labels.length);
  assert.deepEqual(v.labels.map(x=>x.id),v.order);
  assert.ok(r.scene.cues.every((c,i)=>c.at>=0&&c.at<r.end-r.start&&c.highlight>=0&&(i===0||c.at>=r.scene.cues[i-1].at)));
 }
});

import {sourceIntervals,intervalAt} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';

test('actual app interval routing and reverse seek select the new figure cues',()=>{
 const rows=sourceIntervals(source,new Map());
 const horse=intervalAt(rows,1815),rest=intervalAt(rows,1918);
 assert.equal(horse.id,'R042-HORSE-RETURN-179369');
 assert.equal(rest.id,'R042-REST-CONNECTION-189648');
 const selected=(at)=>{const r=intervalAt(rows,at);if(!r)return null;return r.scene.explanatory.labels[recordingVisualAt(r,at-r.start).highlight]?.id};
 assert.deepEqual([1800,1806,1815,1830,1806].map(selected),['wander','care','return','structure','care']);
 assert.deepEqual([1902,1906,1918,1924,1902].map(selected),['rest','connection','options','routes','rest']);
 assert.equal(intervalAt(rows,1843.37),null);
 assert.equal(intervalAt(rows,1927.59),null);
 assert.equal(intervalAt(rows,1740).id,'R042-CARE-169975');
});