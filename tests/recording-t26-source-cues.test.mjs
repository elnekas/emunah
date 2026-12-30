import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T26-B06": {
    "start": 711.74,
    "end": 800.44,
    "asset": "A10-S01-D01",
    "url": "/visuals/gemini/A10-S01-D01.svg",
    "pins": {
      "woven_pattern": [
        66,
        78
      ],
      "unfinished_edge": [
        85,
        50
      ]
    },
    "cues": [
      [
        770.51,
        "unfinished_edge"
      ],
      [
        775.23,
        "woven_pattern"
      ],
      [
        781.43,
        "unfinished_edge"
      ],
      [
        786.95,
        null
      ]
    ]
  },
  "T26-B07": {
    "start": 800.44,
    "end": 933.53,
    "asset": "A10-S01-D01",
    "url": "/visuals/gemini/A10-S01-D01.svg",
    "pins": {
      "natural_cycles": [
        24,
        74
      ],
      "woven_pattern": [
        66,
        78
      ]
    },
    "cues": [
      [
        822.92,
        "woven_pattern"
      ],
      [
        835.08,
        null
      ],
      [
        855.94,
        "woven_pattern"
      ],
      [
        862.95,
        null
      ],
      [
        891.4,
        "natural_cycles"
      ],
      [
        918.83,
        null
      ]
    ]
  },
  "T26-B13": {
    "start": 1259.81,
    "end": 1324.79,
    "asset": "A01-S07-D01",
    "url": "/visuals/gemini/A01-S07-D01.svg",
    "pins": {
      "emunah_awareness": [
        33,
        64
      ],
      "daat_contents": [
        82,
        53
      ]
    },
    "cues": [
      [
        1288.87,
        "daat_contents"
      ],
      [
        1292.59,
        null
      ],
      [
        1300.71,
        "emunah_awareness"
      ]
    ]
  },
  "T26-B27": {
    "start": 2095.08,
    "end": 2164.02,
    "asset": "A20-S06-D01",
    "url": "/visuals/gemini/A20-S06-D01.svg",
    "pins": {
      "identical_appearance": [
        26,
        53
      ],
      "approval_tally": [
        16,
        25
      ],
      "guest_need": [
        74,
        37
      ]
    },
    "cues": [
      [
        2114.18,
        "identical_appearance"
      ],
      [
        2127.3,
        null
      ],
      [
        2133.58,
        "guest_need"
      ],
      [
        2148.62,
        null
      ],
      [
        2153.96,
        "approval_tally"
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T26.beats.find(b=>b.id===id);
 const get=(visual=v,source='T26',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T26',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T26','T26-B01'],[v,'T26',id,start+.01],[v,'T26',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[2196.6,false],[2196.352,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T26'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,2196.352,false,'T26'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T26-B01'},cue,0,false,'T26'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,true,'T29'),cue);
   assert.deepEqual(reviewedSourcePlayback({id},cue,2358.250667,false,'T26'),{...cue,highlight:null});
 });
}
