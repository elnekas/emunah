import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T32-B04": {
    "start": 108.23,
    "end": 166.02,
    "asset": "A12-S04-D01",
    "url": "/visuals/gemini/A12-S04-D01.svg",
    "pins": {
      "unbounded_drawing": [
        26,
        24
      ],
      "first_obstacle": [
        60,
        50
      ]
    },
    "cues": [
      [
        124.92,
        "unbounded_drawing"
      ],
      [
        139.48,
        null
      ],
      [
        156.42,
        "first_obstacle"
      ]
    ]
  },
  "T32-B13": {
    "start": 478.97,
    "end": 536.32,
    "asset": "A12-S06-D01",
    "url": "/visuals/gemini/A12-S06-D01.svg",
    "pins": {
      "realistic_voices": [
        29,
        24
      ],
      "exiled_dreamer": [
        38,
        64
      ]
    },
    "cues": [
      [
        499.5,
        "realistic_voices"
      ],
      [
        510.35,
        null
      ],
      [
        528.0,
        "exiled_dreamer"
      ]
    ]
  },
  "T32-B22": {
    "start": 1064.52,
    "end": 1123.23,
    "asset": "A12-S07-D01",
    "url": "/visuals/gemini/A12-S07-D01.svg",
    "pins": {
      "welcome_refuge": [
        26,
        25
      ],
      "narrowing_room": [
        74,
        25
      ]
    },
    "cues": [
      [
        1067.18,
        "welcome_refuge"
      ],
      [
        1093.73,
        "narrowing_room"
      ]
    ]
  },
  "T32-B29": {
    "start": 1380.7,
    "end": 1423.52,
    "asset": "A12-S10-D01",
    "url": "/visuals/gemini/A12-S10-D01.svg",
    "pins": {
      "relentless_rhythm": [
        20,
        50
      ]
    },
    "cues": [
      [
        1387.23,
        "relentless_rhythm"
      ]
    ]
  },
  "T32-B39": {
    "start": 1940.36,
    "end": 1986.2,
    "asset": "A12-S10-D01",
    "url": "/visuals/gemini/A12-S10-D01.svg",
    "pins": {
      "breathable_gap": [
        50,
        50
      ]
    },
    "cues": [
      [
        1967.84,
        "breathable_gap"
      ]
    ]
  },
  "T32-B55": {
    "start": 2447,
    "end": 2486.33,
    "asset": "A13-S07-D01",
    "url": "/visuals/gemini/A13-S07-D01.svg",
    "pins": {
      "same_viewpoint": [
        50,
        74
      ],
      "parted_waters": [
        25,
        47
      ]
    },
    "cues": [
      [
        2458.8,
        "same_viewpoint"
      ],
      [
        2467.58,
        "parted_waters"
      ],
      [
        2475.53,
        null
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T32.beats.find(b=>b.id===id);
 const get=(visual=v,source='T32',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T32',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T32','T32-B01'],[v,'T32',id,start+.01],[v,'T32',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[2890.4,false],[2889.962667,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T32'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,2889.962667,false,'T32'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T32-B01'},cue,0,false,'T32'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,true,'T29'),cue);
   assert.deepEqual(reviewedSourcePlayback({id},cue,2358.250667,false,'T32'),{...cue,highlight:null});
 });
}
