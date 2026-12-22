import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceIntervals,intervalAt} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR042Hunger} from '../src/data/recording-r042-hunger.js';
import {geminiCourseDiagrams} from '../src/data/gemini-course-assets.js';
const source='EMU-L26-R042';
test('R042 removes only the inaccurate chapter and adds the original-clock A09 §6 diagram',()=>{
  const rows=sourceIntervals(source,new Map());
  assert.deepEqual(rows.map(x=>[x.start,x.end,x.lesson,x.ordinal]),[[163.9,213.9,'A08',3],[351.35,457.39,'A15',undefined],[569.2,642.4,'A08',undefined],[895.92,961.02,'A15',undefined],[1089.48,1194.74,'A15',undefined],[1258.64,1315.09,'A08',undefined],[1343.78,1384.98,'A16',undefined],
    [1429.50,1470.67,'A16',undefined],[1499.13,1550.39,'A09',6],[1580.3,1600.56,'A09',7],
    [1699.75,1769.65,'A09',7],
    [1793.69,1843.37,'A09',undefined],
    [1896.48,1927.59,'A09',undefined],[1981.11,2030.38,'A09',undefined],[2087.26,2130.02,'A09',undefined],[2130.02,2169.77,'A09',undefined],[2169.77,2198.26,'A09',6],[2337.47,2367.41,'A09',undefined],[2415.58,2426.40,'A09',undefined]]);
  assert.equal(intervalAt(rows,340),null);
  assert.equal(intervalAt(rows,2198.26),null);
  const row=intervalAt(rows,2180);
  assert.equal(row.scene.explanatory.url,geminiCourseDiagrams['A09-S06-D01'].url);
  const highlight=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
  assert.deepEqual([highlight(2170),highlight(2172.1),highlight(2175),highlight(2180),highlight(2195)],[undefined,'hunger_signal','junction','directed_response','directed_response']);
  assert.deepEqual(row.scene.cues.map(c=>+(c.at+row.start).toFixed(2)),[2171.97,2174.15,2178.91]);
});
test('other recordings and exact competing intervals are not rewritten',()=>{
  const row={type:'topic',lesson:'A09',language:'es',heading:'Escuchar el cuerpo sin darle el mando',start:2130.02,end:2188.48,scene:{}};
  const exact={type:'passage',start:2188.48,end:2200,scene:{}};
  const rows=[row,exact];
  assert.equal(refineR042Hunger('T17',rows),rows);
  assert.deepEqual(refineR042Hunger(source,rows),rows);
});

test('R042 restores the angels discussion as an A15 application, with no invented source citation',()=>{
  const rows=sourceIntervals(source,new Map());
  const row=intervalAt(rows,443);
  assert.equal(row.scene.explanatory.url,geminiCourseDiagrams['A15-APP-CATALOG-48-V07-D01'].url);
  assert.equal(row.heading,'La objeción de los ángeles y la misericordia');
  assert.equal(row.language,'es');
  assert.equal(intervalAt(rows,457.39),null);
  assert.equal(intervalAt(rows,501),null);
  const highlight=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
  assert.deepEqual([highlight(356),highlight(367),highlight(401),highlight(445)],[undefined,'our_work','can_fail','mercy_possible']);
  assert.deepEqual(row.scene.cues.map(c=>+(c.at+row.start).toFixed(2)),[366.43,399.06,442.57]);
});

test('R042 gives the anonymous-versus-known comparison its exact A08 art, not a ruling',()=>{
  const rows=sourceIntervals(source,new Map());
  const row=intervalAt(rows,620);
  assert.equal(row.scene.explanatory.url,geminiCourseDiagrams['A08-APP-NATIVE-35-V14-D01'].url);
  assert.equal(row.language,'es');
  assert.equal(intervalAt(rows,569.19),null);
  assert.equal(intervalAt(rows,642.4),null);
  assert.equal(intervalAt(rows,651),null);
  const highlight=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
  assert.deepEqual([highlight(570),highlight(590),highlight(604),highlight(630)],['anonymous_dignity','anonymous_dignity','known_care','known_care']);
  assert.match(row.scene.explanatory.labels.find(x=>x.id==='known_care').detail.es,/¿qué cambia/);
  assert.equal(row.ordinal,undefined);
  const old={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
  const existing={type:'passage',start:566,end:600,scene:{}};
  const withExisting=refineR042Hunger(source,[old,existing]);
  assert.ok(withExisting.includes(existing));
  assert.ok(!withExisting.some(x=>x.id==='R042-GIVING-56920'));
});

test('R042 dinner illustration remains separate from the giving and prayer discussions',()=>{
 const rows=sourceIntervals(source,new Map());
 const row=intervalAt(rows,930);
 assert.equal(row.scene.explanatory.url,'/visuals/source-watch/R042-RECEIVING-WITHOUT-PRETENDING.svg');
 assert.equal(row.lesson,'A15');
 assert.equal(row.ordinal,undefined);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([active(898),active(920),active(930)],['screen','known','bowl']);
 assert.equal(intervalAt(rows,700),null);
 assert.equal(intervalAt(rows,961.02),null);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:900,end:910,scene:{}};
 const conflicting=refineR042Hunger(source,[stale,exact]);
 assert.ok(conflicting.includes(exact));assert.ok(!conflicting.some(r=>r.id==='R042-DINNER-89592'));
 assert.ok(conflicting.some(r=>r.id==='R042-GIVING-56920'));
});

test('R042 separates chosen effort from mercy on the original clock without overwriting exact timing',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1132);
 assert.equal(row.scene.explanatory.url,"/visuals/source-watch/R042-WORK-AND-MERCY.svg");
 assert.equal(row.lesson,'A15'); assert.equal(row.ordinal,undefined);
 assert.equal(intervalAt(rows,1089.47),null); assert.equal(intervalAt(rows,1194.74),null);
 assert.equal(intervalAt(rows,1230.37),null);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1090,1094,1120,1132,1155,1166].map(active),[undefined,'laid_stone','opening','foundation','laid_stone','foundation']);
 assert.match(row.scene.explanatory.labels[0].detail.es,/sigue siendo el ideal/);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1110,end:1120,scene:{}};
 const conflicting=refineR042Hunger(source,[stale,exact]);
 assert.ok(conflicting.includes(exact)); assert.ok(!conflicting.some(x=>x.id==='R042-WORK-108948'));
 assert.ok(conflicting.some(x=>x.id==='R042-DINNER-89592'));
});

test('R042 exam illustration describes equal grades, not equal prizes',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1270);
 assert.equal(row.scene.explanatory.url,"/visuals/source-watch/R042-SAME-GRADE-DIFFERENT-WORK.svg");
 assert.equal(row.lesson,'A08'); assert.equal(row.ordinal,undefined);
 assert.equal(intervalAt(rows,1258.63),null); assert.equal(intervalAt(rows,1315.09),null);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1259,1265,1268,1283,1289,1307].map(active),[undefined,'copied','earned','care','difference','earned']);
 assert.match(row.scene.explanatory.labels[3].detail.es,/si el regalo fuera igual/);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1260,end:1270,scene:{}};
 const result=refineR042Hunger(source,[stale,exact]);
 assert.ok(result.includes(exact)); assert.ok(!result.some(x=>x.id==='R042-EXAM-125864'));
 assert.ok(result.some(x=>x.id==='R042-WORK-108948'));
});

test('R042 matches the horse and rider figure only to the narrated positive care example',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1597);
 assert.equal(row.scene.explanatory.url,geminiCourseDiagrams['A09-S07-D01'].url);
 assert.equal(row.ordinal,7);
 assert.equal(intervalAt(rows,1573),null);
 assert.equal(intervalAt(rows,1600.56),null); assert.equal(intervalAt(rows,1610),null);
 assert.deepEqual(row.scene.explanatory.labels.map(x=>x.id).sort(),['horse_power','rider_route']);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1581,1584,1597,1585].map(active),[undefined,'rider_route','horse_power','rider_route']);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1584,end:1585,scene:{}};
 const more=refineR042Hunger(source,[stale,exact]);
 assert.ok(more.includes(exact));assert.ok(!more.some(x=>x.id==='R042-HORSE-158030'));
});

test('R042 planning reuses the hunger figure but has independent original-clock cues',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1536), late=intervalAt(rows,2180);
 assert.equal(row.scene.explanatory.url,late.scene.explanatory.url);
 assert.notEqual(row.scene.explanatory.id,late.scene.explanatory.id);
 assert.equal(row.ordinal,6);
 assert.equal(intervalAt(rows,1499.12),null); assert.equal(intervalAt(rows,1550.39),null);
 assert.equal(intervalAt(rows,1471.2),null);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1500,1507,1520,1536,1520].map(active),[undefined,'hunger_signal','junction','directed_response','junction']);
 assert.deepEqual(row.scene.cues.map(c=>+(row.start+c.at).toFixed(2)),[1505.85,1518.21,1534.55]);
 assert.deepEqual(late.scene.cues.map(c=>+(late.start+c.at).toFixed(2)),[2171.97,2174.15,2178.91]);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1518,end:1522,scene:{}};
 const more=refineR042Hunger(source,[stale,exact]);
 assert.ok(more.includes(exact));assert.ok(!more.some(x=>x.id==='R042-PLANNING-149913'));
});

test('R042 frontier diagram uses original-clock treatment, not Native 37 cues',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1467.65);
 assert.equal(row.id,'R042-FRONTIER-142950');
 assert.equal(row.scene.explanatory.url,'/visuals/recording-37-choice-frontier.svg');
 assert.equal(row.lesson,'A16');
 assert.equal(intervalAt(rows,1429.49),null);
 assert.equal(intervalAt(rows,1470.67),null);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1434.39,1436.19,1438.89,1448.23,1468,1437].map(active),['active','settled','ahead','active','active','settled']);
 const stale={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1440,end:1441,scene:{}};
 const more=refineR042Hunger(source,[stale,exact]);
 assert.ok(more.includes(exact));
 assert.ok(!more.some(x=>x.id===row.id));
 assert.ok(more.some(x=>x.id==='R042-PLANNING-149913'));
});

test('R042 care and trust has its own five cues, bookends and reverse seek',()=>{
 const rows=sourceIntervals(source,new Map()), row=intervalAt(rows,1740);
 assert.equal(row.id,'R042-CARE-169975');
 assert.equal(row.scene.explanatory.url,'/visuals/source-watch/R042-CARE-BUILDS-TRUST.svg');
 assert.equal(row.ordinal,7);
 assert.equal(intervalAt(rows,1699.74),null);
 assert.equal(intervalAt(rows,1769.65),null);
 const active=(at)=>row.scene.explanatory.labels[recordingVisualAt(row,at-row.start).highlight]?.id;
 assert.deepEqual([1700,1710,1725,1740,1750,1710].map(active),['plan','prepare','responsibility','trust','unmet','prepare']);
 assert.deepEqual(row.scene.cues.map(c=>+(row.start+c.at).toFixed(2)),[1699.75,1708.89,1723.59,1736.31,1746.79]);
 const old={type:'topic',lesson:'A08',language:'es',heading:'Aceptar un don sin perder dignidad',start:326.86,end:385.16};
 const exact={type:'passage',start:1738,end:1739,scene:{}};
 const more=refineR042Hunger(source,[old,exact]);
 assert.ok(more.includes(exact));
 assert.ok(!more.some(x=>x.id===row.id));
 assert.ok(more.some(x=>x.id==='R042-FRONTIER-142950'));
});
