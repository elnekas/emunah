import test from 'node:test';
import assert from 'node:assert/strict';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { importedA01Diagram } from '../src/data/imported-lesson-assets.js';
import { reviewedA01Diagrams } from '../src/data/a01-reviewed-assets.js';
import { reviewedT28StagePlayback, t28StageCues } from '../src/data/recording-t28-stage-cues.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
import { recordingFilms } from '../src/data/recording-first.js';
const cases = [
  ['T28-B24',importedA01Diagram,[[1631.83,'sense_input'],[1649.19,null],[1662.86,'background_noise'],[1676.56,null],[1679.64,'relevance_sorting'],[1688.20,null]]],
  ['T28-B36',reviewedA01Diagrams['A01-S06-D01'],[[2500.99,'optional_inference'],[2525.31,null],[2529.63,'immediate_awareness'],[2539.21,null],[2546.09,'arising_thoughts'],[2551.67,null],[2556.91,'immediate_awareness']]],
  ['T28-B41',reviewedA01Diagrams['A01-S05-D01'],[[2924.63,'prop_name'],[2927.23,'observer_viewpoint'],[2931.38,null]]],
];
for(const [id,v,expect] of cases) {
 const {start,end}=recordingFilms.T28.beats.find(b=>b.id===id);
 const get=(visual=v,source='T28',beat=id,a=start,b=end)=>importedRecordingCues(visual,source,beat,a,b);
 test(id+' exact source-anchored IDs and original-clock offsets, independent of artist order',()=>{
   const c=get();
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),expect);
   assert.deepEqual(c,t28StageCues(v,'T28',id,start,end));
   // Every supported word and each deliberate clear is recoverable on seeks in either direction.
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...expect,...[...expect].reverse(),[start,null]]) {
     const k=recordingVisualAt(row,t-start+.01).highlight;
     assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),expect.map(x=>x[1]));
 });
 test(id+' fails closed for changed clocks, occurrence, URL or anchor positions/IDs',()=>{
   const key=expect[0][1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T25'],[v,'T28','T28-B01'],[v,'T28',id,start+.01],[v,'T28',id,start,end-.01],
     [{...v,id:'A99-S99-D01'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
     [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
     [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]])
     assert.deepEqual(get(...args),[]);
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[3023.1,false],[3022.848,true]])
     assert.deepEqual(reviewedT28StagePlayback({id},cue,d,ed,'T28'),{...cue,highlight:null});
   assert.equal(reviewedT28StagePlayback({id},cue,3022.848,false,'T28'),cue);
   assert.equal(reviewedT28StagePlayback({id},cue,0,false,'T25'),cue);
 });
}
