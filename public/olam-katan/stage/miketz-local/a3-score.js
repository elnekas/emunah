export const marks=Object.freeze([0,11.41,22.60,34.37,46.67,60.88]);
export const beatIds=Object.freeze(['appointment','insignia','name-family','plenty','menashe-ephraim']);
const actor=(asset,x,z,h,o={})=>({asset,name:asset,x,z,y:0,h,frame:'idle',face:1,...o});
const king=actor('pharaoh',-.84,1.50,1.04);
const yosef=actor('courtYosef',.03,1.57,.96,{face:-1});
const royal=actor('yosef-viceroy',.03,1.57,.96,{face:1});
export const view=Object.freeze({
 court:{x:.12,y:.87,z:1.20,span:2.85,height:1.96,pitch:.36},
 chariot:{x:-.40,y:.66,z:1.30,span:2.85,height:1.95,pitch:.59},
 field:{x:-1.10,y:.55,z:1.49,span:2.67,height:2.43,pitch:.64},
 storage:{x:.03,y:.67,z:1.18,span:2.67,height:2.05,pitch:.43},
 family:{x:-.26,y:.53,z:1.40,span:2.16,height:1.91,pitch:.34},
});
const wheatMarks=[[-1.83,1.02],[-1.38,1.10],[-1.03,1.05],[-1.78,1.54],[-1.32,1.63],[-1.85,2.03],[-1.35,2.08]];
const sackMarks=[[.00,1.13],[.28,1.00],[.52,1.06],[-.06,1.54],[.32,1.50]];
export function score(seconds){
 const t=Math.max(0,Math.min(marks.at(-1),seconds)),index=marks.slice(1,-1).filter(x=>t>=x).length;
 const progress=Math.max(0,Math.min(1,(t-marks[index])/(marks[index+1]-marks[index])));
 let site='court',shot='appointment',card=null,cast=[king,yosef];
 if(index===1){
  if(t<17.12){shot='gifts';card='gifts';}
  else {site='chariot';shot=card='chariot';cast=[actor('chariot',-.73,1.35,.88),actor('yosef-viceroy',.41,1.20,.83)];}
 }
 if(index===2){shot=card=progress<.47?'name':'family-news';cast=[king,royal];}
 if(index===3){
  if(progress<.48){site=shot='field';cast=[actor('yosef-viceroy',-.43,1.24,.83),...wheatMarks.map(([x,z],i)=>actor('harvest-bunch',x,z,.37+i%3*.05,{name:`harvest-${i+1}`,face:i%2?1:-1,shadow:false}))];}
  else{site=shot='storage';cast=[actor('yosef-viceroy',-.74,1.52,.92),...sackMarks.map(([x,z],i)=>actor('grain-sack',x,z,.24+i%3*.04,{name:`sack-${i+1}`}))];}
  card=shot;
 }
 if(index===4){site='family';shot=card=progress<.57?'menashe':'ephraim';cast=[actor('yosef-viceroy',-.26,1.36,.97)];}
 return {location:'egypt',index,site,shot,card,cast,progress,beat:beatIds[index]};
}
