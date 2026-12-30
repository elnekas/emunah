import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T27-B07": {
    "start": 241.02,
    "end": 304.9,
    "asset": "A02-S04-D01",
    "url": "/visuals/gemini/A02-S04-D01.svg",
    "pins": {
      "filtering_surface": [
        39,
        48
      ],
      "transmitting_pane": [
        66,
        79
      ]
    },
    "cues": [
      [
        253.82,
        "transmitting_pane"
      ],
      [
        286.66,
        null
      ],
      [
        295.6,
        "filtering_surface"
      ],
      [
        298.86,
        null
      ]
    ]
  },
  "T27-B13": {
    "start": 591.36,
    "end": 679.5,
    "asset": "A02-S06-D01",
    "url": "/visuals/gemini/A02-S06-D01.svg",
    "pins": {
      "coordinate_grid": [
        37,
        21
      ],
      "pin_here": [
        24,
        54
      ],
      "sham_contrast": [
        82,
        50
      ]
    },
    "cues": [
      [
        602.98,
        "coordinate_grid"
      ],
      [
        621.52,
        "pin_here"
      ],
      [
        629.22,
        null
      ],
      [
        631.82,
        "sham_contrast"
      ],
      [
        662.48,
        null
      ]
    ]
  },
  "T27-B16": {
    "start": 765.48,
    "end": 855.87,
    "asset": "A02-S07-D01",
    "url": "/visuals/gemini/A02-S07-D01.svg",
    "pins": {
      "olam_space": [
        17,
        38
      ],
      "shanah_time": [
        83,
        38
      ]
    },
    "cues": [
      [
        785.48,
        "olam_space"
      ],
      [
        796.5,
        "shanah_time"
      ],
      [
        802.44,
        null
      ]
    ]
  },
  "T27-B20": {
    "start": 1132.82,
    "end": 1204.58,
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
        1141.46,
        "measurable"
      ],
      [
        1145.44,
        null
      ],
      [
        1174.92,
        "abstract_relation"
      ],
      [
        1197.86,
        null
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T27.beats.find(b=>b.id===id);
 const get=(visual=v,source='T27',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T27',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T27','T27-B01'],[v,'T27',id,start+.01],[v,'T27',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[2584.1,false],[2583.829333,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T27'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,2583.829333,false,'T27'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T27-B01'},cue,0,false,'T27'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,true,'T29'),cue);
   assert.deepEqual(reviewedSourcePlayback({id},cue,2358.250667,false,'T27'),{...cue,highlight:null});
 });
}
