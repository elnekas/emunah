// Authored visual score for the actual native Canaan stage. All placement directions are theatrical,
// not geography, biography, or attributed speech. Clock is the current locale's decoded narration.
export const BEAT_IDS=['settle','report','coat','rift','sheaves','response','stars','remember'];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v)),mix=(a,b,p)=>a+(b-a)*p;
const smooth=(v)=>{v=clamp(v);return v*v*(3-2*v)};
const ramp=(p,l,h)=>smooth((p-l)/(h-l));
const pulse=(p,l,peak,r)=>ramp(p,l,peak)*(1-ramp(p,peak,r));
const relative=(t,a,b)=>clamp((t-a)/Math.max(.001,b-a));
export const SECTORS=Object.freeze({homeland:{angle:0},pasture:{angle:-.16},house:{angle:.14},'dream-field':{angle:-.35},'dream-sky':{angle:.35}});
// Shot extents bound the playing area and bodies, NOT the distant scenery or full floating pedestal.
const shots={
 settle:{sector:'homeland',width:4.45,height:2.18,cz:0,elevation:.19},report:{sector:'pasture',width:5.04,height:2.10,cz:.0,elevation:.17},
 coat:{sector:'house',width:3.15,height:2.00,cz:.15,elevation:.17},rift:{sector:'house',width:4.72,height:2.12,cz:0,elevation:.19},
 sheaves:{sector:'dream-field',width:4.05,height:1.82,cz:.14,elevation:.26},response:{sector:'house',width:4.65,height:2.10,cz:0,elevation:.19},
 stars:{sector:'dream-sky',width:4.03,height:3.35,cz:0,elevation:.14},remember:{sector:'house',width:4.68,height:2.08,cz:0,elevation:.17}};
const turn=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)];
const aka=(x)=>x==='yosef'?'yosef_coat':x;
const tshot=(s)=>{
 const a=SECTORS[s.sector].angle,w=s.width/2,y=s.height+.22,h=s.cz;
 // The adapter uses projection of all AABB corners. Keep this *actual view-space*
 // playing region conservative, rather than fitting the high distant native sky objects.
 return {target:[0,(.22+y)/2,h],azimuth:a,elevation:s.elevation,bounds:{min:[-w,.18,h-.67],max:[w,y,h+.59]},padding:.18};
};
export function composeFrame(manifest,locale,time,reduced=false,aspect=.62){
 const a=manifest.audio?.[locale];if(!a||!Array.isArray(a.beats)||a.beats.length!==8)throw Error('Incomplete localized film clock');
 const seconds=clamp(Number(time)||0,0,a.duration);let i=0;while(i<7&&seconds>=a.beats[i+1].visualStart)i++;
 const beat=a.beats[i],id=beat.id;if(id!==BEAT_IDS[i])throw Error('Visual score and source clock mismatch');
 const p=relative(seconds,beat.visualStart,beat.visualEnd),spoken=relative(seconds,beat.start,beat.end),elapsed=seconds-beat.visualStart;
 const portrait=aspect<.92,s={...shots[id]},sector=s.sector,angle=SECTORS[sector].angle,actors=[],props=[];
 if(portrait){Object.assign(s,({
  settle:{width:2.15,height:1.98,elevation:.26},report:{width:3.60,height:2.18,elevation:.41},
  coat:{width:2.54,height:1.84,elevation:.26},rift:{width:3.37,height:2.10,elevation:.52},
  sheaves:{width:3.62,height:1.8,elevation:.42},response:{width:3.46,height:2.12,elevation:.52},
  stars:{width:3.48,height:3.36,elevation:.17},remember:{width:3.44,height:2.08,elevation:.51}
 })[id])}
 const portraitBlocking={
  report:{dan:[-1.20,-.50,1.25],naftali:[-.38,-1.17,1.06],gad:[.60,-1.50,1.07],asher:[1.23,-.49,1.30]},
  rift:{reuven:[-.67,1.02,1.57],shimon:[-1.13,-1.49,1.11],yehudah:[0,-1.44,1.20],levi:[1.13,-1.47,1.12],yosef:[.68,1.10,1.58]},
  response:{yissachar:[-1.16,-1.53,1.18],zevulun:[.00,-1.48,1.07],reuven:[-.67,1.02,1.55],yehudah:[1.14,-1.50,1.18],yosef:[.70,.99,1.53]},
  remember:{shimon:[-1.22,-1.58,1.13],levi:[.02,-1.61,1.06],asher:[1.17,-1.54,1.15],yosef:[.67,.98,1.45],yaakov:[-.62,1.04,1.64]}
 };
 const put=(bucket,subject,asset,x,y,z,height,frame,extras={})=>{
  const [wx,wz]=turn(x,z,angle);bucket.push({id:subject,asset,frame,x:wx,y,z:wz,height,face:1,lean:0,scaleY:1,scaleX:1,...extras});
 };
 const actor=(name,x,z,h,action,opt={})=>{
  if(portrait&&portraitBlocking[id]?.[name])[x,z,h]=portraitBlocking[id][name];
  const asset=aka(name),def=manifest.actors?.[asset];if(!def)throw Error('Missing named character '+asset);
  const frames=def.actions?.[action]?.frames;if(!frames?.length)throw Error('Missing '+asset+' action '+action);
  const phase=opt.phase??0,move=reduced?0:Math.sin(elapsed*1.86+phase);
  // Each planted sprite bends at the ankles by fractions of a degree, NOT a moving flat portrait.
  // Major changes are hand-authored action frames, not this breathing detail.
  const which=frames[action==='tell'&&opt.handProgress!==undefined?Math.min(frames.length-1,Math.floor(clamp(opt.handProgress)*frames.length)):Math.min(frames.length-1,Math.floor((elapsed+phase)*Math.max(.6,def.actions[action].fps??1))%frames.length)];
  put(actors,name,asset,x,.235,z,h,which,{face:opt.face??(x<0?-1:1),action,scaleY:1+(reduced?0:.006*move),scaleX:1-(reduced?0:.0022*move),lean:(reduced?0:.007*move)+(opt.intent??0),shadow:true,layer:'actors'});
 };
 const prop=(name,asset,x,y,z,height,frame,extras={})=>put(props,name,asset,x,y,z,height,frame,extras);
 const held=(r,seq)=>seq.reduce((prev,[from,x])=>r>=from?x:prev,seq[0][1]);
 const brother=(name,x,z,h,phase,react='listen')=>{
  const lead=phase*.035,act=held(p,[[0,'idle'],[.16+lead,'listen'],[.37+lead,react],[.61+lead,'listen'],[.87,'idle']]);
  actor(name,x,z,h,act,{phase,intent:(reduced?0:Math.sign(x)*.047*pulse(p,.22+lead,.49+lead,.86)),face:x<0?-1:1});
 };
 if(id!=='stars'){prop('canaan-hills','canaan-hills',0,.26,-2.35,1.35,'idle',{layer:'backdrop'});}
 if(id==='settle'){
  actor('yaakov',-.16,.12,1.65,held(spoken,[[0,'idle'],[.22,'gesture'],[.72,'idle']]),{face:1,phase:.45});
 }else if(id==='report'){
  // Only from Bilhah and Zilpah; reported wrongdoing isn't enacted, Binyamin isn't cast here.
  if(spoken<.70){
   brother('dan',-1.68,-.44,1.24,.1);brother('naftali',-.85,-1.25,1.13,.7);brother('gad',.64,-1.19,1.16,1.3);brother('asher',1.68,-.47,1.24,1.8);
   actor('yosef',-.03,.67,1.38,'pasture-idle',{face:1,phase:1.0});
   const sf=['alert','lower','graze','chew','graze','lower'];
   for(const [j,x,z,h] of [[0,-.95,1.22,.50],[1,1.06,1.06,.55]]){
    const k=reduced?2:Math.floor((elapsed*(j===1?.88:.71)+j*2.3)%sf.length);prop('flock-'+j,'sheep',x,.235,z,h,sf[k],{face:j===1?-1:1,shadow:true,layer:'actors'});
   }
  }else{
   actor('yaakov',-.66,.28,1.55,'listen',{face:-1});actor('yosef',.66,.33,1.43,spoken<.91?'pasture-speak':'pasture-idle',{face:1,phase:.6});
   s.width=portrait?2.60:3.12;s.elevation=portrait?.28:.20;
  }
 }else if(id==='coat'){
  actor('yaakov',-.75,.10,1.60,held(spoken,[[0,'idle'],[.25,'gesture'],[.8,'idle']]),{face:-1,phase:.5,intent:-.025*pulse(p,.2,.55,.9)});
  actor('yosef',.67,.26,1.42,held(spoken,[[0,'idle'],[.48,'gesture'],[.88,'idle']]),{face:1,phase:1.7});
 }else if(id==='rift'){
  brother('reuven',-1.65,-.22,1.45,.2,'gesture');brother('shimon',-.72,-.47,1.28,1);brother('yehudah',.02,-.53,1.30,1.5);
  brother('levi',.58,-.18,1.30,2.1);actor('yosef',1.59,.30,1.50,spoken>.50&&spoken<.95?'tell':'idle',{face:1,phase:.6,handProgress:relative(spoken,.50,.95)});
 }else if(id==='sheaves'){
  const rise=ramp(spoken,.29,.57),bow=ramp(spoken,.65,.96);const centralFrame=['bow-60','lean-35','lean-15','upright'][Math.round(3*(reduced?(spoken>.48?1:0):rise))];
  prop('central-sheaf','dream_sheaf',0,.24,0,1.38,centralFrame,{face:1,shadow:true,layer:'actors'});
  const surround=[[-1.55,.86],[-1.49,-.33],[-.91,-1.39],[.91,-1.39],[1.49,-.33],[1.55,.86]];
  surround.forEach(([x,z],j)=>{const gathering=ramp(spoken,.57+j*.009,.77+j*.009);const bend=reduced?(spoken>.82):ramp(spoken,.74+.012*j,.95+.007*j);
   prop('gathering-sheaf-'+j,'dream_sheaf',x*(1-.17*gathering),.235,z*(1-.11*gathering),.75,
    ['upright','lean-15','lean-35','bow-60'][Math.round(3*bend)],{face:x<0?1:-1,lean:(reduced?0:(x<0?-.025:.025)*bow),shadow:true,layer:'actors'});});
 }else if(id==='response'){
  brother('yissachar',-1.69,-.38,1.32,.2,'gesture');brother('zevulun',-1.02,-1.43,1.2,1.05);brother('reuven',-.46,.51,1.46,1.3,'gesture');
  brother('yehudah',.48,-1.00,1.24,2.3);actor('yosef',1.58,.28,1.48,held(spoken,[[0,'gesture'],[.27,'idle'],[.80,'listen']]),{face:1,phase:.6});
 }else if(id==='stars'){
  const z=-.68, settling=reduced?(spoken>=.79?1:0):ramp(spoken,.65,.99);
  actor('yosef',0,.48,1.37,spoken>.17&&spoken<.88?'tell':'idle',{face:1,handProgress:relative(spoken,.17,.88)});
  for(const [j,x,y,h] of [['sun',-1.17,2.25,.66],['moon',1.17,2.24,.59]]){
    prop(j,j,x*(1-.12*settling),y-.26*settling,z,h,'idle',{lean:Math.sign(x)*.30*settling,layer:'sky'});
  }
  // Exactly eleven distinct stars, two airy arcs; neither sun nor moon is counted as a star.
  [[-1.46,2.91],[-.99,3.08],[-.48,3.16],[.01,3.23],[.52,3.16],[1.03,3.08],[1.48,2.88],[-.73,2.67],[-.25,2.77],[.27,2.77],[.76,2.66]].forEach(([x,y],j)=>{
    const settle=reduced?settling:ramp(spoken,.66+j*.008,.92+j*.007);
    prop('star-'+(j+1),'star',x*(1-.13*settle),y-.32*settle,z-.1,.22+(j%3)*.023,'idle',{lean:(x>=0?1:-1)*.29*settle,scaleX:1,scaleY:1-(reduced?0:.085*settle),layer:'sky'});});
 }else{
  brother('shimon',-1.77,-.45,1.15,.3);brother('levi',-1.11,-1.55,1.11,1.1);brother('asher',1.43,-.58,1.15,2.4);
  actor('yosef',.83,.31,1.42,held(spoken,[[0,'gesture'],[.19,'idle'],[.82,'listen']]),{face:1,phase:1.2});
  actor('yaakov',-.22,.48,1.64,held(spoken,[[0,'idle'],[.12,'gesture'],[.66,'idle'],[.90,'listen']]),{face:-1,phase:1.9,intent:(reduced?0:-.045*pulse(p,.17,.35,.64))});
 }
 return {index:i,beatId:id,sector,sourceRef:beat.ref,caption:beat.caption,shot:tshot(s),actors,props,elapsed:seconds,duration:a.duration,progress:p,spokenProgress:spoken,
 tint:id==='stars'?'#33324c':id==='sheaves'?'#c9b790':null,tilt:angle,worldKind:id==='stars'?'dream-sky':id==='sheaves'?'dream-field':'waking-canaan'};
}
