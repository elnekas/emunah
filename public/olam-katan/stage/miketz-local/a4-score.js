export const marks=Object.freeze([0,13.92,24.45,38.71,47.52,57.73,64.48]);
export const beatIds=Object.freeze(['famine-begins','ten-brothers-depart','bow-and-recognition','brothers-explain','first-test','day-three']);
export const ten=Object.freeze(['reuven','shimon','levi','yehudah','dan','naftali','gad','asher','yissachar','zevulun']);
export const actor=(asset,x,z,h=.72,other={})=>({asset,name:asset,x,z,y:0,h,frame:'idle',face:1,...other});
export const view=Object.freeze({
 dry:{x:-1.15,y:.47,z:1.50,span:2.95,height:2.05,pitch:.64},
 address:{x:-.20,y:.68,z:1.19,span:2.85,height:1.95,pitch:.45},
 sale:{x:.05,y:.66,z:1.20,span:2.78,height:1.94,pitch:.47},
 home:{x:-.80,y:.68,z:1.72,span:2.95,height:2.0,pitch:.44},
 lane:{x:-.04,y:.60,z:2.52,span:3.15,height:2.03,pitch:.45},
 visitors:{x:-.73,y:.65,z:2.13,span:3.03,height:2.02,pitch:.49},
 ruler:{x:-.55,y:.55,z:1.42,span:2.23,height:1.85,pitch:.42},
 hold:{x:-.94,y:.62,z:2.51,span:3.12,height:2.09,pitch:.53},
 day:{x:-.37,y:.57,z:2.45,span:2.37,height:1.98,pitch:.53},
});
const king=actor('pharaoh',-.84,1.50,1.00);
const royal=actor('yosef-viceroy',-.60,1.36,.94);
export const homeCast=Object.freeze([actor('yaakov',-1.13,2.01,.94),actor('binyamin',-.40,1.99,.84,{face:-1})]);
export const line=(ids,n,x,z,{step=.44,h=.65,travel=0}={})=>ids.slice(n*5,n*5+5).map((asset,i,group)=>actor(asset,x+(i-(group.length-1)/2)*step+travel,z+(i%2)*.09,h,{face:travel>0?-1:1,lean:travel>0?.022*Math.sin(travel*32+i):0}));
const sacks=[-.35,.0,.36].map((x,i)=>actor('grain-sack',x,1.38-i*.14,.26,{name:`grain-sack-${i+1}`}));
const dry=[[-1.78,1.15],[-1.32,1.19],[-1.65,1.74],[-1.12,1.81],[-1.46,2.13]].map(([x,z],i)=>actor('dry-stalks',x,z,.30+(i%2)*.04,{name:`dry-stalk-${i+1}`,face:i%2?1:-1,shadow:false}));
const pair=[actor('grain-visitor-teal',.17,1.13,.70),actor('grain-visitor-clay',.61,.85,.72)];
const queued=[actor('grain-visitor-teal',.45,1.27,.65),actor('grain-visitor-clay',.67,.85,.69)];
const departed=(page,p)=>line(ten,page,-.11,2.51,{travel:.01+.21*p});
const court=(page)=>line(ten,page,-.72,2.20,{step:.41});
const hold=(page)=>line(ten,page,-.94,2.55,{step:.41});
export function score(seconds){
 const t=Math.max(0,Math.min(marks.at(-1),seconds)),index=marks.slice(1,-1).filter(x=>t>=x).length;
 const progress=(t-marks[index])/(marks[index+1]-marks[index]);
 let location='egypt',site,shot,cast=[],quiet=false;
 if(index===0){
  if(t<4.25){site=shot='dry';cast=dry;}
  else if(t<9.16){site=shot='address';cast=[king,...pair];}
  else {site=shot='sale';cast=[royal,...sacks,...queued];}
 }else if(index===1){
  location='canaan';
  if(t<16){site='home';shot='commission';cast=homeCast;}
  else if(t<20.20){site='lane';const page=+(t>=18.1);shot=page?'departure-second':'departure-first';cast=departed(page,progress);}
  else {site=shot='home';cast=homeCast;}
 }else if(index===2){
  if(t<28.40){site='visitors';const page=+(t>=26.40);shot=page?'arrival-second':'arrival-first';cast=court(page);}
  else {site='ruler';shot=t<34.40?'recognition':'accusation';cast=[royal];}
 }else if(index===3){
  site='visitors';const page=+(t>=42.35);shot=page?'answer-second':'answer-first';cast=court(page);
 }else if(index===4){
  if(t<53.35){site='ruler';shot='terms';cast=[royal];}
  else {site='hold';quiet=true;const page=+(t>=55.55);shot=page?'custody-second':'custody-first';cast=hold(page);}
 }else {site='day';shot='day-three';quiet=true;cast=[actor('yosef-viceroy',-.35,2.53,.90)];}
 return {location,site,shot,cast,quiet,index,progress,beat:beatIds[index]};
}
export const titles=Object.freeze({
 dry:['Egypt','The seven years of plenty end'],address:['The famine','Pharaoh sends the people to Yosef'],sale:['The grain stores','Yosef opens the stores and sells grain'],
 commission:['Canaan','Yaakov sends ten sons to buy grain'],'departure-first':['Canaan','Ten brothers set out'],'departure-second':['On the way','The brothers travel to Egypt'],home:['Canaan','Binyamin stays with Yaakov'],
 'arrival-first':['Egypt','The brothers come before Yosef'],'arrival-second':['Egypt','The rest of the brothers enter'],recognition:['As they bow','Yosef recognizes them. They do not recognize him.'],accusation:['Before Yosef','He remembers his dreams and accuses them of spying'],
 'answer-first':['Their answer','Twelve brothers, sons of one man'],'answer-second':['Their answer','The youngest is at home. One is gone.'],terms:['Yosef’s first test','One must bring their youngest brother'],
 'custody-first':['In custody','All ten are held together'],'custody-second':['In custody','Three days pass'],'day-three':['The third day','Yosef says he fears Hashem'],
});
