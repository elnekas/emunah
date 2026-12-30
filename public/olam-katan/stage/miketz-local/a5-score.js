import {actor,homeCast,line,ten,view as prior} from './a4-score.js';
export const marks=Object.freeze([0,8.59,22.25,34.98,44.66,55.07,66.92,73.23,76.48]);
export const beatIds=Object.freeze(['test','guilt','silver-road','report','refusal','surety','consent','arrival']);
export const nine=Object.freeze(ten.filter(name=>name!=='shimon'));
export const travelers=Object.freeze([...nine,'binyamin']);
export const view=Object.freeze({...prior,
  lodging:{x:-.48,y:.56,z:2.42,span:2.90,height:1.92,pitch:.53},
  homeClose:{x:-.67,y:.66,z:2.38,span:2.94,height:2.0,pitch:.48},
  silver:{x:-.61,y:.37,z:2.70,span:1.72,height:1.47,pitch:.69},
  pledge:{x:-.66,y:.65,z:2.17,span:2.90,height:1.97,pitch:.46},
  detained:{x:-.62,y:.56,z:2.51,span:2.24,height:1.88,pitch:.52},
  gifts:{x:-.55,y:.42,z:2.62,span:2.19,height:1.76,pitch:.54},
});
const royal=actor('yosef-viceroy',-.60,1.36,.94);
const court=(ids,page)=>line(ids,page,-.76,2.20,{step:.41,h:.64});
const homeBrothers=(page)=>line(nine,page,.12,2.65,{step:.40,h:.61});
const hold=actor('shimon',-.64,2.50,.82);
const donkey=actor('loaded-donkey',-1.01,2.64,.83);
const open=actor('open-silver-sack',-.59,2.78,.51);
const father=actor('yaakov',-1.17,2.16,.94,{face:-1});
const ben=actor('binyamin',-.47,1.94,.79);
const payer=(asset,x,z,h,suffix)=>actor(asset,x,z,h,{name:`${asset}-${suffix}`});
const payments=[payer('silver-bundle',-1.17,2.69,.24,'1'),payer('silver-bundle',-.78,2.72,.26,'2'),payer('silver-bundle',-.39,2.66,.23,'3')];
const giftCast=[actor('journey-gifts',-.98,2.75,.41),payer('silver-bundle',-.43,2.72,.22,'1'),payer('silver-bundle',-.02,2.72,.24,'2')];
export function score(seconds){
 const t=Math.max(0,Math.min(marks.at(-1),seconds)),index=marks.slice(1,-1).filter(x=>t>=x).length;
 const progress=(t-marks[index])/(marks[index+1]-marks[index]);
 let location='egypt',site,shot,cast=[],quiet=false,hideSet=false;
 if(index===0){
  if(t<4.1){site='ruler';shot='condition';cast=[royal];}
  else{site='visitors';const page=+(t>=6.27);shot=page?'hearing-second':'hearing-first';cast=court(ten,page);}
 }else if(index===1){
  if(t<12.8){site='visitors';shot='guilt';cast=court(ten,0);}
  else if(t<16.80){site='ruler';shot='understands';cast=[royal];}
  else if(t<19.43){site='ruler';shot='turns-away';cast=[{...royal,face:-1}];}
  else{site='detained';shot='detained';quiet=true;cast=[hold];}
 }else if(index===2){
  location='canaan';hideSet=true;
  if(t<27.58){site='lodging';shot='cargo';cast=[donkey,payer('grain-sack',-.18,2.64,.32,'1')];}
  else{site='silver';shot='one-sack';cast=[open];}
 }else if(index===3){
  location='canaan';
  if(t<41.10){site='lane';const page=+(t>=38.1);shot=page?'return-second':'return-first';cast=homeBrothers(page);}
  else{site='homeClose';shot='silver-at-home';cast=[father,ben,...payments];}
 }else if(index===4){
  location='canaan';site='pledge';shot=t<50.25?'reuven-offers':'yaakov-refuses';cast=t<50.25?[father,actor('reuven',-.17,2.26,.85)]:[father,ben];
 }else if(index===5){
  location='canaan';site='pledge';shot=t<57.72?'grain-gone':'yehudah-pledges';cast=t<57.72?[father]:[father,actor('yehudah',-.16,2.27,.87)];
 }else if(index===6){
  location='canaan';if(t<69.29){site='homeClose';shot='agrees';cast=homeCast;}else{site='gifts';shot='gifts';cast=giftCast;}
 }else{
  site='visitors';const page=+(t>=74.87);shot=page?'egypt-second':'egypt-first';cast=court(travelers,page);
 }
 return {location,site,shot,cast,quiet,hideSet,index,progress,beat:beatIds[index]};
}
export const titles=Object.freeze({
 condition:['Yosef’s test','One brother will stay behind.'],'hearing-first':['The brothers listen','The others can carry grain home.'],'hearing-second':['The brothers listen','They must return with their youngest brother.'],
 guilt:['Among the brothers','They remember what they did to Yosef.'],understands:['Yosef listens','They do not know he understands.'],'turns-away':['Yosef','He turns aside to weep.'],detained:['Egypt','Shimon is detained in Egypt.'],
 cargo:['The journey home','The brothers leave with loaded donkeys.'],'one-sack':['At a lodging place','One brother finds his silver in his sack.'],
 'return-first':['Canaan','The nine brothers tell Yaakov what happened.'],'return-second':['Canaan','They must bring Binyamin next time.'],'silver-at-home':['Yaakov’s home','The other silver is found in the sacks.'],
 'reuven-offers':['Yaakov’s home','Reuven makes an offer.'],'yaakov-refuses':['Yaakov’s home','Yaakov will not let Binyamin go.'],'grain-gone':['Time passes','Their grain runs out.'],'yehudah-pledges':['Yaakov’s home','Yehudah takes responsibility for Binyamin.'],
 agrees:['Yaakov’s home','Yaakov agrees to send Binyamin.'],gifts:['Before they leave','Gifts and double silver go with them.'],'egypt-first':['Egypt','The brothers return to Yosef.'],'egypt-second':['Egypt','Binyamin comes with his brothers.'],
});
