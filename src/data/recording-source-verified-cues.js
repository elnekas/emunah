// Source-verified diagram marks. Each row has its own original-clock provenance.
// This registry is separate from legacy importer offsets and the T28 reviewed pilot.
const reviewed = {
  "T29": {
    "duration": 2358.250667,
    "rows": {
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
    }
  }
};
const owns = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
const scope = (source,beat) => {
 if(!owns(reviewed,source))return null;
 const r=reviewed[source];
 return owns(r.rows,beat) ? {duration:r.duration, ...r.rows[beat]} : null;
};
export function verifiedSourceCues(visual,source,beat,start,end) {
 const s=scope(source,beat);
 if(!s||start!==s.start||end!==s.end||visual?.variant!=='imported'||visual.id!==s.asset||
    visual.url!==s.url||!Array.isArray(visual.labels)||!Array.isArray(visual.order))return [];
 const indices=new Map();
 for(const id of new Set(s.cues.map(([,label])=>label).filter(label=>label!==null))){
  const xy=s.pins[id],ls=visual.labels.filter(l=>l?.id===id);
  if(!xy||ls.length!==1||ls[0].x_pct!==xy[0]||ls[0].y_pct!==xy[1]||
     visual.order.filter(x=>x===id).length!==1)return [];
  indices.set(id,visual.labels.indexOf(ls[0]));
 }
 let prev=-Infinity;
 for(const [at,id] of s.cues){
  if(!Number.isFinite(at)||at<start||at>=end||at<=prev||id!==null&&!indices.has(id))return [];
  prev=at;
 }
 return s.cues.map(([at,id])=>({at:Math.round((at-start)*100)/100,highlight:id===null?null:indices.get(id),view:'diagram'}));
}
export function reviewedSourcePlayback(row,cue,duration,edited,source){
 const s=scope(source,row?.id);
 // Fail closed for these exact new rows on edited, unknown, or mistimed media.
 // Earlier timed films and lesson-excerpt clocks are outside this registry.
 return s && (edited||!Number.isFinite(duration)||Math.abs(duration-s.duration)>.15)
   ? {...cue,highlight:null} : cue;
}
