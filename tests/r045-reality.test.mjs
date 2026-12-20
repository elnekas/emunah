import test from 'node:test';
import assert from 'node:assert/strict';
import {intervalAt,sourceIntervals} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR045Reality} from '../src/data/recording-r045-reality.js';

const id='EMU-L26-R045';

test('R045 shares the two exact explanations while leaving the mismatched third stretch unmapped',()=>{
  const rows=sourceIntervals(id,new Map());
  const need=intervalAt(rows,239),real=intervalAt(rows,509);
  assert.deepEqual([need.start,need.end,need.lesson,need.ordinal],[227.37,282.37,'A17',8]);
  assert.deepEqual([real.start,real.end,real.lesson,real.ordinal],[484.54,517.68,'A16',6]);
  assert.match(need.scene.explanatory.url,/A16-APP-R43-C02-D01\.svg$/);
  assert.match(real.scene.explanatory.url,/A16-S06-D01\.svg$/);
  assert.equal(intervalAt(rows,936),null);
  assert.equal(intervalAt(rows,520),null);
  assert.equal(intervalAt(rows,1375).heading,'El segundo filtro: ¿es bueno?');
  const active=(r,t)=>r.scene.explanatory.labels[recordingVisualAt(r,t-r.start).highlight]?.id;
  assert.deepEqual([active(need,238),active(need,261),active(real,501),active(real,513)],['actual_need','supposed_route','evidence_lens','fantasy']);
  assert.deepEqual(real.scene.explanatory.labels.map(x=>x.id),['evidence_lens','fantasy']);
  for(const row of [need,real]){
    const art=row.scene.explanatory;
    assert.equal(art.order.length,art.labels.length);
    assert.ok(art.order.every(id=>art.labels.some(x=>x.id===id&&Number.isFinite(x.x_pct)&&Number.isFinite(x.y_pct))));
  }
});
test('R045 does not override a competing exact excerpt or affect any other class',()=>{
  const old={type:'topic',lesson:'A17',language:'es',start:231.96,end:281.96,heading:'Escuchar la necesidad bajo el impulso'};
  const exact={type:'passage',start:227.37,end:231.96};
  const rows=[exact,old];
  assert.deepEqual(refineR045Reality(id,rows),rows);
  assert.equal(refineR045Reality('T17',rows),rows);
});
