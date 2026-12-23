const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{const t=clamp(n);return t*t*(3-2*t)};
const marks=Object.freeze([0,7.52,15.22,29.04,36.93,52.69,59.28]);
export {marks};
const figure=(asset,x,z,h,options={})=>({asset,name:options.name??asset,x,z,h,y:0,frame:'idle',face:1,...options});
const prison=(...cast)=>({location:'prison',site:'prison',cast});
const egypt=(site,...cast)=>({location:'egypt',site,cast});
const dreamPharaoh=()=>figure('pharaoh',.35,1.39,.74,{face:1});
const slots={
 healthy:[[-1.54,.781],[-1.085,.72],[-.52,.72],[-.01,.72],[-1.35,1.26],[-.84,1.26],[-.33,1.199]],
 gaunt:[[-1.705,1.82],[-.975,1.88],[-.52,1.941],[-.01,1.88],[-1.295,2.481],[-.84,2.42],[-.385,2.359]],
};
const grouped={gaunt:{0:[.36,.21,.63],3:[.68,.24,.78],5:[.51,.22,.85]},healthy:{1:[.39,.36,.86],2:[.52,.37,.70],5:[.35,.33,1]}};
function dip(group,i,progress){
 const cue=grouped[group][i];
 if(!cue)return 'stand';
 const [start,span,amount]=cue,p=clamp((progress-start)/span);
 const phase=Math.round(6*amount*Math.sin(Math.PI*p)**2);
 return phase?`head-${phase}`:'stand';
}
export function score(seconds){
 const t=Math.max(0,Math.min(marks.at(-1),seconds));
 const index=marks.slice(1,-1).filter(v=>t>=v).length;
 const u=clamp((t-marks[index])/(marks[index+1]-marks[index]));
 let shot;
 if(t<2.70){
  shot=egypt('nile',dreamPharaoh());
 }else if(index<=1){
  const cast=[];
  for(const group of ['healthy','gaunt']){
   const thin=group==='gaunt';if(thin&&index===0)continue;
   for(let i=0;i<7;i++){
    const reveal=thin?clamp((u-.02-i*.014)/.35):clamp((t-2.67-i*.12)/1.17);
    const appear=!thin&&index===1?1:ease((reveal-.07)/.58);
    const vanish=!thin&&index===1?1-ease((u-(.57+i*.028))/.14):1;
    const opacity=appear*vanish;if(opacity<=.018)continue;
    const [x,z]=slots[group][i];
    cast.push(figure(group,x,z,.275+(i%3)*.014,{name:`${group}-${i+1}`,opacity,frame:dip(group,i,u),face:thin?-1:1}));
   }
  }
  // Pharaoh visibly dreams at the bank, separate from both planted groups.
  shot=egypt('bank',dreamPharaoh(),...cast);
 }else if(index===2){
  const full=ease((u+.09)/.22)*(1-ease((u-.59)/.16)),thin=ease((u-.49)/.20);
  const cast=[];
  if(full>.018)cast.push(figure('full',-.47,1.36,.86,{frame:'full-hold',opacity:full,shadow:false}));
  if(thin>.018)cast.push(figure('scorched',-.43,1.30,.79,{frame:'scorched-hold',opacity:thin,shadow:false}));
  shot=egypt('grain',...cast);
 }else if(index===3 || (index===4&&u<.20)){
  // Counselors can stay offscreen. No invented identities or ritual.
  shot=egypt('court',figure('pharaoh',-1.16,1.24,1.05),...(index===4?[figure('cupbearer',-.18,1.37,.89,{face:-1})]:[]));
 }else if(index===4){
  shot=prison(figure('prisonYosef',-.08,.46,2.27),figure('memoryCup',-1.28,.90,2.09),figure('baker',1.29,.95,2.09,{face:-1}));
 }else if(u<.51){
  shot=prison(figure('prisonYosef',.25,.7+.47*ease(u/.51),2.27));
 }else{
  shot=egypt('court',figure('pharaoh',-1.16,1.24,1.05),figure('courtYosef',-.21-.18*ease((u-.51)/.49),1.51,.97,{face:-1}));
 }
 return {...shot,index,progress:u};
}
