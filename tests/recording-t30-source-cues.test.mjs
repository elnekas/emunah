import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedSourceCues, reviewedSourcePlayback } from '../src/data/recording-source-verified-cues.js';
import { importedRecordingCues } from '../src/data/imported-recording-cues.js';
import { geminiCourseDiagrams } from '../src/data/gemini-course-assets.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { recordingVisualAt } from '../src/lib/recording-first.js';
const expected = {
  "T30-B12": {
    "start": 732.33,
    "end": 782.18,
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
        754.53,
        "measurable"
      ],
      [
        763.77,
        "abstract_relation"
      ],
      [
        772.35,
        null
      ]
    ]
  },
  "T30-B18": {
    "start": 1062.52,
    "end": 1122.77,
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
        1082.25,
        "filtering_surface"
      ],
      [
        1099.11,
        "transmitting_pane"
      ],
      [
        1105.19,
        "filtering_surface"
      ],
      [
        1115.98,
        null
      ]
    ]
  },
  "T30-B37": {
    "start": 2283.84,
    "end": 2337.41,
    "asset": "A04-S04-D01",
    "url": "/visuals/gemini/A04-S04-D01.svg",
    "pins": {
      "missing_gap": [
        22,
        62
      ],
      "human_after": [
        47,
        28
      ],
      "timeless_shalem": [
        79,
        50
      ]
    },
    "cues": [
      [
        2287.84,
        "missing_gap"
      ],
      [
        2296.71,
        "human_after"
      ],
      [
        2311.49,
        "missing_gap"
      ],
      [
        2325.47,
        "timeless_shalem"
      ]
    ]
  },
  "T30-B40": {
    "start": 2442.14,
    "end": 2543,
    "asset": "A04-S07-D01",
    "url": "/visuals/gemini/A04-S07-D01.svg",
    "pins": {
      "sounding_key": [
        27,
        73
      ],
      "withheld_keys": [
        27,
        25
      ]
    },
    "cues": [
      [
        2465.84,
        "withheld_keys"
      ],
      [
        2469.6,
        "sounding_key"
      ],
      [
        2473.34,
        null
      ]
    ]
  }
};
for(const [id,entry] of Object.entries(expected)){
 const v=geminiCourseDiagrams[entry.asset],{start,end}=recordingFilms.T30.beats.find(b=>b.id===id);
 const get=(visual=v,source='T30',beat=id,a=start,b=end)=>verifiedSourceCues(visual,source,beat,a,b);
 test(id+' exact original language/clock anchors render by numeric label index, not artist order',()=>{
   assert.equal(v.url,entry.url);
   const c=get();assert.deepEqual(c,importedRecordingCues(v,'T30',id,start,end));
   assert.deepEqual(c.map(x=>[Number((x.at+start).toFixed(2)),x.highlight===null?null:v.labels[x.highlight].id]),entry.cues);
   const row={id,type:'mapped',scene:{explanatory:v,cues:c}};
   for(const [t,i] of [[start,null],...entry.cues,...[...entry.cues].reverse(),[start,null]]){
      const k=recordingVisualAt(row,t-start+.01).highlight; assert.equal(k==null?null:v.labels[k].id,i);
   }
   const rev={...v,labels:[...v.labels].reverse()};assert.deepEqual(get(rev).map(x=>x.highlight===null?null:rev.labels[x.highlight].id),entry.cues.map(x=>x[1]));
 });
 test(id+' source, row, timing, geometry and original media playback scope',()=>{
   const key=entry.cues.find(x=>x[1]!==null)[1],alter=fx=>({...v,labels:fx(v.labels)});
   for(const args of [[v,'T28'],[v,'T30','T30-B01'],[v,'T30',id,start+.01],[v,'T30',id,start,end-.01],
    [{...v,id:'X'}],[{...v,url:'/changed.svg'}],[{...v,variant:'group'}],
    [{...v,order:v.order.filter(x=>x!==key)}],[{...v,order:[...v.order,key]}],
    [alter(l=>l.filter(x=>x.id!==key))],[alter(l=>[...l,l.find(x=>x.id===key)])],[alter(l=>l.map(x=>x.id===key?{...x,y_pct:x.y_pct+.1}:x))]]) {
      assert.deepEqual(get(...args),[]);
   }
   const cue={highlight:2,view:'diagram'};
   for(const [d,ed] of [[0,false],[NaN,false],[3083.3,false],[3082.858667,true]])
     assert.deepEqual(reviewedSourcePlayback({id},cue,d,ed,'T30'),{...cue,highlight:null});
   assert.equal(reviewedSourcePlayback({id},cue,3082.858667,false,'T30'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,false,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id:'T30-B01'},cue,0,false,'T30'),cue);
   assert.equal(reviewedSourcePlayback({id:'T28-B33'},cue,0,true,'T28'),cue);
   assert.equal(reviewedSourcePlayback({id},cue,0,true,'T29'),cue);
   assert.deepEqual(reviewedSourcePlayback({id},cue,2358.250667,false,'T30'),{...cue,highlight:null});
 });
}
