// Source-bound A2 native-stage visual score. All positions are local theatrical blocking, not geography.
// Pose changes are independent authored keys. No gait candidate is validated; never translate a static sprite.
export const BEAT_IDS=Object.freeze(['send','journey','lost','dotan','distance','plot','reuven','intention']);
const SOURCE_CUTS=new Set(['send','journey','dotan']);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const held=(p,keys)=>keys.reduce((v,[on,k])=>p>=on?k:v,keys[0][1]);
const GROUND=Object.freeze({"-1.2,-0.25":0.3271,"0,-0.55":0.3211,"1.2,-0.25":0.3254,"-0.94,1.13":0.3301,"0.94,1.13":0.3217,"-0.82,0.4":0.3382,"0.82,0.45":0.3147,"0.1,0.5":0.3288,"-0.82,0.6":0.3361,"0.82,0.4":0.3151,"-1.2,1.05":0.3302,"0,1.05":0.3224,"1.2,1.05":0.3248,"1.05,-2":0.333,"1.15,1.03":0.3237,"2.35,0.83":0.3347,"1.76,-0.52":0.3254,"0.35,1.95":0.321});
const PIT=Object.freeze({x:-1.1,z:-.5,r:1.23,y:.49});
export const SECTORS=Object.freeze({
 shechem:'canaan-shechem-pasture',hebron:'canaan-hebron-home',field:'canaan-shechem-field',dotan:'canaan-dothan-pasture',pit:'canaan-dothan-pit'
});
const LIMITS=Object.freeze({shechem:{azimuth:-.08,elevation:.31},hebron:{azimuth:.10,elevation:.26},field:{azimuth:-.04,elevation:.27},dotan:{azimuth:-.10,elevation:.43},pit:{azimuth:-.08,elevation:.44}});
function anchor(x,z){const y=GROUND[[x,z].join(',')];if(!Number.isFinite(y))throw Error('Unverified native ground anchor '+[x,z]);return y}
const defs=(m,id)=>m.actors?.[id]??m.props?.[id];
function defaultHeight(def){return (def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0]).visibleBounds.h;}
function extents(def,height){
 let scale=height/defaultHeight(def),half=0,top=0,below=0;
 for(const f of def.frames){
  const b=f.visibleBounds,p=f.pivot;if(!b||!p||![b.x,b.y,b.w,b.h,p.x,p.y].every(Number.isFinite))throw Error('Invalid art bounds');
  half=Math.max(half,Math.abs(b.x-p.x)*scale,Math.abs(b.x+b.w-p.x)*scale);
  top=Math.max(top,(p.y-b.y)*scale);below=Math.max(below,(b.y+b.h-p.y)*scale);
 }
 return {half:half+.09,top:top+.04,below:Math.max(0,below)+.04};
}
function secondStart(beat,sampleRate){
 // Primary semantic location cuts must be bound to audio producer's verified sentence join.
 // The optional source markers schema allows aliases; never estimate or use text percentage for location.
 const c=beat.cues;
 let raw=c?.secondSentenceStart??c?.sentence2??beat.secondSentenceStart;
 if(raw==null&&Array.isArray(c)){raw=c.find(x=>['secondSentenceStart','sentence2','second-sentence'].includes(x.id??x.name))??null}
 if(raw==null&&Array.isArray(beat.sentences)){raw=beat.sentences[1]?.start}
 const sample=beat.cueSamples?.secondSentenceStart;
 if(Number.isInteger(sample)&&Number.isFinite(sampleRate)&&sampleRate>0)raw=sample/sampleRate;
 const sec=typeof raw==='object'&&raw?raw.seconds??raw.time??raw.start:raw;
 return Number.isFinite(sec)&&sec>beat.start&&sec<beat.end?sec:null;
}
export function composeFrame(manifest,locale,time,reducedMotion=false,aspect=.62){
 const a=manifest.audio?.[locale];if(!a||!Array.isArray(a.beats)||a.beats.length!==8||!Number.isFinite(a.duration)||a.duration<=0)throw Error('Incomplete A2 localized film clock');
 const seconds=clamp(Number(time)||0,0,a.duration);let i=0;
 while(i<7&&seconds>=a.beats[i+1].visualStart)i++;
 const beat=a.beats[i],id=beat.id;
 if(id!==BEAT_IDS[i]||![beat.start,beat.end,beat.visualStart,beat.visualEnd].every(Number.isFinite)||beat.visualStart-beat.start>1e-5||beat.end-beat.visualEnd>1e-5)throw Error('A2 source clock mismatch');
 const cut=secondStart(beat,manifest.sampleRate??44100);
 if(SOURCE_CUTS.has(id)&&cut==null)throw Error('Verified source-sentence location cue missing '+locale+'/'+id);
 const p=relative(seconds,beat.visualStart,beat.visualEnd),spoken=relative(seconds,beat.start,beat.end),elapsed=seconds-beat.visualStart;
 const first=cut!=null?seconds<cut:spoken<.52;
 let sector='field',shotId=id,worldKind='shechem-field';
 const actors=[],props=[],structures=[];
 const put=(bucket,subject,asset,x,y,z,height,frame,extra={})=>{
  const def=defs(manifest,asset);if(!def||!def.frames.some(f=>f.name===frame))throw Error('Missing frame '+asset+'/'+frame);
  if([...actors,...props].some(x=>x.id===subject))throw Error('Duplicated film identity '+subject);
  bucket.push({id:subject,asset,frame,x,y,z,height,face:1,lean:0,scaleX:1,scaleY:1,...extra});
 };
 const pose=(name,x,z,h,frame,opt={})=>{
  const asset=name==='yosef'?'yosef_coat':name;
  // Breathe very subtly around the planted pivot. No displacement or stage sliding.
  const breath=reducedMotion?0:Math.sin(elapsed*1.65+(opt.phase??0))*0.004;
  put(actors,name,asset,x,anchor(x,z),z,h,frame,{face:opt.face??1,layer:'actors',shadow:true,scaleY:1+breath,scaleX:1-breath*.35,action:opt.action??frame});
 };
 function backdrop(){put(props,'canaan-hills','canaan-hills',0,.30,-2.36,1.30,'idle',{layer:'backdrop'});}
 function home(){
  sector='hebron';worldKind='hebron-home';
  const mods=manifest.sets?.['canaan-hebron-home']?.modules;
  if(!Array.isArray(mods)||mods.length!==7)throw Error('Missing source-continuous Hebron home set');
  for(const m of mods){
   if(!manifest.materials?.[m.material]||!m.center?.every(Number.isFinite)||!m.dimensions?.every(x=>Number.isFinite(x)&&x>0))throw Error('Invalid Hebron module '+m.id);
   structures.push({id:'home-'+m.id,asset:m.material,x:m.center[0],y:m.center[1],z:m.center[2],width:m.dimensions[0],height:m.dimensions[1],depth:m.dimensions[2]});
  }
  // The home is an open-sided real module assembly, no house sprite/card or new scene.
 }
 function sheep(){
  const sf=['alert','lower','graze','chew','graze','lower'];
  for(const [n,x,z,h,k] of [['flock-left',-.94,1.13,.55,0],['flock-right',.94,1.13,.57,2]]){
   let f=reducedMotion?'graze':sf[Math.floor(elapsed*.78+k)%sf.length];
   put(props,n,'sheep',x,anchor(x,z),z,h,f,{face:k===0?-1:1,shadow:true,layer:'actors'});
  }
 }
 function firstFlock(){
  sector='shechem';worldKind='shechem-pasture';shotId='send-shechem';backdrop();
  // Actual siblings shown as representative subset. No individual invented speech.
  pose('dan',-1.2,-.25,1.43,'idle',{face:-1});
  pose('naftali',0,-.55,1.42,'listen',{face:1,phase:1.2});
  pose('gad',1.2,-.25,1.44,'idle',{face:1,phase:2.1});
  sheep();
 }
 function homeTalk(frameYaakov,frameYosef,shot){
  home();shotId=shot;
  pose('yaakov',-.82,.4,1.67,frameYaakov,{face:-1});
  pose('yosef',.82,.45,1.45,frameYosef,{face:1,phase:.9});
 }
 function fieldSolo(){
  sector='field';worldKind='shechem-field';shotId='journey-field';backdrop();
  // Travel is conveyed by geographically distinct shot, planted arrival, not sliding.
  pose('yosef',.1,.5,1.45,'idle',{face:1});
 }
 function guideTalk(frameGuide,frameYosef,shot){
  sector='field';worldKind='shechem-field';shotId=shot;backdrop();
  pose('yosef',-.82,.6,1.45,frameYosef,{face:-1});
  // Field-man own right/left authored frames already oriented; do not mirror.
  pose('field-man',.82,.4,1.63,frameGuide,{face:1,phase:1.2});
 }
 function distanceGroup(react){
  sector='dotan';worldKind='dotan-pasture';shotId='dotan-distance';backdrop();
  pose('dan',-1.2,1.05,1.43,react?'gesture':'idle',{face:-1,phase:.3});
  pose('naftali',0,1.05,1.42,'listen',{face:-1,phase:1.2});
  pose('gad',1.2,1.05,1.44,react?'gesture':'idle',{face:1,phase:2.1});
  pose('yosef',1.05,-2,1.45,'idle',{face:1,phase:.6});
 }
 function pitGroup(includeReuven,includeDistant){
  sector='pit';worldKind='dotan-pit';shotId=includeReuven?'dotan-reuven':'dotan-plot';backdrop();
  // All bodies remain away from the single native empty pit (root6).
  // Anonymous group reaction in collective gesture, not a named instigator.
  pose('dan',1.15,1.03,1.43,includeReuven?'listen':'gesture',{face:includeReuven?1:-1,phase:.5});
  pose('naftali',2.35,.83,1.42,includeReuven?'listen':'gesture',{face:1,phase:1.6});
  pose('gad',1.76,-.52,1.44,includeReuven?'listen':'idle',{face:1,phase:2.3});
  if(includeReuven)pose('reuven',.35,1.95,1.60,'gesture',{face:-1,phase:.8});
  if(includeDistant)pose('yosef',1.05,-2,1.45,'idle',{face:1,phase:.6});
 }
 switch(id){
 case 'send':
  if(first)firstFlock();else homeTalk('gesture',spoken>.86?'gesture':'idle','send-hebron');break;
 case 'journey':
  if(first)homeTalk('gesture','idle','journey-hebron');else fieldSolo();break;
 case 'lost':
  guideTalk(first?'gesture':'listen',first?'idle':'gesture','lost-question');break;
 case 'dotan':
  if(first)guideTalk(held(spoken,[[0,'turn'],[.12,'point']]),'idle','dotan-direction');else distanceGroup(false);break;
 case 'distance':
  distanceGroup(!first);break;
 case 'plot':
  pitGroup(false,false);break;
 case 'reuven':
  pitGroup(true,false);break;
 case 'intention':
  pitGroup(true,true);break;
 }
 const showPit=['plot','reuven','intention'].includes(id);
 const orientation=LIMITS[sector],portrait=aspect<.92;
 // Fit actual maximum authored silhouettes at fixed stage positions across gestures.
 // Backdrop/house architecture are deliberately not target-fit so subject stays readable.
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 function include(lo,hi){for(let k=0;k<3;k++){min[k]=Math.min(min[k],lo[k]);max[k]=Math.max(max[k],hi[k]);}}
 for(const d of [...actors,...props.filter(p=>p.layer!=='backdrop')]){
  const e=extents(defs(manifest,d.asset),d.height);
  include([d.x-e.half,d.y-e.below,d.z-e.half],[d.x+e.half,d.y+e.top,d.z+e.half]);
 }
 if(showPit)include([PIT.x-PIT.r,.27,PIT.z-PIT.r],[PIT.x+PIT.r,PIT.y,PIT.z+PIT.r]);
 const target=min.map((x,k)=>(x+max[k])/2);
 const elevation=orientation.elevation+(portrait&&['shechem','dotan','pit'].includes(sector)?.10:0);
 const shot={target,azimuth:orientation.azimuth,elevation,bounds:{min,max},padding:.15,maxZoom:4};
 return {index:i,beatId:id,shotId,sector:SECTORS[sector],sourceRef:beat.ref,caption:beat.caption,shot,actors,props,structures,terrain:{showPit},tint:null,tilt:orientation.azimuth,worldKind,elapsed:seconds,duration:a.duration,progress:p,spokenProgress:spoken,semanticSecondSentenceStart:cut};
}
