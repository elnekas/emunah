import {actor,line,view as prior} from './a4-score.js';
import {travelers} from './a5-score.js';
export const marks=Object.freeze([0,8.56,18.47,29.26,38.18,45.34,57.12]);
export const beatIds=Object.freeze(['meal-order','fear','disclosure','reassurance','gifts','father-and-binyamin']);
export const joined=Object.freeze([...travelers.slice(0,1),'shimon',...travelers.slice(1)]);
export const view=Object.freeze({...prior,
  greeting:{x:-.49,y:.64,z:1.64,span:2.91,height:1.97,pitch:.47},
  household:{x:-.71,y:.64,z:2.05,span:2.93,height:1.99,pitch:.49},
  service:{x:-.73,y:.41,z:2.48,span:1.98,height:1.78,pitch:.58},
});
const royal=actor('yosef-viceroy',-.94,1.53,.95,{face:-1});
const ben=actor('binyamin',-.12,1.80,.79);
const atThreshold=(ids,page)=>line(ids,page,-.78,2.18,{step:.42,h:.64});
const ph=(asset,x,z,h,other)=>actor(asset,x,z,h,other);
const payments=[ph('silver-bundle',-.96,2.54,.28),ph('silver-bundle',-.50,2.55,.28,{name:'silver-bundle-other'})];
const chores=[ph('water-pitcher',-1.02,2.43,.52),ph('donkey-fodder',-.34,2.57,.32)];
const present=ph('journey-gifts',-.41,2.04,.38);
const release=[ph('shimon',-.71,1.99,.83),ph('reuven',-.11,2.29,.77)];
export function score(seconds){
 const t=Math.min(marks.at(-1),Math.max(0,seconds)),index=marks.slice(1,-1).filter(x=>t>=x).length;
 let site='household',shot,cast=[];
 if(index===0){
  if(t<3.8){site='greeting';shot='sees-binyamin';cast=[royal,ben];}
  else{site='visitors';const p=+(t>=6.10);shot=p?'invite-second':'invite-first';cast=atThreshold(travelers,p);}
 }else if(index===1){
  site='visitors';const p=+(t>=13.55);shot=p?'fear-second':'fear-first';cast=atThreshold(travelers,p);
 }else if(index===2){
  if(t<24.0){shot='explains';cast=[ph('yehudah',-.82,2.01,.84)];}
  else{site='service';shot='repayment';cast=payments;}
 }else if(index===3){
  if(t<32.20){site='service';shot='reassures';cast=payments;}
  else if(t<35.65){shot='released';cast=release;}
  else{site='service';shot='hospitality';cast=chores;}
 }else if(index===4){
  if(t<40.32){site='service';shot='ready-gifts';cast=[ph('journey-gifts',-.71,2.44,.48)];}
  else{site='greeting';shot='brings-gifts';cast=[royal,ph('yehudah',.20,1.89,.77),present];}
 }else if(t<48.72){site='greeting';shot='asks-father';cast=[royal,ph('yehudah',-.10,1.79,.82)];}
 else if(t<52.25){site='ruler';shot='bows';cast=[ph('yosef-viceroy',-.60,1.36,.94)];}
 else{site='greeting';shot='grace';cast=[royal,ben];}
 return {location:'egypt',site,shot,cast,index,beat:beatIds[index]};
}
export const titles=Object.freeze({
 'sees-binyamin':['At Yosef’s house','Yosef sees Binyamin with his brothers.'],'invite-first':['At the entrance','Bring the men inside.'],'invite-second':['The invitation','They will eat with Yosef at noon.'],
 'fear-first':['The brothers worry','Why are they being brought inside?'],'fear-second':['Their fear','Could this be about the silver in the sacks?'],
 explains:['At the entrance','They tell the steward about the silver.'],repayment:['What they brought','The first payment and silver to buy more food.'],
 reassures:['The steward answers','Your payment reached me.'],'released':['The brothers reunite','Shimon comes out to them.'],hospitality:['At the house','Water for their feet and fodder for the donkeys.'],
 'ready-gifts':['The brothers prepare','They get the gifts ready.'],'brings-gifts':['Yosef returns','They bring their gifts and bow.'],'asks-father':['Yosef asks','How is your elderly father?'],bows:['The brothers answer','He is well, they say, and bow again.'],grace:['Yosef sees Binyamin','May Hashem grant you grace, my son.'],
});
