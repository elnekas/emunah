// Genesis 39:7–23. Native Qt estate and distinct custody setting; exact source sentence cadence.
// Fully clothed separated actors; no literal contact, undressing, false claim reenactment, violence or Divine avatar.
export const BEAT_IDS=Object.freeze(['trust-refused','daily-pressure','garment-escape','false-household-account','master-hears','royal-prison','prison-trust']);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
const GROUND=Object.freeze({"-1.2,-0.25":0.3271,"0,-0.55":0.3211,"1.2,-0.25":0.3254,"-0.94,1.13":0.3301,"0.94,1.13":0.3217,"-0.82,0.4":0.3382,"0.82,0.45":0.3147,"0.1,0.5":0.3288,"-0.82,0.6":0.3361,"0.82,0.4":0.3151,"-1.2,1.05":0.3302,"0,1.05":0.3224,"0,1.8":0.3206,"1.2,1.05":0.3248,"1.05,-2":0.333,"0,-2.25":0.338,"-0.62,-2.2":0.334,"0.62,-2.2":0.338,"1.15,1.03":0.3237,"2.35,0.83":0.3347,"1.76,-0.52":0.3254,"0.35,1.95":0.321,"0.86,1.4":0.3227,"2.2,-1.15":0.3325,"-2.2,-1.15":0.3335,"1.2,-1.65":0.3252,"2.55,1.8":0.3287,"-1.5,-0.3":0.3265,"0,0.8":0.3262,"1.3,-0.7":0.3315,"1.3,1.2":0.3255,"-0.8,1.2":0.328,"-1.5,1.25":0.3254,"1.5,1.25":0.3264,"0,-0.1":0.325,"-1.25,-1":0.3206,"1.2,-1":0.3282,"-0.8,-0.5":0.3252,"0.8,-0.5":0.3278});

const defs=(m,id)=>m.actors?.[id]??m.props?.[id];
const anchor=(x,z)=>{const v=GROUND[[x,z].join(',')];if(!Number.isFinite(v))throw Error('Unverified native A6 ground '+[x,z]);return v};
function cue(beat,name,rate){
 const sample=beat.cueSamples?.[name];const t=Number.isInteger(sample)?sample/rate:beat.cues?.[name];
 if(!Number.isFinite(t)||t<=beat.start||t>=beat.end)throw Error('Verified A6 semantic cue missing '+beat.id+'/'+name);
 return t;
}
function refFrame(def){return def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0]}
function boundsOf(def,height,frame){
 const frames=Array.isArray(frame)?frame:[frame],scale=height/refFrame(def).visibleBounds.h;
 let half=0,top=0,below=0;for(const name of frames){const f=def.frames.find(f=>f.name===name),b=f.visibleBounds,p=f.pivot;
 if(!b||!p||![b.x,b.y,b.w,b.h,p.x,p.y].every(Number.isFinite))throw Error('Invalid A6 art bounds');
 half=Math.max(half,Math.abs(b.x-p.x)*scale,Math.abs(b.x+b.w-p.x)*scale);
 top=Math.max(top,(p.y-b.y)*scale);below=Math.max(below,(b.y+b.h-p.y)*scale)}
 return {half:half+.08,top:top+.04,below:Math.max(0,below)+.035}
}
export function composeFrame(manifest,locale,time,reducedMotion=false,aspect=.62){
 const a=manifest.audio?.[locale];
 if(!a||a.beats?.length!==7||!Number.isFinite(a.duration)||a.duration<=0)throw Error('Incomplete A6 film clock');
 const t=clamp(Number(time)||0,0,a.duration);
 let i=0;while(i<6&&t>=a.beats[i+1].visualStart)i++;
 const b=a.beats[i],id=b.id,rate=manifest.sampleRate??44100;
 if(id!==BEAT_IDS[i]||![b.start,b.end,b.visualStart,b.visualEnd].every(Number.isFinite)||b.visualStart>b.start+1e-5||b.end>b.visualEnd+1e-5)throw Error('A6 source clock mismatch');
 const second=cue(b,'secondSentenceStart',rate);
 const third=id==='trust-refused'?cue(b,'thirdSentenceStart',rate):null;
 const fourth=id==='trust-refused'&&locale!=='he'?cue(b,'fourthSentenceStart',rate):null;
 const phase=t<second?0:third==null||t<third?1:fourth==null||t<fourth?2:3;
 const winStart=[b.start,second,third,fourth][phase],winEnd=[second,third??b.end,fourth??b.end,b.end][phase];
 const local=t-winStart,span=winEnd-winStart;
 function acted(base,gesture,settle,delay=.52,tail=.65){
  const onset=Math.min(delay,span*.26),release=Math.max(onset+.35,span-Math.min(tail,span*.22));
  const frame=local<onset?base:local<release?gesture:settle;
  return {frame,fitFrames:[...new Set([base,gesture,settle])],acting:frame===gesture&&local>=onset&&local<release,local,span};
 }
  const progress=relative(t,b.visualStart,b.visualEnd),spoken=relative(t,b.start,b.end),elapsed=t-b.visualStart;
 const actors=[],props=[],structures=[],groundPatches=[];
 let sector='egypt-potiphar-household',worldKind='egypt-potiphar-household',shotId=id,showPit=false,pitState='out-of-view',azimuth=.06,elevation=.33;
  const add=(bucket,id,asset,x,z,h,frame,opts={})=>{
  const d=defs(manifest,asset);if(!d||!d.frames?.some(f=>f.name===frame))throw Error('Missing required A6 asset/frame '+asset+'/'+frame);
  if([...actors,...props].some(x=>x.id===id))throw Error('Duplicate A6 film actor '+id);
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
 function set(kind){
  sector=kind;worldKind=kind;azimuth=.08;elevation=.27;
  const setKey=kind==='egypt-potiphar-household-doorway'?'estate-household-doorway':kind;
  const mods=manifest.sets?.[setKey]?.modules;
  if(!Array.isArray(mods)||mods.length<2)throw Error('Missing A6 physical setting modules '+setKey);
  for(const m of mods){if(!manifest.materials?.[m.material])throw Error('Missing setting material '+m.material);structures.push({id:'scene-'+m.id,asset:m.material,x:m.center[0],y:m.center[1],z:m.center[2],width:m.dimensions[0],height:m.dimensions[1],depth:m.dimensions[2]})}
 }
 const home=()=>set('egypt-potiphar-household'),door=()=>set('egypt-potiphar-household-doorway'),prison=()=>set('egypt-royal-prison');
 function yosef(x,z,frame='idle',face=-1){pose('yosef','yosef_servant',x,z,1.45,frame,face)}
 function wife(x,z,frame='idle',face=1){pose('wife','potiphar-wife',x,z,1.64,frame,face)}
 function potiphar(x,z,frame='idle',face=1){pose('potiphar','potiphar',x,z,1.69,frame,face)}
 function jailed(x,z,frame='idle',face=-1){pose('yosef','yosef_prison',x,z,1.45,frame,face)}
 function warden(x,z,frame='standing',face=1){pose('warden','prison-warden',x,z,1.68,frame,face)}
 function goods(x,z){prop('household-goods','household_goods',x,z,.62,'idle')}
 function cloth(x,z,h=1.04){
  // Center-pivot isolated evidence asset. Place its visible bottom on measured terrain,
  // never attach to a body or fabricate a physical grasp. No simultaneous worn outer.
  const d=defs(manifest,'household-outer-garment'),f=d.frames.find(f=>f.name==='idle');
  const y=anchor(x,z)+(f.visibleBounds.y+f.visibleBounds.h-f.pivot.y)*h/refFrame(d).visibleBounds.h;
  prop('retained-garment','household-outer-garment',x,z,h,'idle',{y,shadow:false});
 }
 function refusalPair(refusal=false){home();azimuth=.12;
  yosef(-.82,.4,refusal?'refuse':'listen',-1);
  wife(.82,.45,refusal?'idle':acted('idle','speak','listen',.48,.65),1)
 }
 switch(id){
 case 'trust-refused': {
  // HE first sentence explicitly combines the request and refusal; no fabricated sentence timestamp.
  // A brief editorial cut within that one measured source sentence separates the calm non-contact reactions.
  if(phase===0){const refused=locale==='he'&&t>=b.start+(second-b.start)*.57;shotId=refused?'calm-refusal':'ordinary-request';refusalPair(refused)}
  else if(locale!=='he'&&phase===1){shotId='calm-refusal';refusalPair(true)}
  else{home();azimuth=-.10;shotId=phase===(locale==='he'?1:2)?'trust-remembered':'integrity-held';yosef(-1.5,-.3,acted('idle','gesture','idle',.54,.62),1)}
  break;
 }
 case 'daily-pressure':
  if(phase===0){shotId='repeated-pressure';home();yosef(-.82,.4,'refuse',-1);wife(.82,.45,acted('idle','speak','listen',.52,.70),1)}
  else{shotId='empty-work-space';home();yosef(-.82,.4,acted('idle','gesture','idle',.55,.62),-1);goods(.82,.45)}
  break;
 case 'garment-escape':
  door();
  if(phase===0){
   // Two safe match cuts within same sentence: fully clothed man beforehand, then retained garment apart.
   // Do not show a hand pulling garment or body contact.
   const evidence=t>=b.start+(second-b.start)*.55;
   if(!evidence){shotId='doorway-before-escape';azimuth=.02;elevation=.23;yosef(0,-2.25,'idle',1)}
   else{shotId='garment-left-behind';azimuth=.02;elevation=.23;wife(-.62,-2.2,'idle',-1);cloth(.62,-2.2,1.05)}
  }else{shotId='yosef-outside';azimuth=-.18;elevation=.25;pose('yosef','yosef_under',1.15,1.03,1.45,'idle',1)}
  break;
 case 'false-household-account':
  home();
  if(phase===0){shotId='account-reported-not-reenacted';wife(-1.2,1.05,acted('idle','speak','listen',.50,.70),-1);pose('anonymous-household-member','household-member',1.2,1.05,1.62,'idle',1)}
  else{shotId='garment-retained';cloth(-1.5,-.3,1.40)}
  break;
 case 'master-hears':
  home();
  if(phase===0){shotId='master-hears-account';wife(-.82,.4,acted('idle','speak','listen',.48,.72),-1);potiphar(.82,.45,'listen',1)}
  else{shotId='master-displeasure';potiphar(1.15,1.03,acted('listen','grave-reaction','grave-reaction',.45,.55),1);cloth(-.82,.4,.90);azimuth=-.12}
  break;
 case 'royal-prison':
  prison();
  if(phase===0){shotId='custody-arrival';azimuth=.12;elevation=.28;jailed(0,.8,'idle',1)}
  else{shotId='warden-favor';jailed(-.82,.4,'listen',-1);warden(.82,.45,acted('standing','receive','observe',.52,.62),1)}
  break;
 case 'prison-trust':
  prison();
  if(phase===0){shotId='entrusted-in-custody';jailed(-.82,.4,'listen',-1);warden(.82,.45,acted('observe','entrust','standing',.60,.72),1)}
  else{shotId='quiet-custody-oversight';jailed(-.82,.4,acted('idle','oversee','check-in',.50,.66),-1);pose('anonymous-prisoner','prisoner-neutral',.82,.45,1.62,'idle',1)}
  break;
 }
   // Fit actual visible alpha rectangle in each current pose. Use moderate crop; enough headroom without empty scenery.
 // Frame grounded silhouettes, keeping physical architecture visible without forcing full-room width.
 let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];function include(lo,hi){for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],lo[k]);mx[k]=Math.max(mx[k],hi[k])}}
 for(const d of [...actors,...props.filter(x=>x.layer!=='backdrop')]){
  const q=boundsOf(defs(manifest,d.asset),d.height,d.fitFrames??d.frame);
  // Foot-anchored upright billboard occupies a shallow local depth; horizontal max conservative.
  include([d.x-q.half,d.y-q.below,d.z-.12],[d.x+q.half,d.y+q.top,d.z+.12]);
 }

 if(shotId==='custody-arrival')include([1.0,.30,-2.45],[2.2,2.45,-2.15]);
 if(!actors.length&&!props.some(x=>x.layer!=='backdrop'))throw Error('Empty A6 composition');

 const shot={target:mn.map((x,k)=>(x+mx[k])/2),azimuth,elevation,bounds:{min:mn,max:mx},padding:.18,maxZoom:4.3};
 return {index:i,beatId:id,shotId,sector,sourceRef:b.ref,caption:b.caption,shot,actors,props,structures,groundPatches,terrain:{showPit,pitState,showPalms:false},tint:null,worldKind,elapsed:t,duration:a.duration,progress,spokenProgress:spoken,semanticSecondSentenceStart:second,semanticThirdSentenceStart:third,semanticFourthSentenceStart:fourth}
}
