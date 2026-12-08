import assert from 'node:assert/strict';
import test from 'node:test';
import {createSourceEditTimeline, filterSourceScenesForEdit, resolveSourceEditPlayback} from '../src/lib/source-edit-timeline.js';

const cuts = [{start:4, end:10}, {start:14, end:18}, {start:23, end:30}];
test('validates order, overlap, shape and explicit empties without mutating inputs', () => {
  for (const duration of [null, -1, Infinity, NaN, '30']) assert.throws(() => createSourceEditTimeline(duration));
  for (const kept of [
    null, {}, [null], [{start:0,end:0}], [{start:false,end:4}], [{start:0,end:31}],
    [{start:4,end:8},{start:7,end:11}], [{start:4,end:8},{start:0,end:3}], new Array(1),
  ]) assert.throws(() => createSourceEditTimeline(30,kept));
  const mutable = [{start:1,end:4}];
  const timeline = createSourceEditTimeline(8,mutable);
  assert(Object.isFrozen(timeline.spans[0]));
  mutable[0].start = 3;
  assert.equal(timeline.sourceToEdited(2),1);
  assert.equal(createSourceEditTimeline(30,[]).editedToSource(0),null);
  assert.equal(createSourceEditTimeline(0).sourceToEdited(0),null);
});

test('identity and exact joins preserve timestamps, including final media endpoint', () => {
  const identity = createSourceEditTimeline(30);
  assert.equal(identity.sourceToEdited(30),30);
  assert.equal(identity.editedToSource(30),30);
  assert.equal(identity.sourceToEdited(0),0);
  assert.equal(identity.editedToSource(0),0);
  const contiguous = createSourceEditTimeline(30,[{start:0,end:8},{start:8,end:30}]);
  assert.equal(contiguous.sourceToEdited(8),8);
  assert.equal(contiguous.editedToSource(8,{boundary:'previous'}),8);
  assert.equal(contiguous.mapSourceInterval(7,9).length,2);
});

test('explicit gap snapping and unambiguous source clock inverse', () => {
  const map = createSourceEditTimeline(31,cuts);
  assert.equal(map.editedDuration,17);
  assert.equal(map.sourceToEdited(10),null);
  assert.equal(map.sourceToEdited(11,{removed:'next'}),6);
  assert.equal(map.sourceToEdited(11,{removed:'previous'}),6);
  assert.equal(map.sourceToEdited(0,{removed:'next'}),0);
  assert.equal(map.sourceToEdited(0,{removed:'previous'}),null);
  assert.equal(map.sourceToEdited(30,{removed:'next'}),null);
  assert.equal(map.sourceToEdited(30,{removed:'previous'}),17);
  assert.equal(map.editedToSource(0),4);
  assert.equal(map.editedToSource(6),14);
  assert.equal(map.editedToSource(6,{boundary:'previous'}),10);
  assert.equal(map.editedToSource(10),23);
  assert.equal(map.editedToSource(10,{boundary:'previous'}),18);
  assert.equal(map.editedToSource(17),30);
  assert.equal(map.editedToSource(17.01),null);
  assert.equal(map.sourceToEdited(32,{removed:'previous'}),null);
  assert.throws(() => map.sourceToEdited(0,{removed:'closest'}), /policy/);
  assert.throws(() => map.editedToSource(0,{boundary:'closest'}), /policy/);
  for (const time of [4,6,9.5,14,16.3,23,24.9,29.99]) {
    assert(Math.abs(time-map.editedToSource(map.sourceToEdited(time)))<1e-10);
  }
});

test('turns intervals into ordered source fragments and drops wholly removed material', () => {
  const map = createSourceEditTimeline(30,cuts);
  assert.deepEqual(map.mapSourceInterval(7,25),[
    {sourceStart:7,sourceEnd:10,start:3,end:6},
    {sourceStart:14,sourceEnd:18,start:6,end:10},
    {sourceStart:23,sourceEnd:25,start:10,end:12},
  ]);
  assert.deepEqual(map.mapSourceInterval(10,14),[]);
  assert.deepEqual(map.mapSourceInterval(14,14),[]);
  assert.throws(() => map.mapSourceInterval(-1,15));
  assert.throws(() => map.mapSourceInterval(16,15));
  assert.throws(() => map.mapSourceInterval(15,31));
  assert.deepEqual(createSourceEditTimeline(30,[]).mapSourceInterval(0,30),[]);
});

test('art, diagrams and citation mentions use original anchors and review removed cues', () => {
  const map = createSourceEditTimeline(30,cuts);
  const items = [
    {id:'text',at:15,kind:'Torah mention'},
    {id:'gone',at:12,kind:'Diagram'},
    {id:'image',at:6,kind:'Artwork'},
    {id:'outline',at:15,kind:'Diagram'},
    {id:'invalid',at:30.1},
  ];
  const audit = map.auditSourceCues(items);
  assert.deepEqual(audit.kept.map(i=>[i.id,i.at,i.editedAt]),[['image',6,2],['text',15,7],['outline',15,7]]);
  assert.deepEqual(audit.review.map(i=>[i.cue.id,i.reason]),[['gone','removed'],['invalid','invalid']]);
  assert.equal(items[0].editedAt,undefined);
  assert.equal(map.remapSourceCues(items)[1].sourceAt,15);
});

test('adjacent decimal fragments share identical playback boundaries', () => {
  const map = createSourceEditTimeline(60.42, [{start:0.1185,end:12.27},{start:28.4419,end:40.012},{start:40.0886,end:60.42}]);
  const entries = map.mapSourceInterval(0,60.42);
  assert.equal(entries[0].end, entries[1].start);
  assert.equal(entries[1].end, entries[2].start);
  assert.equal(map.editedToSource(entries[1].end),40.0886);
  assert.equal(map.editedToSource(entries[1].end,{boundary:'previous'}),40.012);
});


test('partly kept scenes preserve only kept authored beats and wholly cut scene cards are omitted', () => {
  const map = createSourceEditTimeline(30,cuts);
  const rows = [
    {id:'partly kept',start:7,end:16,scene:{heading:'Instruction',cues:[{at:1,view:'art'},{at:4,view:'diagram'},{at:8,view:'diagram'}]}},
    {id:'wholly deleted',start:10,end:14,scene:{cues:[{at:2,view:'diagram'}]}},
    {id:'slightly beyond metadata',start:28,end:31,scene:{cues:[]}},
  ];
  const result = filterSourceScenesForEdit(rows,map);
  assert.deepEqual(result.map(i=>i.id), ['partly kept','slightly beyond metadata']);
  assert.deepEqual(result[0].scene.cues.map(c=>c.at), [1,8]);
  assert.deepEqual(result[0].fragments.map(f=>f.sourceStart), [7,14]);
  assert.equal(result[0].start,7);
  assert.equal(result[0].end,16);
  assert.equal(rows[0].scene.cues.length,3);
});

test('approved edited playback never resolves to the original route or an invalid export', () => {
  const entry = {revision:'reviewed-test',mediaUrl:'/functions/publicEditedClassAudio?source=fixture',sourceDuration:30,keptSpans:cuts};
  assert.equal(resolveSourceEditPlayback(entry).timeline.editedDuration,17);
  assert.equal(resolveSourceEditPlayback({...entry,mediaUrl:'https://example.com/fixture.mp3'}).url,'https://example.com/fixture.mp3');
  for (const bad of [
    {}, {...entry,revision:''}, {...entry,mediaUrl:'//example.com/a'}, {...entry,mediaUrl:'/\\host/a'},
    {...entry,mediaUrl:'http://example.com/a'}, {...entry,mediaUrl:'https://secret@example.com/a'},
    {...entry,mediaUrl:'/functions/publicClassAudio?source=fixture'}, {...entry,keptSpans:[]}, {...entry,keptSpans:null},
  ]) assert.equal(resolveSourceEditPlayback(bad),null);
});
