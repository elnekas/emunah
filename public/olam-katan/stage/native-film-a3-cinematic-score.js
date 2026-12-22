// Genesis 37:23–36. Native Qt world, editorial scene cuts on measured speech joins.
// Source labels describe events; staging is illustrative. No violent action or guessed seller identity.
export const BEAT_IDS=Object.freeze(['stripped-and-cast','caravan','yehudahs-proposal','sale','reuven-returns','coat-as-evidence','yaakov-mourns','egypt']);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
const GROUND=Object.freeze({"-1.2,-0.25":0.3271,"0,-0.55":0.3211,"1.2,-0.25":0.3254,"-0.94,1.13":0.3301,"0.94,1.13":0.3217,"-0.82,0.4":0.3382,"0.82,0.45":0.3147,"0.1,0.5":0.3288,"-0.82,0.6":0.3361,"0.82,0.4":0.3151,"-1.2,1.05":0.3302,"0,1.05":0.3224,"1.2,1.05":0.3248,"1.05,-2":0.333,"1.15,1.03":0.3237,"2.35,0.83":0.3347,"1.76,-0.52":0.3254,"0.35,1.95":0.321,"0.86,1.4":0.3227,"2.2,-1.15":0.3325,"1.2,-1.65":0.3252,"2.55,1.8":0.3287,"-1.5,-0.3":0.3265,"0,0.8":0.3262,"1.3,-0.7":0.3315,"1.3,1.2":0.3255,"-0.8,1.2":0.328,"-1.5,1.25":0.3254,"1.5,1.25":0.3264,"0,-0.1":0.325,"-1.25,-1":0.3206,"1.2,-1":0.3282,"-0.8,-0.5":0.3252,"0.8,-0.5":0.3278});
const PIT={x:-1.1,z:-.5,r:1.23,y:.49};
const defs=(m,id)=>m.actors?.[id]??m.props?.[id];
const anchor=(x,z)=>{const v=GROUND[[x,z].join(',')];if(!Number.isFinite(v))throw Error('Unverified native A3 ground '+[x,z]);return v};
function cue(beat,name,rate){
 const sample=beat.cueSamples?.[name];const t=Number.isInteger(sample)?sample/rate:beat.cues?.[name];
 if(!Number.isFinite(t)||t<=beat.start||t>=beat.end)throw Error('Verified A3 semantic cue missing '+beat.id+'/'+name);
 return t;
}
function refFrame(def){return def.frames.find(f=>f.name==='idle')||def.frames.find(f=>f.name==='upright')||def.frames.find(f=>f.name==='alert')||def.frames[0]}
function boundsOf(def,height,frame){
 const f=def.frames.find(f=>f.name===frame),b=f.visibleBounds,p=f.pivot,scale=height/refFrame(def).visibleBounds.h;
 if(!b||!p||![b.x,b.y,b.w,b.h,p.x,p.y].every(Number.isFinite))throw Error('Invalid A3 art bounds');
 return {half:Math.max(Math.abs(b.x-p.x),Math.abs(b.x+b.w-p.x))*scale+.07,top:(p.y-b.y)*scale+.04,below:Math.max(0,(b.y+b.h-p.y)*scale)+.035}
}
export function composeFrame(manifest,locale,time,reducedMotion=false,aspect=.62){
 const a=manifest.audio?.[locale];
 if(!a||a.beats?.length!==8||!Number.isFinite(a.duration)||a.duration<=0)throw Error('Incomplete A3 film clock');
 const t=clamp(Number(time)||0,0,a.duration);
 let i=0;while(i<7&&t>=a.beats[i+1].visualStart)i++;
 const b=a.beats[i],id=b.id,rate=manifest.sampleRate??44100;
 if(id!==BEAT_IDS[i]||![b.start,b.end,b.visualStart,b.visualEnd].every(Number.isFinite)||b.visualStart>b.start+1e-5||b.end>b.visualEnd+1e-5)throw Error('A3 source clock mismatch');
 const second=id==='egypt'?null:cue(b,'secondSentenceStart',rate);
 const third=id==='sale'?cue(b,'thirdSentenceStart',rate):null;
 const phase=second==null?0:t<second?0:third==null||t<third?1:2;
 const progress=relative(t,b.visualStart,b.visualEnd),spoken=relative(t,b.start,b.end),elapsed=t-b.visualStart;
 const actors=[],props=[],structures=[];
 let sector='canaan-dothan-pit',worldKind='dotan-pit',shotId=id,showPit=false,pitState='out-of-view',azimuth=.04,elevation=.42;
 const add=(bucket,id,asset,x,z,h,frame,opts={})=>{
  const d=defs(manifest,asset);if(!d||!d.frames?.some(f=>f.name===frame))throw Error('Missing required A3 asset/frame '+asset+'/'+frame);
  if([...actors,...props].some(x=>x.id===id))throw Error('Duplicate A3 film actor '+id);
  const y=opts.y??anchor(x,z);
  bucket.push({id,asset,frame,x,y,z,height:h,face:1,layer:'actors',scaleX:1,scaleY:1,lean:0,shadow:true,...opts});
 };
 const pose=(id,asset,x,z,h,frame,face=1)=>{
  const breath=reducedMotion?0:Math.sin(elapsed*1.4+id.length*.72)*.003;
  add(actors,id,asset,x,z,h,frame,{face,scaleY:1+breath,scaleX:1-breath*.35,action:frame});
 };
 const prop=(id,asset,x,z,h,frame,opt={})=>add(props,id,asset,x,z,h,frame,opt);
 function hills(){prop('canaan-hills','canaan-hills',0,-2.36,1.25,'idle',{y:.30,layer:'backdrop',shadow:false})}
 function pit(state='empty'){showPit=true;pitState=state;sector='canaan-dothan-pit';worldKind='dotan-pit';azimuth=-.08;elevation=.52;hills()}
 function road(){sector='canaan-caravan-road';worldKind='caravan-road';azimuth=.10;elevation=.29;hills()}
 function setHome(){sector='canaan-hebron-home';worldKind='hebron-home';azimuth=.10;elevation=.27;
  const mods=manifest.sets?.['canaan-hebron-home']?.modules;
  if(!Array.isArray(mods)||mods.length!==7)throw Error('Missing A3 same Hebron home');
  for(const m of mods){if(!manifest.materials?.[m.material])throw Error('Missing home material '+m.material);structures.push({id:'home-'+m.id,asset:m.material,x:m.center[0],y:m.center[1],z:m.center[2],width:m.dimensions[0],height:m.dimensions[1],depth:m.dimensions[2]})}
 }
 function egyptEntry(){sector='egypt-potiphar-estate-entry';worldKind='egypt-entry';azimuth=.08;elevation=.26;
  if(!manifest.materials?.['estate-wall-tile'])throw Error('Missing Egyptian entry material');
  // Actual three-dimensional simple threshold only. Artistic unornamented wall proportions, not archaeological assertions.
  for(const [n,x,y,z,w,h,d] of [['left',-2.45,1.35,-1.75,1.96,2.15,.36],['right',2.45,1.35,-1.75,1.96,2.15,.36],['lintel',0,2.56,-1.75,2.94,.38,.36]])structures.push({id:'estate-'+n,asset:'estate-wall-tile',x,y,z,width:w,height:h,depth:d})
 }
 function caravan(withTraveller=true){
  road();
  prop('laden-camel','camel_loaded',1.2,-1,1.62,'idle',{face:1});
  if(withTraveller){prop('second-laden-camel','camel_loaded',-1.25,-1,1.46,'idle',{face:1});pose('anonymous-caravan-traveller','merchant',.1,.5,1.60,'idle',-1)}
 }
 function meal(speaking=false){
  road();sector='canaan-dothan-meal';worldKind='dotan-meal';
  pose('yehudah','yehudah',-1.5,1.25,1.60,speaking?'gesture':'seated',-1);
  pose('naftali','naftali',0,.8,1.42,'sit',1);
  if(!speaking)prop('bread','bread',1.3,1.2,.42,'idle');
  if(!speaking)prop('cameled-cargo','camel_loaded',1.2,-1,1.22,'idle',{face:1});
  else pose('gad','gad',1.5,1.25,1.44,'listen',1)
 }
 switch(id){
 case 'stripped-and-cast':
  if(phase===0){pit('out-of-view');
   // Editorial midpoint within SAME source sentence, never claimed to be word-synchronized.
   // Match-cut wardrobe intact -> modest under-tunic with detached coat; no witnessed attack or stripping.
   const afterRemoval=t>=b.start+(second-b.start)*.58;
   shotId=afterRemoval?'coat-removed-safe-cut':'arrival-before-harm';
   pose('yosef',afterRemoval?'yosef_plain':'yosef_coat',.35,1.95,1.45,afterRemoval?'idle':'pasture-idle',-1);
   if(afterRemoval)prop('coat','ketonet_pasim',2.35,.83,.94,'clean');
   else pose('dan','dan',2.35,.83,1.43,'idle',1);
  }else{shotId='dry-pit-after-casting';pit('occupied-out-of-view');
   // Empty of water, not a claim the person is absent; native solid geometry cannot show below rim.
   // Clean coat beside pit conveys changed state without showing stripping or assault.
   prop('coat','ketonet_pasim',1.15,1.03,.94,'clean')
  }break;
 case 'caravan':
  if(phase===0){shotId='brothers-meal';meal(false)}else{shotId='laden-caravan';caravan(true)}break;
 case 'yehudahs-proposal':
  shotId=phase===0?'proposal-speaking':'proposal-accepted';meal(true);
  if(phase===1){actors[0].frame='listen';actors[0].action='listen';actors[2].frame='idle';actors[2].action='idle'}
  break;
 case 'sale':
  if(phase===0){shotId='passing-traders';caravan(true)}
  else if(phase===1){shotId='passive-sale-symbol';road();sector='canaan-dothan-payment';worldKind='dotan-payment';
   // No named or visually identifying recipient. Symbolic transaction insert separate from any buyer/seller.
   prop('silver-weight','silver-weight',.1,.5,.95,'rest')
  }else{shotId='road-to-egypt';caravan(false);pose('yosef','yosef_plain',-1.25,-1,1.45,'idle',-1)}break;
 case 'reuven-returns':
  if(phase===0){shotId='reuven-empty-pit';pit('empty');
   pose('reuven','reuven',1.15,1.03,1.60,'listen',1)
  }else{shotId='reuven-reports';road();sector='canaan-dothan-meal';worldKind='dotan-meal';
   pose('reuven','reuven-distress',-1.2,1.05,1.60,'idle',-1);
   pose('gad','gad',1.2,1.05,1.44,'listen',1)
  }break;
 case 'coat-as-evidence':
  if(phase===0){shotId='coat-stained';road();sector='canaan-dothan-meal';worldKind='dotan-meal';
   const marked=t>=b.start+(second-b.start)*.42;
   prop('coat','ketonet_pasim',.1,.5,1.45,marked?'stained':'clean');shotId=marked?'coat-stained':'coat-before-evidence'
  }else{shotId='father-recognizes';setHome();pose('yaakov','yaakov_mourning',-.82,.4,1.67,'recognition',-1);
   prop('coat','ketonet_pasim',.82,.45,1.0,'stained')
  }break;
 case 'yaakov-mourns':
  setHome();shotId=phase===0?'mourning':'family-comfort';
  if(phase===0)pose('yaakov','yaakov_mourning',.1,.5,1.67,'mourning',-1);
  else{pose('yaakov','yaakov_mourning',0,.8,1.67,'mourning',-1);pose('naftali','naftali',1.3,1.2,1.42,'listen',1);pose('anonymous-daughter','family-daughter',-1.5,1.25,1.55,'idle',-1)}
  break;
 case 'egypt':
  shotId='potiphar-threshold';egyptEntry();pose('yosef','yosef_plain',-.82,.4,1.45,'idle',-1);pose('potiphar','potiphar',.82,.45,1.69,'idle',1);break;
 }
 // Fit actual visible alpha rectangle in each current pose. Use moderate crop; enough headroom without empty scenery.
 // Source-relevant pit, coat and coin inserts are framed; unrelated backdrop/architectural widths do not drive zoom.
 let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];function include(lo,hi){for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],lo[k]);mx[k]=Math.max(mx[k],hi[k])}}
 for(const d of [...actors,...props.filter(x=>x.layer!=='backdrop')]){
  const q=boundsOf(defs(manifest,d.asset),d.height,d.frame);
  // Foot-anchored upright billboard occupies a shallow local depth; horizontal max conservative.
  include([d.x-q.half,d.y-q.below,d.z-.12],[d.x+q.half,d.y+q.top,d.z+.12]);
 }
 if(showPit)include([PIT.x-PIT.r,.27,PIT.z-PIT.r],[PIT.x+PIT.r,PIT.y,PIT.z+PIT.r]);
 if(!actors.length&&!props.some(x=>x.layer!=='backdrop'))throw Error('Empty A3 composition');
 if(aspect<.92&&showPit)elevation+=.06;
 const shot={target:mn.map((x,k)=>(x+mx[k])/2),azimuth,elevation,bounds:{min:mn,max:mx},padding:.18,maxZoom:4.3};
 return {index:i,beatId:id,shotId,sector,sourceRef:b.ref,caption:b.caption,shot,actors,props,structures,terrain:{showPit,pitState},tint:null,worldKind,elapsed:t,duration:a.duration,progress,spokenProgress:spoken,semanticSecondSentenceStart:second,semanticThirdSentenceStart:third}
}
