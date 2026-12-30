// Three individually reviewed occurrences in T28 (English original AAC). These are
// not lesson-clip timestamps or an instruction to animate every artist label.
const occurrences = {
  "T28-B24": {start:1593.68, end:1689.6, asset:"A01-S02-D01", cues:[
    [1631.83, "sense_input"],
    [1649.19, null],
    [1662.86, "background_noise"],
    [1676.56, null],
    [1679.64, "relevance_sorting"],
    [1688.2, null]
  ]},
  "T28-B36": {start:2493.82, end:2568.48, asset:"A01-S06-D01", cues:[
    [2500.99, "optional_inference"],
    [2525.31, null],
    [2529.63, "immediate_awareness"],
    [2539.21, null],
    [2546.09, "arising_thoughts"],
    [2551.67, null],
    [2556.91, "immediate_awareness"]
  ]},
  "T28-B41": {start:2903.77, end:2949.7, asset:"A01-S05-D01", cues:[
    [2924.63, "prop_name"],
    [2927.23, "observer_viewpoint"],
    [2931.38, null]
  ]},
};
// Coordinates are from the exact authored assets, not positions in the reader step list.
const pins = {
  "A01-S02-D01": {"sense_input": [15, 28], "relevance_sorting": [37.5, 29], "background_noise": [44, 86]},
  "A01-S06-D01": {"optional_inference": [14, 50], "immediate_awareness": [61, 22], "arising_thoughts": [71, 47]},
  "A01-S05-D01": {"prop_name": [21, 40], "observer_viewpoint": [50, 92]},
};
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj,key);
export const isExtraT28Occurrence = (source,beat) => source==='T28' && own(occurrences,beat);
export function extraT28OriginalCues(visual,source,beat,start,end) {
  if(!isExtraT28Occurrence(source,beat)) return [];
  const s=occurrences[beat];
  if(start!==s.start || end!==s.end || visual?.variant!=='imported' || visual.id!==s.asset ||
     visual.url!=='/visuals/gemini/'+s.asset+'.svg' || !Array.isArray(visual.labels) || !Array.isArray(visual.order)) return [];
  // Labels are independently indexed: the renderer expects a numeric index in
  // visual.labels, not a step number in visual.order. Never guess a missing slot.
  const index=new Map();
  for (const id of new Set(s.cues.map(([,id])=>id).filter(id=>id!=null))) {
    const xy=pins[s.asset]?.[id],matches=visual.labels.filter(l=>l?.id===id);
    if(!xy || matches.length!==1 || matches[0].x_pct!==xy[0] || matches[0].y_pct!==xy[1] ||
       visual.order.filter(x=>x===id).length!==1) return [];
    index.set(id,visual.labels.indexOf(matches[0]));
  }
  return s.cues.map(([t,id])=>({at:Math.round((t-start)*100)/100,highlight:id===null?null:index.get(id),view:'diagram'}));
}
