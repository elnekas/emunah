import test from 'node:test';
import assert from 'node:assert/strict';
import {intervalAt,sourceIntervals} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR045Reality} from '../src/data/recording-r045-reality.js';

const id='EMU-L26-R045';

test('R045 shares the two exact explanations and corrects the personal-fit stretch',()=>{
  const rows=sourceIntervals(id,new Map());
  const need=intervalAt(rows,239),real=intervalAt(rows,509);
  assert.deepEqual([need.start,need.end,need.lesson,need.ordinal],[227.37,282.37,'A17',8]);
  assert.deepEqual([real.start,real.end,real.lesson,real.ordinal],[484.54,517.68,'A16',6]);
  assert.match(need.scene.explanatory.url,/A16-APP-R43-C02-D01\.svg$/);
  assert.match(real.scene.explanatory.url,/A16-S06-D01\.svg$/);
  const fit=intervalAt(rows,936);
  assert.deepEqual([fit.start,fit.end,fit.lesson,fit.ordinal],[912.47,992.49,'A16',7]);
  assert.equal(intervalAt(rows,992.49),null);
  assert.match(fit.heading,/sea para ti/);
  assert.equal(fit.scene.explanatory.url,'/visuals/source-watch/R045-FIT-FILTER.svg');
  assert.equal(intervalAt(rows,520),null);
  assert.equal(intervalAt(rows,1375),null);
  const active=(r,t)=>r.scene.explanatory.labels[recordingVisualAt(r,t-r.start).highlight]?.id;
  assert.deepEqual([active(need,238),active(need,261),active(real,501),active(real,513)],['actual_need','supposed_route','evidence_lens','fantasy']);
  assert.deepEqual(real.scene.explanatory.labels.map(x=>x.id),['evidence_lens','fantasy']);
  assert.deepEqual([active(fit,923),active(fit,950),active(fit,975)],['available','personal_fit','pressure']);
  for(const row of [need,real,fit]){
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

test('an existing exact excerpt in the third timing survives and the old heading does not',()=>{
 const old={type:'topic',lesson:'A17',language:'es',start:927,end:983.18,heading:'Opciones imaginadas y opciones reales'};
 const exact={type:'passage',start:912.47,end:926};
 assert.deepEqual(refineR045Reality(id,[exact,old]),[exact]);
});

test('R045 illustrates the three questions in spoken order, with a distinct warning and no false carryover',()=>{
  const rows=sourceIntervals(id,new Map());
  const lookup=t=>intervalAt(rows,t);
  const active=t=>{ const r=lookup(t); return r.scene.explanatory.labels[recordingVisualAt(r,t-r.start).highlight]?.id; };
  assert.deepEqual([active(1381),active(1384),active(1424),active(1566)],['reality','fit','practical','shortcut']);
  assert.equal(lookup(1514.01),null);
  assert.equal(lookup(1540),null);
  assert.equal(lookup(1595.14),null);
  assert.match(lookup(1381).scene.explanatory.url,/R045-CHECKS-IN-ORDER.svg$/);
});

test('R045 reuses the evidence lens for conjecture and the imagined ideal, without stretching past the speech',()=>{
 const rows=sourceIntervals(id,new Map());
 const active=t=>{const row=intervalAt(rows,t); return row.scene.explanatory.labels[recordingVisualAt(row,t-row.start).highlight].id;};
 assert.deepEqual([active(670),active(677),active(718),active(2585),active(2616)],
   ['evidence_lens','fantasy','evidence_lens','fantasy','evidence_lens']);
 assert.equal(intervalAt(rows,727.01),null);
 assert.equal(intervalAt(rows,2620),null);
 for (const t of [670,2585]) assert.equal(intervalAt(rows,t).scene.explanatory.url,'/visuals/gemini/A16-S06-D01.svg');
});
test('R045 evidence correction preserves any competing exact timing',()=>{
 const old={type:'topic',lesson:'A17',language:'es',start:2569.64,end:2627.46,heading:'Cuando el deseo ya eligió'};
 const exact={type:'passage',start:2573.43,end:2586};
 assert.deepEqual(refineR045Reality(id,[old,exact]),[exact]);
});
