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
