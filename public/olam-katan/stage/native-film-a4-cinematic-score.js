// Genesis 38:1–30. Native Qt world; exact measured sentence cuts with restrained symbolic scenes.
// No literal death, intimacy, threatened burn, or labor anatomy. Identity remains veiled at approach.
export const BEAT_IDS=Object.freeze(['descent','widowhood','enaim','pledges-remain','recognize','admission','twins']);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
const GROUND=Object.freeze({"-1.2,-0.25":0.3271,"0,-0.55":0.3211,"1.2,-0.25":0.3254,"-0.94,1.13":0.3301,"0.94,1.13":0.3217,"-0.82,0.4":0.3382,"0.82,0.45":0.3147,"0.1,0.5":0.3288,"-0.82,0.6":0.3361,"0.82,0.4":0.3151,"-1.2,1.05":0.3302,"0,1.05":0.3224,"0,1.8":0.3206,"1.2,1.05":0.3248,"1.05,-2":0.333,"1.15,1.03":0.3237,"2.35,0.83":0.3347,"1.76,-0.52":0.3254,"0.35,1.95":0.321,"0.86,1.4":0.3227,"2.2,-1.15":0.3325,"1.2,-1.65":0.3252,"2.55,1.8":0.3287,"-1.5,-0.3":0.3265,"0,0.8":0.3262,"1.3,-0.7":0.3315,"1.3,1.2":0.3255,"-0.8,1.2":0.328,"-1.5,1.25":0.3254,"1.5,1.25":0.3264,"0,-0.1":0.325,"-1.25,-1":0.3206,"1.2,-1":0.3282,"-0.8,-0.5":0.3252,"0.8,-0.5":0.3278});

const defs=(m,id)=>m.actors?.[id]??m.props?.[id];
const anchor=(x,z)=>{const v=GROUND[[x,z].join(',')];if(!Number.isFinite(v))throw Error('Unverified native A4 ground '+[x,z]);return v};
function cue(beat,name,rate){
 const sample=beat.cueSamples?.[name];const t=Number.isInteger(sample)?sample/rate:beat.cues?.[name];
 if(!Number.isFinite(t)||t<=beat.start||t>=beat.end)throw Error('Verified A4 semantic cue missing '+beat.id+'/'+name);
 return t;
}
function refFrame(def){return def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0]}
function boundsOf(def,height,frame){
 const f=def.frames.find(f=>f.name===frame),b=f.visibleBounds,p=f.pivot,scale=height/refFrame(def).visibleBounds.h;
 if(!b||!p||![b.x,b.y,b.w,b.h,p.x,p.y].every(Number.isFinite))throw Error('Invalid A4 art bounds');
 return {half:Math.max(Math.abs(b.x-p.x),Math.abs(b.x+b.w-p.x))*scale+.07,top:(p.y-b.y)*scale+.04,below:Math.max(0,(b.y+b.h-p.y)*scale)+.035}
}
export function composeFrame(manifest,locale,time,reducedMotion=false,aspect=.62){
 const a=manifest.audio?.[locale];
 if(!a||a.beats?.length!==7||!Number.isFinite(a.duration)||a.duration<=0)throw Error('Incomplete A4 film clock');
 const t=clamp(Number(time)||0,0,a.duration);
 let i=0;while(i<6&&t>=a.beats[i+1].visualStart)i++;
 const b=a.beats[i],id=b.id,rate=manifest.sampleRate??44100;
 if(id!==BEAT_IDS[i]||![b.start,b.end,b.visualStart,b.visualEnd].every(Number.isFinite)||b.visualStart>b.start+1e-5||b.end>b.visualEnd+1e-5)throw Error('A4 source clock mismatch');
 const second=cue(b,'secondSentenceStart',rate);
 const third=['descent','widowhood','enaim','pledges-remain'].includes(id)?cue(b,'thirdSentenceStart',rate):null;
 const fourth=id==='enaim'?cue(b,'fourthSentenceStart',rate):null;
 const phase=t<second?0:third==null||t<third?1:fourth==null||t<fourth?2:3;
  const progress=relative(t,b.visualStart,b.visualEnd),spoken=relative(t,b.start,b.end),elapsed=t-b.visualStart;
 const actors=[],props=[],structures=[];
 let sector='canaan-adullam-home',worldKind='adullam-home',shotId=id,showPit=false,pitState='out-of-view',azimuth=.06,elevation=.33;
  const add=(bucket,id,asset,x,z,h,frame,opts={})=>{
  const d=defs(manifest,asset);if(!d||!d.frames?.some(f=>f.name===frame))throw Error('Missing required A4 asset/frame '+asset+'/'+frame);
  if([...actors,...props].some(x=>x.id===id))throw Error('Duplicate A4 film actor '+id);
  const y=opts.y??anchor(x,z);
  bucket.push({id,asset,frame,x,y,z,height:h,face:1,layer:'actors',scaleX:1,scaleY:1,lean:0,shadow:true,...opts});
 };
 const pose=(id,asset,x,z,h,frame,face=1)=>{
  const breath=reducedMotion?0:Math.sin(elapsed*1.4+id.length*.72)*.003;
  add(actors,id,asset,x,z,h,frame,{face,scaleY:1+breath,scaleX:1-breath*.35,action:frame});
 };
 const prop=(id,asset,x,z,h,frame,opt={})=>add(props,id,asset,x,z,h,frame,opt);
 function hills(){prop('canaan-hills','canaan-hills',0,-2.36,1.25,'idle',{y:.30,layer:'backdrop',shadow:false})}
 function road(where){sector=where;worldKind=where;azimuth=.06;elevation=.31;hills()}
 function home(where){sector=where;worldKind=where;azimuth=.10;elevation=.29;
  // Shared plausible Canaan architectural kit, not an assertion the homes are identical or surveyed.
  const setKey=({'canaan-adullam-home':'canaan-yehudah-family-home','canaan-tamar-home':'canaan-tamar-fathers-home','canaan-neutral-household':'canaan-judgment-communication','canaan-twins':'canaan-birth-tableau'})[where];
  const mods=manifest.sets?.[setKey]?.modules;
  const expected=['canaan-adullam-home','canaan-tamar-home'].includes(where)?7:0;
  if(!Array.isArray(mods)||mods.length!==expected)throw Error('Missing A4 source-aware setting modules '+setKey);
  for(const m of mods){if(!manifest.materials?.[m.material])throw Error('Missing home material '+m.material);structures.push({id:'home-'+m.id,asset:m.material,x:m.center[0],y:m.center[1],z:m.center[2],width:m.dimensions[0],height:m.dimensions[1],depth:m.dimensions[2]})}
 }
 function y(x,z,frame='idle'){pose('yehudah','yehudah',x,z,1.62,frame,-1)}
 function widow(x,z,frame='widow-idle'){pose('tamar','tamar',x,z,1.60,frame,1)}
 function tokenInsert(){
  sector='canaan-pledge-insert';worldKind='pledge-insert';azimuth=.02;elevation=.47;
  // Three distinct unchanged items; separate neutral still life, no direct private intimacy or identifying sender hands.
  prop('signet','signet',-.82,.4,.74,'idle');
  prop('cord','cord',.82,.45,.70,'idle');
  prop('staff','staff',0,1.8,.46,'idle');
 }
 switch(id){
 case 'descent':
  if(phase===0){shotId='adullam-arrival';home('canaan-adullam-home');y(.1,.5)}
  else if(phase===1){shotId='adullam-family-years';home('canaan-adullam-home');y(.1,.5,'gesture')}
  else{shotId='tamar-enters-household';home('canaan-adullam-home');pose('tamar','tamar',.1,.5,1.60,'adult-idle',1)}
  break;
 case 'widowhood':
  if(phase===0||phase===1){home('canaan-adullam-home');shotId=phase===0?'first-family-loss':'second-family-loss';azimuth=phase===0?.18:-.18;widow(.1,.5,'widow-sit')}
  else{shotId='tamar-father-house';home('canaan-tamar-home');widow(.1,.5,'widow-idle')}
  break;
 case 'enaim':
  if(phase===0){shotId='road-to-timnah';road('canaan-timnah-road');y(-.82,.4);pose('hirah','hirah',.82,.45,1.64,'idle',1)}
  else if(phase===1){shotId='shelah-withheld';home('canaan-tamar-home');widow(.1,.5,'widow-idle')}
  else if(phase===2){shotId='veiled-at-enaim';road('canaan-enaim');
   y(-.82,.4,'idle');pose('veiled-figure','tamar_veiled',.82,.45,1.25,'idle',1)}
  else{shotId='three-pledges';tokenInsert()}
  break;
 case 'pledges-remain':
  if(phase===0){shotId='widow-garment-restored';home('canaan-tamar-home');widow(.1,.5,'widow-idle')}
  else if(phase===1){shotId='hirah-goat-absent-tamar';road('canaan-enaim');pose('hirah','hirah',-.82,.4,1.64,'idle',-1);prop('promised-kid','kid-goat',.82,.45,.68,'idle')}
  else{shotId='undelivered-pledges';tokenInsert()}
  break;
 case 'recognize':
  if(phase===0){shotId='judgment-reported-not-enacted';home('canaan-neutral-household');y(.1,.5,'idle')}
  else if(t<second+(b.end-second)*.40){shotId='tamar-sends-pledges';home('canaan-tamar-home');widow(.1,.5,'widow-send-token')}
  else{shotId='recognize-owner';tokenInsert()}
  break;
 case 'admission':
  if(phase===0){shotId='objects-recognized';tokenInsert()}
  else{shotId='yehudah-admits';home('canaan-neutral-household');y(.1,.5,'gesture')}
  break;
 case 'twins':
  if(phase===0){shotId='crimson-thread-insert';home('canaan-twins');elevation=.46;prop('thread','scarlet-thread',.1,.5,.80,'idle')}
  else{home('canaan-twins');// Editorial midpoint within the same source sentence: first Peretz then Zerach, not precise word-sync.
   const secondTwin=t>=second+(b.end-second)*.52;
   shotId=secondTwin?'peretz-then-zerach':'peretz-first';elevation=.34;prop('peretz','peretz-swaddle',secondTwin?-.82:.1,secondTwin ? .4 : .5,.80,'idle');
   if(secondTwin)prop('zerach','zerach-swaddle',.82,.45,.80,'idle');
  }break;
 }
  // Fit actual visible alpha rectangle in each current pose. Use moderate crop; enough headroom without empty scenery.
 // Distinct source tokens and swaddles are framed; unrelated backdrop/architectural widths do not drive zoom.
 let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];function include(lo,hi){for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],lo[k]);mx[k]=Math.max(mx[k],hi[k])}}
 for(const d of [...actors,...props.filter(x=>x.layer!=='backdrop')]){
  const q=boundsOf(defs(manifest,d.asset),d.height,d.frame);
  // Foot-anchored upright billboard occupies a shallow local depth; horizontal max conservative.
  include([d.x-q.half,d.y-q.below,d.z-.12],[d.x+q.half,d.y+q.top,d.z+.12]);
 }

 if(!actors.length&&!props.some(x=>x.layer!=='backdrop'))throw Error('Empty A4 composition');

 const shot={target:mn.map((x,k)=>(x+mx[k])/2),azimuth,elevation,bounds:{min:mn,max:mx},padding:.18,maxZoom:4.3};
 return {index:i,beatId:id,shotId,sector,sourceRef:b.ref,caption:b.caption,shot,actors,props,structures,terrain:{showPit,pitState,showPalms:['canaan-timnah-road','canaan-enaim'].includes(sector)},tint:null,worldKind,elapsed:t,duration:a.duration,progress,spokenProgress:spoken,semanticSecondSentenceStart:second,semanticThirdSentenceStart:third,semanticFourthSentenceStart:fourth}
}
