export const marks=Object.freeze([0,10.28,23.91,38.95,50.90,62.12,69.92]);
export const beatIds=Object.freeze(['biladai','retells','one-dream','double-confirmation','reserve-proposal','recognition']);
const clamp=n=>Math.min(1,Math.max(0,n));
const f=(asset,x,z,h,extra={})=>({asset,name:asset,x,z,h,y:0,frame:'idle',face:1,...extra});
const pharaoh=f('pharaoh',-.84,1.50,1.04);
const yosef=f('courtYosef',.03,1.57,.96,{face:-1});
const cowSlots=[[-1.54,.80],[-1.06,.74],[-.56,.74],[-.03,.76],[-1.38,1.26],[-.86,1.30],[-.31,1.23]];
function cattle(kind,progress){
 return cowSlots.map(([x,z],i)=>{
  const dip=i===1||i===4||i===6?Math.max(0,Math.sin(Math.PI*clamp((progress-.1-i*.035)/.77))):0;
  const pose=Math.round(4*dip*dip);
  return f(kind,x,z,.297+(i%3)*.012,{name:`${kind}-${i+1}`,frame:pose?`head-${pose}`:'stand',face:kind==='healthy'?1:-1});
 });
}
export const servants=Object.freeze([[.47,.48],[.82,.53]].map(Object.freeze));
export const views=Object.freeze({
 court:{x:.12,y:.96,z:1.29,span:2.73,height:1.94,pitch:.38},
 discuss:{x:-.22,y:.73,z:1.48,span:2.13,height:1.84,pitch:.36},
 recognize:{x:.12,y:.87,z:1.20,span:2.85,height:1.96,pitch:.36},
 cattle:{x:-.74,y:.59,z:1.08,span:2.34,height:2.14,pitch:.69},
 grain:{x:-.47,y:.66,z:1.36,span:1.77,height:1.60,pitch:.34},
});
export function score(seconds) {
 const t=Math.max(0,Math.min(marks.at(-1),seconds));
 const index=marks.slice(1,-1).filter(v=>t>=v).length;
 const progress=clamp((t-marks[index])/(marks[index+1]-marks[index]));
 let site='court',shot='court',insight=null,cast=[pharaoh,yosef];
 if(index===1){
  // Use the earlier A2 review's court / cattle / grain splits. Keep the two
  // cattle looks distinct and separate from the previous aliyah's first dream.
  if(t>=13.00&&t<19.82){
   site='cattle';shot=t<15.74?'healthy':'gaunt';cast=cattle(shot,clamp((t-(shot==='healthy'?13:15.74))/(shot==='healthy'?2.74:4.08)));
  }else if(t>=19.82){
   site='grain';shot=t<21.82?'full':'scorched';
   cast=[f(shot,shot==='full'?-.47:-.43,shot==='full'?1.36:1.30,shot==='full'?.86:.79,{frame:`${shot}-hold`,shadow:false})];
  }
 }
 if(index===2||index===3){site='discuss';insight='years'}
 if(index===4){site='discuss';insight='reserve'}
 if(index===5)site='recognize';
 return {index,beat:beatIds[index],location:'egypt',site,shot,cast,progress,insight,memory:index===1&&site!=='court',servants:index===5};
}
