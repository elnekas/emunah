import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T29-B16": {
    "start": 801.09,
    "end": 866.22,
    "asset": "A17-S08-D01",
    "url": "/visuals/gemini/A17-S08-D01.svg",
    "pins": {
      "pause": [
        50,
        17
      ],
      "hear": [
        80,
        50
      ]
    },
    "cues": [
      [
        801.81,
        "pause"
      ],
      [
        809.55,
        null
      ],
      [
        839.44,
        "hear"
      ]
    ]
  },
  "T29-B29": {
    "start": 1653.35,
    "end": 1739.39,
    "asset": "A09-S02-D01",
    "url": "/visuals/gemini/A09-S02-D01.svg",
    "pins": {
      "inner_origin": [
        65,
        68
      ]
    },
    "cues": [
      [
        1678.05,
        "inner_origin"
      ],
      [
        1685.65,
        null
      ]
    ]
  },
  "T29-B32": {
    "start": 2053.73,
    "end": 2187.94,
    "asset": "A09-S06-D01",
    "url": "/visuals/gemini/A09-S06-D01.svg",
    "pins": {
      "hunger_signal": [
        18,
        58
      ],
      "junction": [
        45,
        70
      ],
      "directed_response": [
        78,
        36
      ]
    },
    "cues": [
      [
        2090.4,
        "junction"
      ],
      [
        2098.1,
        "directed_response"
      ],
      [
        2109.31,
        "hunger_signal"
      ],
      [
        2117.64,
        null
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T29.beats.find(b=>b.id===id);
 const get=(visual=v,source='T29',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T29',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T29','T29-B01'],[v,'T29',id,start+.01],[v,'T29',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[2358.5,false],[2358.250667,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T29'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,2358.250667,false,'T29'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T29-B01'},cue,0,false,'T29'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
 });
}
