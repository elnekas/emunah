import test from 'node:test';
import assert from 'node:assert/strict';
import {compileRecordingFilm, recordingVisualAt, validateRecordingFilm} from '../src/lib/recording-first.js';
const draft={sourceKey:'TEST',language:'en',duration:45,beats:[
 {id:'TEST-01',start:0,end:5,status:'noninstructional',title:'Opening'},
 {id:'TEST-02',start:5,end:22,status:'ledger-gap',concept:'gift-and-pressure',title:'When a gift is pressure',labels:['A gift','A demand'],visualCues:[{at:3,highlight:0},{at:12,highlight:1}]},
 {id:'TEST-03',start:22,end:45,status:'unreviewed',title:'Alignment pending'},
]};
test('a source timeline is one contiguous recording, without excising opening or unreviewed minutes',()=>{
 const report=validateRecordingFilm(draft);
 assert.equal(report.ok,true);
 assert.equal(report.gaps,1);
 const result=compileRecordingFilm(draft,new Map());
 assert.equal(result[0].scene.figure,null);
 assert.equal(result[1].scene.figure.steps[1].primary,'A demand');
 assert.equal(result[2].scene.clip.duration_seconds,23);
 assert.equal(recordingVisualAt(result[1],12.1).highlight,1);
 assert.equal(recordingVisualAt(result[1],0).hold,true);
});
test('missing time, overlapping time or a made-up section cannot quietly count as complete',()=>{
 for (const start of [4,7]) assert.equal(validateRecordingFilm({...draft,beats:draft.beats.map((b,i)=>i===1?{...b,start}:b)}).ok,false);
 assert.equal(validateRecordingFilm({...draft,beats:draft.beats.map((b,i)=>i===1?{...b,status:'mapped',lesson:'A06',ordinal:2}:b)}).ok,false);
});
test('a changed published heading is visibly under review, never silently wired to a new ordinal',()=>{
 const recording={...draft,beats:draft.beats.map((b,i)=>i===1?{...b,status:'mapped',lesson:'A06',ordinal:2,canonicalHeading:'The original other heading'}:b)};
 assert.equal(validateRecordingFilm(recording).ok,true);
 assert.equal(compileRecordingFilm(recording,new Map()).at(1).type,'unreviewed');
});

test('reviewed class applications keep their art and timing without looking unplaced', async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 for (const [source,concept,lesson,ordinal,count,first,asset] of [
  ['T22','T22.C01','A18',10,2,1049.19,'recording-22-water.svg'],
  ['T22','T22.C02','A18',10,1,1264.97,'recording-22-water.svg'],
  ['EMU-L26-R054','R54.C01','A14',4,5,113.7,'recording-54-workshop.svg'],
 ]){
  const rows=compileRecordingFilm(getRecordingFilm(source),new Map()).filter(x=>x.concept===concept);
  assert.equal(rows.length,count); assert.equal(rows[0].start,first);
  for(const row of rows){
   assert.deepEqual(row.application,{lesson,ordinal});
   assert.equal(row.scene.image.url,'/visuals/'+asset);
  }
 }
 assert.equal(compileRecordingFilm(draft,new Map())[1].application,null);
 assert.equal(compileRecordingFilm(getRecordingFilm('T22'),new Map()).find(x=>x.id==='T22-B13').type,'unreviewed');
});

test('R043 joins the same illustration and exact public jumps to Lessons 6 and 16',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-L26-R043';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map()).filter(r=>r.application);
 assert.equal(rows.length,18);
 for(const [lesson,concept,ordinal,at] of [
  ['A16','R43.C01',6,274.7],['A16','R43.C02',6,620.64],
  ['A16','R43.C03',7,1296.34],['A06','R43.C04',4,1691.16],
 ]){
  const item=lessonLedgerAdditions[lesson].find(x=>x.concept===concept);
  assert.equal(item.time,at); assert.equal(item.after,ordinal);
  assert(item.en.length>=4&&item.es.length>=4);
  const shots=rows.filter(r=>r.concept===concept);
  assert(shots.some(r=>r.start===at));
  for(const r of shots){
   assert.deepEqual(r.application,{lesson,ordinal});
   assert.equal(r.scene.image.url,'/visuals/recording-43-paths.svg');
  }
 }
});

test('Native #38 shares its illustrations and exact original-clock anchors with Lesson 9',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-NATIVE-2026-11-04-R38';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 for(const [suffix,ordinal,at,art] of [
  ['v07',5,584.26,'class-taste-and-commitment.svg'],
  ['v09',5,770.18,'class-signal-and-choice.svg'],
  ['v16',6,1840.10,'class-motives-for-helping.svg'],
 ]){
  const concept='Native-38.'+suffix;
  const item=lessonLedgerAdditions.A09.find(x=>x.concept===concept);
  const row=rows.find(x=>x.concept===concept);
  assert.equal(item.source,source);
  assert.equal(item.time,at);
  assert.equal(item.after,ordinal);
  assert(at>=row.start && at<row.end);
  assert.deepEqual(row.application,{lesson:'A09',ordinal});
  assert.equal(row.scene.image.url,'/visuals/'+art);
  assert.equal(item.artwork,row.scene.image.url);
  assert.equal(item.en.length,item.es.length);
 }
});

test('Catalog 48 shares six concepts and eight chronological scenes with Lessons 8 and 15',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-DRIVE-CATALOG-48';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 for(const [key,concept,n,anchor,total] of [['A08','Catalog-48.v05',6,442.44,1],['A15','Catalog-48.v07',1,646.08,3],['A08','Catalog-48.v08',6,806.84,1],['A15','Catalog-48.v17',10,1945.62,1],['A15','Catalog-48.v18',10,2082.24,1],['A15','Catalog-48.v19',10,2218.12,1]]){
  const item=lessonLedgerAdditions[key].find(x=>x.concept===concept);
  const scenes=rows.filter(r=>r.concept===concept);
  assert.equal(item.time,anchor); assert.equal(item.source,source);
  assert.equal(scenes.length,total);
  assert(scenes.some(r=>anchor>=r.start&&anchor<r.end));
  for(const r of scenes){
   assert.deepEqual(r.application,{lesson:key,ordinal:n});
   assert.equal(r.scene.image.url,item.artwork);
  }
 }
});

test('Native 35 shares prior lesson illustrations and gives the retied thread an exact lesson home',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-NATIVE-2026-11-03-R35';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 for (const [suffix,concept,lesson,ordinal,at] of [
  ['B10','Native-35.v10','A08',6,547],['B13','Catalog-48.v07','A15',1,988.08],
  ['B17','Catalog-48.v18','A15',10,1656],['B18','Native-35.v18','A15',10,1844],
  ['B19','Native-35.v19','A15',10,2003.78],['B20','Native-35.v19','A15',10,2131.78],
 ]) {
   const item=lessonLedgerAdditions[lesson].find(x=>x.concept===concept);
   const row=rows.find(x=>x.id===source+'-'+suffix);
   assert.equal(row.concept,concept);
   assert.deepEqual(row.application,{lesson,ordinal});
   assert.equal(row.scene.image.url,item.artwork);
   assert(row.start<=at && at<row.end);
   if(item.source!==source)assert(item.additionalOccurrences.some(o=>o.source===source&&o.beat===row.id&&o.time===at));
 }
});

test('Native 35 closing pass separates the recap, Shabbat, prayer and Adam scenes',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-11-03-R35', film=getRecordingFilm(source);
 const rows=compileRecordingFilm(film,new Map());
 assert.equal(film.beats.filter(b=>b.status==='unreviewed').length,0);
 assert.equal(film.beats[0].status,'noninstructional');
 assert.equal(film.beats.find(b=>b.id.endsWith('B15a')).concept,'A09.s1');
 for(const [slice,lesson,ordinal,art] of [['B15b','A08',6,'class-known-shabbat-gift.svg'],['B15c','A15',1,'class-effort-and-mercy.svg'],['B21','A09',6,'class-impulse-and-excuse.svg']]){
   const row=rows.find(x=>x.id.endsWith(slice));
   assert.deepEqual(row.application,{lesson,ordinal});
   assert.equal(row.scene.image.url,'/visuals/'+art);
 }
});

test('Native 26 routes five English scenes to exact bilingual applications in Lessons 1, 2 and 4',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-NATIVE-2026-10-14-R26', rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 for(const [concept,lesson,ordinal,anchor] of [['NV26.B05','A01',1,304.57],['DAAT.R01','A02',7,977.48],['NV26.B27','A04',3,1774.14],['NV26.B31','A04',3,2053.71],['NV26.B33','A04',3,2194.6]]){
  const row=rows.find(b=>b.concept===concept), item=lessonLedgerAdditions[lesson].find(i=>i.concept===concept);
  assert.equal(item.source,source);
  assert.equal(item.time,anchor);
  assert(anchor>=row.start&&anchor<row.end);
  assert.deepEqual(row.application,{lesson,ordinal});
  assert(row.scene.image.url.startsWith('/visuals/'));
  if(item.artwork)assert.equal(row.scene.image.url,item.artwork);
  assert(item.en.length>=4&&item.en.length===item.es.length);
 }
});

test('Native 26 closes five reviewed scenes without endorsing the photon analogy as physics',async()=>{
 const source='EMU-NATIVE-2026-10-14-R26';
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const film=getRecordingFilm(source);
 assert.equal(film.beats.filter(b=>b.status==='unreviewed').length,0);
 const rows=compileRecordingFilm(film,new Map());
 for(const [concept,lesson,ordinal] of [['NV26.B19','A03',2],['NV26.B21','A03',2],['NV26.B22','A03',2],['NV26.B16','A04',3],['NV26.B35','A04',3]]){
  const row=rows.find(x=>x.concept===concept);
  const item=lessonLedgerAdditions[lesson].find(x=>x.concept===concept);
  assert.deepEqual(row.application,{lesson,ordinal});
  assert(item.time>=row.start&&item.time<row.end);
  assert.equal(row.scene.image.url,item.artwork);
  assert.equal(item.en.length,item.es.length);
 }
 const physics=lessonLedgerAdditions.A03.find(x=>x.concept==='NV26.B19');
 assert.equal(physics.references.length,2);
 assert(physics.en[1].includes('no photon rest frame'));
});

test('Native 22 maps six scenes of testimony, responsibility and self-image to shared study examples',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const src='EMU-NATIVE-2026-07-27-R22', rows=compileRecordingFilm(getRecordingFilm(src),new Map());
 for(const [id,k,ord,at] of [['07','A01',2,536],['08','A01',2,601.4],['11','A01',2,687.56],['15','A15',3,1303.88],['16','A12',1,1374.42],['17','A12',1,1426.62]]){
  const row=rows.find(r=>r.id===src+'-B'+id);
  const item=lessonLedgerAdditions[k].find(i=>i.concept===row.concept);
  assert.deepEqual(row.application,{lesson:k,ordinal:ord});
  assert.equal(item.time,at);
  assert(at>=row.start&&at<row.end);
  assert.equal(item.artwork,row.scene.image.url);
  assert.equal(item.en.length,item.es.length);
 }
});

test('Spanish Native #37 B30 reuses the Lesson 9 compass and an exact back-link',async()=>{
 const {getRecordingFilm,verifiedApplicationOccurrences}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const item=lessonLedgerAdditions.A09.find(x=>x.concept==='Native-38.v18');
 const [occurrence]=verifiedApplicationOccurrences(item);
 assert.equal(occurrence.time,1773.20);
 assert.equal(occurrence.source,source);
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const row=rows.find(r=>r.id===occurrence.beat);
 assert.deepEqual(row.application,{lesson:'A09',ordinal:7});
 assert.equal(row.scene.explanatory.variant,'imported');
 assert.equal(row.scene.cues.length,0);
 assert.equal(rows.find(r=>r.id===source+'-B26').application,null);
});

test('the Native #37 mercy and nickname scenes resolve only to their exact lesson examples',async()=>{
 const {getRecordingFilm,verifiedApplicationOccurrences}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 for(const [lesson,ordinal,concept,beat,at] of [['A15',10,'Native-35.v18','B07',323.72],['A08',6,'Native-35.v10','B09',415.90]]){
  const item=lessonLedgerAdditions[lesson].find(x=>x.concept===concept);
  const [o]=verifiedApplicationOccurrences(item);
  assert.deepEqual([o.source,o.beat,o.time],[source,source+'-'+beat,at]);
  assert.equal(verifiedApplicationOccurrences({...item,additionalOccurrences:[{...o,time:at-1}]}).length,0);
  const row=rows.find(x=>x.id===o.beat);
  assert.deepEqual(row.application,{lesson,ordinal});
  assert.equal(row.scene.explanatory.variant,'imported');
  assert.equal(row.scene.cues.length,0);
 }
});

test('Native #37 separates the moving-frontier example from the remaining free-choice recap',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const example=rows.find(x=>x.id===source+'-B12');
 const recap=rows.find(x=>x.id===source+'-B12b');
 assert.deepEqual(example.application,{lesson:'A16',ordinal:5});
 assert.deepEqual([example.start,example.end,recap.start,recap.end],[586.88,607,607,628.64]);
 assert.equal(example.scene.explanatory.id,'NV37-B12-frontier');
 assert.deepEqual(recap.application,{lesson:'A16',ordinal:5});
 assert.equal(recap.scene.explanatory.id,'NV37-B12b-choice-lenses');
 assert.equal(recap.scene.cues.length,0);
});

test('Native #37 symptom and need resolve to Lesson 9, without conflating pressure or adjacent scenes',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const e=rows.find(x=>x.id===source+'-B38');
 assert.deepEqual(e.application,{lesson:'A09',ordinal:7});
 assert.deepEqual([e.start,e.end],[2221.54,2296.94]);
 assert.equal(e.scene.explanatory.id,'NV37-B38-need');
 assert.equal(e.scene.cues.length,0);
 const pressure=rows.find(x=>x.id===source+'-B36');
 assert.deepEqual(pressure.application,{lesson:'A09',ordinal:7});
 assert.deepEqual([pressure.start,pressure.end],[2089.76,2116.74]);
 assert.equal(pressure.scene.explanatory.id,'NV37-B36-pressure');
 assert.equal(pressure.scene.cues.length,0);
 assert.notEqual(pressure.scene.explanatory.id,e.scene.explanatory.id);
 assert.equal(pressure.end,rows.find(x=>x.id===source+'-B37').start);
});

test('the Three Weeks closing shows the continuing relationship and exposes the Haggadah entry',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {batch2Mentions,batch2Citations}=await import('../src/data/edited-classes-2026-12-08-batch2.js');
 const key='EMU-NATIVE-2026-07-27-R22';
 const row=compileRecordingFilm(getRecordingFilm(key),new Map()).find(x=>x.id===key+'-B23');
 assert.deepEqual(row.application,{lesson:'A12',ordinal:10});
 assert.equal(row.scene.explanatory.id,'NV22-B23-consolation');
 const q=batch2Mentions.find(x=>x.id==='haggadah-vehi-sheamda');
 assert.equal(q.sourceKey,key);
 assert(q.at>=row.start&&q.at<row.end);
 assert.equal(q.at,2326);
 assert(batch2Citations[q.id].he.includes('שֶׁעָמְדָה'));
});

test('R22 keeps the consolation teaching and the translation question separate',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-07-27-R22';
 const film=getRecordingFilm(source);
 const rows=compileRecordingFilm(film,new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.deepEqual(by('B18').application,{lesson:'A12',ordinal:10});
 assert.equal(by('B18').scene.explanatory.id,'A01-S07-D01');
 const q=film.beats.find(b=>b.id===source+'-B18b');
 assert.deepEqual([q.lesson,q.ordinal],['A01',7]);
 assert.equal(by('B18').end,q.start);
 assert.equal(by('B18c').start,q.end);
 assert.equal(by('B18c').type,'unreviewed');
});

test('R22 mourning reorients rather than repeating the adjacent consolation visual',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-07-27-R22';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.deepEqual(by('B21').application,{lesson:'A12',ordinal:10});
 assert.deepEqual([by('B21').start,by('B21').end],[1989.2,2136.7]);
 assert.equal(by('B21').scene.explanatory.id,'NV22-B21-reorient');
 assert.equal(by('B21').scene.cues.length,0);
 assert.deepEqual(by('B20').application,{lesson:'A12',ordinal:10});
 assert.equal(by('B20').scene.explanatory.id,'NV22-B20-normalize');
 assert.equal(by('B20').scene.cues.length,0);
 assert.notEqual(by('B21').scene.explanatory.id,by('B23').scene.explanatory.id);
});

test('R22 separates unequal treatment from the following resignation passage',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-07-27-R22';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.deepEqual(by('B19').application,{lesson:'A18',ordinal:2});
 assert.deepEqual([by('B19').start,by('B19').end],[1581.62,1901.12]);
 assert.equal(by('B19').scene.explanatory.id,'NV22-B19-fairness');
 assert.equal(by('B19').scene.cues.length,0);
 assert.equal(by('B19').end,by('B20').start);
});

test('R37 links the concluding interpretation without moving the blessing quotation',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {editedClassMentions}=await import('../src/data/edited-classes-2026-12-08.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.deepEqual(by('B40').application,{lesson:'A09',ordinal:7});
 assert.equal(by('B40').scene.explanatory.id,'A09-S07-D01');
 assert.equal(by('B40').scene.cues.length,0);
 const mention=editedClassMentions.find(x=>x.sourceKey===source&&x.id==='berakhot-60b-elokai-neshamah');
 assert.equal(mention.at,2392.34);
 assert(mention.at<by('B40').start);
 assert.deepEqual(by('B19').application,{lesson:'A09',ordinal:6});
 assert.equal(by('B19').scene.explanatory.id,'NV37-B19-climb-aims');
 assert.deepEqual([by('B19').start,by('B19').end],[927.64,999.38]);
 assert.deepEqual(by('B21').application,{lesson:'A09',ordinal:6});
 assert.equal(by('B21').scene.explanatory.id,'NV37-B21-working-earth');
 assert.equal(by('B21').scene.cues.length,0);
});

test('R37 separates the effort contrast from the historical transition and other coercion passages',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const source='EMU-NATIVE-2026-11-04-R37';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.deepEqual(by('B25').application,{lesson:'A09',ordinal:7});
 assert.deepEqual([by('B25').start,by('B25').end],[1397.44,1475.24]);
 assert.equal(by('B25').scene.explanatory.id,'NV37-B25-same-effort');
 assert.equal(by('B25').end,by('B25b').start);
 assert.equal(by('B25b').end,by('B26').start);
 assert.equal(by('B25b').type,'unreviewed');
 assert.deepEqual(by('B23').application,{lesson:'A09',ordinal:7});
 assert.equal(by('B23').scene.explanatory.id,'NV37-B23-reins');
 assert.deepEqual([by('B23').start,by('B23').end],[1221.94,1235.18]);
 assert.equal(by('B23').end,by('B23b').start);
 assert.equal(by('B23b').end,by('B24').start);
 assert.equal(by('B23b').type,'unreviewed');
 assert.equal(by('B26').type,'unreviewed');
 assert.equal(by('B26').application,null);
 assert.deepEqual(by('B30').application,{lesson:'A09',ordinal:7});
 assert.deepEqual(by('B33').application,{lesson:'A09',ordinal:7});
 assert.deepEqual([by('B33').start,by('B33').end],[1909.54,1973.04]);
 assert.equal(by('B33').scene.explanatory.id,'NV37-B33-pressure-piano');
 assert.equal(by('B33').scene.cues.length,0);
 assert.notEqual(by('B33').scene.explanatory.id,by('B25').scene.explanatory.id);
});

test('R38 separates the book and board recap and reuses the corresponding A03 diagrams',async()=>{
 const {getRecordingFilm}=await import('../src/lib/recording-first.js');
 const {sourcesForLesson}=await import('../src/data/source-library.js');
 const source='EMU-NATIVE-2026-11-04-R38';
 const rows=compileRecordingFilm(getRecordingFilm(source),new Map());
 const by=id=>rows.find(x=>x.id===source+'-'+id);
 assert.equal(by('B06a').type,'noninstructional');
 assert.equal(by('B06c').type,'noninstructional');
 assert.deepEqual(by('B06').application,{lesson:'A03',ordinal:7});
 assert.deepEqual(by('B06b').application,{lesson:'A03',ordinal:5});
 assert.equal(by('B06').scene.explanatory.id,'A03-S07-D01');
 assert.equal(by('B06b').scene.explanatory.id,'A03-S05-D01');
 assert.equal(by('B06').end,by('B06b').start);
 assert.equal(by('B06c').end,by('B07').start);
 assert.ok(sourcesForLesson('A03').includes(source));
});

test('T30 applications share artwork and exact original-clock backlinks', async()=>{
 const {getRecordingFilm,verifiedApplicationOccurrences}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='T30', film=getRecordingFilm(source), rows=compileRecordingFilm(film,new Map());
 assert.equal(film.reviewedThrough,undefined);
 assert.equal(film.beats.at(-1).end,film.duration);
 for (const [beat,lesson,ordinal,at,reuse] of [
   ['21','A16',7,1253.1,false],['22','A09',5,1455.86,true],
   ['24','A09',7,1657,true],['28','A10',5,1824.2,false],
   ['34','A03',2,2074.13,false],['38','A03',2,2343.42,true],['41','A04',3,2554.70,true],
 ]){
   const row=rows.find(r=>r.id===source+'-B'+beat);
   assert.deepEqual(row.application,{lesson,ordinal});
   assert.ok(at>=row.start&&at<row.end);
   const item=lessonLedgerAdditions[lesson].find(x=>x.concept===row.concept);
   if(reuse) assert.ok(verifiedApplicationOccurrences(item).some(o=>o.beat===row.id&&o.time===at));
   else {assert.equal(item.time,at);assert.equal(item.artwork,row.scene.image.url);}
 }
});

test('T29 uses the same visual in class and bilingual lesson applications and verifies repeated jumps', async()=>{
 const {getRecordingFilm,verifiedApplicationOccurrences}=await import('../src/lib/recording-first.js');
 const {lessonLedgerAdditions}=await import('../src/data/lesson-ledger-additions.js');
 const source='T29', film=getRecordingFilm(source), rows=compileRecordingFilm(film,new Map());
 assert.equal(film.reviewedThrough,undefined);
 for(const [key,concept,repeat] of [['A20','T29.place',1492.14],['A20','T29.honor',1454.27],['A16','T29.alarm',918.38],['A16','T29.practice',null]]){
   const item=lessonLedgerAdditions[key].find(x=>x.concept===concept);
   const matches=rows.filter(r=>r.concept===concept);
   assert.ok(matches.length>=1);
   assert.ok(matches.every(r=>r.scene.image.url===item.artwork && r.application.lesson===key));
   if(repeat)assert.equal(verifiedApplicationOccurrences(item).find(o=>o.source===source)?.time,repeat);
 }
});
