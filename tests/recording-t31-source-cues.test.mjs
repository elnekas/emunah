import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T31-B04": {
    "start": 50.28,
    "end": 73.45,
    "asset": "A12-S01-D01",
    "url": "/visuals/gemini/A12-S01-D01.svg",
    "pins": {
      "wide_sea": [
        27,
        26
      ],
      "inward_constriction": [
        73,
        68
      ]
    },
    "cues": [
      [
        57.25,
        "wide_sea"
      ],
      [
        68.45,
        "inward_constriction"
      ]
    ]
  },
  "T31-B13": {
    "start": 475.36,
    "end": 523.25,
    "asset": "A12-S04-D01",
    "url": "/visuals/gemini/A12-S04-D01.svg",
    "pins": {
      "unbounded_drawing": [
        26,
        24
      ]
    },
    "cues": [
      [
        489.51,
        "unbounded_drawing"
      ]
    ]
  },
  "T31-B14": {
    "start": 523.25,
    "end": 553.61,
    "asset": "A12-S04-D01",
    "url": "/visuals/gemini/A12-S04-D01.svg",
    "pins": {
      "first_obstacle": [
        60,
        50
      ]
    },
    "cues": [
      [
        530.52,
        "first_obstacle"
      ]
    ]
  },
  "T31-B22": {
    "start": 980.87,
    "end": 1002.46,
    "asset": "A12-S05-D01",
    "url": "/visuals/gemini/A12-S05-D01.svg",
    "pins": {
      "rigid_molds": [
        56,
        50
      ]
    },
    "cues": [
      [
        997.57,
        "rigid_molds"
      ]
    ]
  },
  "T31-B34": {
    "start": 1532.26,
    "end": 1583.48,
    "asset": "A07-S07-D01",
    "url": "/visuals/gemini/A07-S07-D01.svg",
    "pins": {
      "measurable": [
        26,
        78
      ],
      "abstract_relation": [
        74,
        32
      ]
    },
    "cues": [
      [
        1539.58,
        "measurable"
      ],
      [
        1554.7,
        null
      ],
      [
        1562.73,
        "abstract_relation"
      ]
    ]
  },
  "T31-B37": {
    "start": 1688.08,
    "end": 1729.44,
    "asset": "A07-S07-D01",
    "url": "/visuals/gemini/A07-S07-D01.svg",
    "pins": {
      "movable_ink": [
        17,
        53
      ],
      "abstract_relation": [
        74,
        32
      ]
    },
    "cues": [
      [
        1705.96,
        "movable_ink"
      ],
      [
        1717.6,
        "abstract_relation"
      ],
      [
        1720.96,
        "movable_ink"
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T31.beats.find(b=>b.id===id);
 const get=(visual=v,source='T31',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T31',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T31','T31-B01'],[v,'T31',id,start+.01],[v,'T31',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[2119.5,false],[2119.232,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T31'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,2119.232,false,'T31'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T31-B01'},cue,0,false,'T31'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,true,'T29'),cue);
   assert.deepEqual(reviewedSourcePlayback({id},cue,2358.250667,false,'T31'),{...cue,highlight:null});
 });
}
