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
  },
  "T27": {
    "duration": 2583.829333,
    "rows": {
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
