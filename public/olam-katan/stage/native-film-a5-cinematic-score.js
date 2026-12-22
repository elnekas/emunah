// Genesis 39:1–6. Native Qt actual Egyptian estate and adjacent field. Exact measured source sentence cadence.
// Young household Yosef, named Potiphar. No literal Divine depiction, future costumes, sexual story, or invented tasks.
export const BEAT_IDS=Object.freeze(['arrival','success','responsibility','trust']);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
const GROUND=Object.freeze({"-1.2,-0.25":0.3271,"0,-0.55":0.3211,"1.2,-0.25":0.3254,"-0.94,1.13":0.3301,"0.94,1.13":0.3217,"-0.82,0.4":0.3382,"0.82,0.45":0.3147,"0.1,0.5":0.3288,"-0.82,0.6":0.3361,"0.82,0.4":0.3151,"-1.2,1.05":0.3302,"0,1.05":0.3224,"0,1.8":0.3206,"1.2,1.05":0.3248,"1.05,-2":0.333,"1.15,1.03":0.3237,"2.35,0.83":0.3347,"1.76,-0.52":0.3254,"0.35,1.95":0.321,"0.86,1.4":0.3227,"2.2,-1.15":0.3325,"-2.2,-1.15":0.3335,"1.2,-1.65":0.3252,"2.55,1.8":0.3287,"-1.5,-0.3":0.3265,"0,0.8":0.3262,"1.3,-0.7":0.3315,"1.3,1.2":0.3255,"-0.8,1.2":0.328,"-1.5,1.25":0.3254,"1.5,1.25":0.3264,"0,-0.1":0.325,"-1.25,-1":0.3206,"1.2,-1":0.3282,"-0.8,-0.5":0.3252,"0.8,-0.5":0.3278});

const defs=(m,id)=>m.actors?.[id]??m.props?.[id];
const anchor=(x,z)=>{const v=GROUND[[x,z].join(',')];if(!Number.isFinite(v))throw Error('Unverified native A5 ground '+[x,z]);return v};
function cue(beat,name,rate){
 const sample=beat.cueSamples?.[name];const t=Number.isInteger(sample)?sample/rate:beat.cues?.[name];
 if(!Number.isFinite(t)||t<=beat.start||t>=beat.end)throw Error('Verified A5 semantic cue missing '+beat.id+'/'+name);
 return t;
}
function refFrame(def){return def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0]}
function boundsOf(def,height,frame){
 const frames=Array.isArray(frame)?frame:[frame],scale=height/refFrame(def).visibleBounds.h;
 let half=0,top=0,below=0;for(const name of frames){const f=def.frames.find(f=>f.name===name),b=f.visibleBounds,p=f.pivot;
 if(!b||!p||![b.x,b.y,b.w,b.h,p.x,p.y].every(Number.isFinite))throw Error('Invalid A5 art bounds');
 half=Math.max(half,Math.abs(b.x-p.x)*scale,Math.abs(b.x+b.w-p.x)*scale);
 top=Math.max(top,(p.y-b.y)*scale);below=Math.max(below,(b.y+b.h-p.y)*scale)}
 return {half:half+.08,top:top+.04,below:Math.max(0,below)+.035}
}
export function composeFrame(manifest,locale,time,reducedMotion=false,aspect=.62){
 const a=manifest.audio?.[locale];
 if(!a||a.beats?.length!==4||!Number.isFinite(a.duration)||a.duration<=0)throw Error('Incomplete A5 film clock');
 const t=clamp(Number(time)||0,0,a.duration);
 let i=0;while(i<3&&t>=a.beats[i+1].visualStart)i++;
 const b=a.beats[i],id=b.id,rate=manifest.sampleRate??44100;
 if(id!==BEAT_IDS[i]||![b.start,b.end,b.visualStart,b.visualEnd].every(Number.isFinite)||b.visualStart>b.start+1e-5||b.end>b.visualEnd+1e-5)throw Error('A5 source clock mismatch');
 const second=cue(b,'secondSentenceStart',rate),third=cue(b,'thirdSentenceStart',rate);
 const phase=t<second?0:t<third?1:2;
 // Authored gestures selected within one measured speech sentence, not claimed word-level sync.
 // Each gets a held baseline, intentional acquisition, sustained gesture, and calm release.
 const winStart=[b.start,second,third][phase],winEnd=[second,third,b.end][phase];
 const local=t-winStart,span=winEnd-winStart;
 function acted(base,gesture,settle,delay=.58,tail=.70){
  const onset=Math.min(delay,span*.28),release=Math.max(onset+.4,span-Math.min(tail,span*.24));
  const frame=local<onset?base:local<release?gesture:settle;
  return {frame,fitFrames:[...new Set([base,gesture,settle])],acting:frame===gesture&&local>=onset&&local<release,local,span};
 }
  const progress=relative(t,b.visualStart,b.visualEnd),spoken=relative(t,b.start,b.end),elapsed=t-b.visualStart;
 const actors=[],props=[],structures=[],groundPatches=[];
 let sector='egypt-potiphar-estate-entry',worldKind='egypt-estate-entry',shotId=id,showPit=false,pitState='out-of-view',azimuth=.06,elevation=.33;
  const add=(bucket,id,asset,x,z,h,frame,opts={})=>{
  const d=defs(manifest,asset);if(!d||!d.frames?.some(f=>f.name===frame))throw Error('Missing required A5 asset/frame '+asset+'/'+frame);
  if([...actors,...props].some(x=>x.id===id))throw Error('Duplicate A5 film actor '+id);
  const y=opts.y??anchor(x,z);
  bucket.push({id,asset,frame,x,y,z,height:h,face:1,layer:'actors',scaleX:1,scaleY:1,lean:0,shadow:true,...opts});
 };
 const pose=(id,asset,x,z,h,frame,face=1)=>{
  const breath=reducedMotion?0:Math.sin(elapsed*1.4+id.length*.72)*.003;
  const a=typeof frame==='object'?frame:null,actual=a?.frame??frame;
  // One planted body lean toward addressee while authored gesture held; smoothly return, no path translation.
  const pulse=a&&!reducedMotion?Math.sin(Math.PI*clamp(a.local/Math.max(.1,a.span)))*.014*(face<0?-1:1):0;
  add(actors,id,asset,x,z,h,actual,{face,scaleY:1+breath,scaleX:1-breath*.35,lean:pulse,action:actual,fitFrames:a?.fitFrames??[actual]});
 };
 const prop=(id,asset,x,z,h,frame,opt={})=>add(props,id,asset,x,z,h,frame,opt);
 function estate(kind){
  sector=kind;worldKind=kind;azimuth=.08;elevation=.27;
  const setKey=kind==='egypt-estate-house-field'?'egypt-potiphar-fields':kind;
  const mods=manifest.sets?.[setKey]?.modules;
  if(!Array.isArray(mods)||mods.length<2)throw Error('Missing A5 physical estate modules '+setKey);
  for(const m of mods){if(m.material==='field-cultivated')continue;if(!manifest.materials?.[m.material])throw Error('Missing estate material '+m.material);structures.push({id:'estate-'+m.id,asset:m.material,x:m.center[0],y:m.center[1],z:m.center[2],width:m.dimensions[0],height:m.dimensions[1],depth:m.dimensions[2]})}
 }
 function entry(){estate('egypt-potiphar-estate-entry')}
 function household(){estate('egypt-potiphar-household')}
 function yosef(x,z,frame='idle',face=-1){pose('yosef','yosef_servant',x,z,1.45,frame,face)}
 function potiphar(x,z,frame='idle',face=1){pose('potiphar','potiphar',x,z,1.69,frame,face)}
 function goods(x,z){prop('household-goods','household_goods',x,z,.66,'idle')}
 switch(id){
 case 'arrival':
  entry();
  if(phase===0){shotId='return-to-yosef';azimuth=-.12;elevation=.25;yosef(1.76,-.52,'idle',1)}
  else if(phase===1){shotId='estate-arrival-group';azimuth=.13;elevation=.31;
   yosef(-.82,.4,'idle',-1);potiphar(.82,.45,'idle',1);
   // Anonymous caravan representative in background; no literal transaction action or named trader inference.
   pose('anonymous-merchant','merchant',-2.2,-1.15,1.35,'idle',-1)
  }else{shotId='alone-at-estate';azimuth=-.14;elevation=.24;yosef(1.76,-.52,'idle',1)}
  break;
 case 'success':
  household();
  if(phase===0){shotId='household-work';yosef(-.82,.4,acted('idle','gesture','idle',.55,.72),-1);goods(.82,.45)}
  else if(phase===1){shotId='potiphar-observes';azimuth=-.08;yosef(-.82,.4,acted('idle','gesture','listen',.68,.85),-1);potiphar(.82,.45,acted('idle','listen','listen',.50,.55),1)}
  else{shotId='quiet-success';azimuth=.12;elevation=.25;yosef(-1.5,-.3,'idle',1)}
  break;
 case 'responsibility':
  if(phase<2){household();yosef(-.82,.4,'listen',-1);potiphar(.82,.45,phase===0?'idle':acted('listen','assign','idle',.6,.8),1);shotId=phase===0?'serving-potiphar':'entrusted-household';azimuth=phase===0?.08:-.12}
  else{estate('egypt-estate-house-field');shotId='house-and-field';elevation=.28;azimuth=.16;
   // Real cultivated ground refers to the source field in 39:5, no species, acreage, irrigation or miracle depiction.
   if(!manifest.materials?.['field-cultivated'])throw Error('Missing literal A5 field albedo material');
   groundPatches.push({id:'estate-field',asset:'field-cultivated',x:-2.0525,z:.9625,width:3.455,depth:3.875});
   yosef(1.15,1.03,'idle',1)
  }break;
 case 'trust':
  household();
  if(phase===0){shotId='entrusted-property';yosef(-.82,.4,acted('idle','gesture','listen',.5,.75),-1);potiphar(.82,.45,'listen',1)}
  else if(phase===1){shotId='bread-exception';elevation=.43;prop('bread','bread',-1.5,-.3,.70,'idle')}
  else{shotId='yosef-portrait';azimuth=.10;elevation=.22;yosef(-1.5,-.3,'idle',1)}
  break;
 }
   // Fit actual visible alpha rectangle in each current pose. Use moderate crop; enough headroom without empty scenery.
 // Include actual field dimensions and estate opening so house+fields are visually distinct. Other architectural widths do not dominate the actor shot.
 let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];function include(lo,hi){for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],lo[k]);mx[k]=Math.max(mx[k],hi[k])}}
 for(const d of [...actors,...props.filter(x=>x.layer!=='backdrop')]){
  const q=boundsOf(defs(manifest,d.asset),d.height,d.fitFrames??d.frame);
  // Foot-anchored upright billboard occupies a shallow local depth; horizontal max conservative.
  include([d.x-q.half,d.y-q.below,d.z-.12],[d.x+q.half,d.y+q.top,d.z+.12]);
 }

 // Intentional environment crop: only the inner field band and visible house-side opening guide fit.
 // The real field continues toward frame edge; no need to frame its exact rectangle in portrait.
 for(const p of groundPatches)include([p.x-p.width*.11,.25,p.z-p.depth*.40],[p.x+p.width/2,.365,p.z+p.depth/2]);
 if(groundPatches.length)include([1.0,.22,-2.85],[3.15,2.38,-1.14]);
 if(!actors.length&&!props.some(x=>x.layer!=='backdrop'))throw Error('Empty A5 composition');

 const shot={target:mn.map((x,k)=>(x+mx[k])/2),azimuth,elevation,bounds:{min:mn,max:mx},padding:.18,maxZoom:4.3};
 return {index:i,beatId:id,shotId,sector,sourceRef:b.ref,caption:b.caption,shot,actors,props,structures,groundPatches,terrain:{showPit,pitState,showPalms:false},tint:null,worldKind,elapsed:t,duration:a.duration,progress,spokenProgress:spoken,semanticSecondSentenceStart:second,semanticThirdSentenceStart:third}
}
