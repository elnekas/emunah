import {actor,line,view as prior} from './a4-score.js';
export const marks=Object.freeze([0,11.48,22.48,36.26,51.22,63.13,77.6]);
export const beatIds=Object.freeze(['compose-before-meal','brothers-in-order','cup-at-sack-mouth','challenge-on-road','search-and-return','only-he-will-stay']);
// Positional order here is birth order, not order on the earlier arrival shot.
export const byAge=Object.freeze(['reuven','shimon','levi','yehudah','dan','naftali','gad','asher','yissachar','zevulun','binyamin']);
export const view=Object.freeze({...prior,
 chamber:{x:-.68,y:.60,z:2.52,span:2.30,height:1.86,pitch:.52},
 board:{x:-.67,y:.61,z:2.06,span:2.96,height:1.99,pitch:.52},
 insert:{x:-.62,y:.48,z:2.40,span:1.90,height:1.68,pitch:.62},
 road:{x:-.65,y:.60,z:2.43,span:2.95,height:1.99,pitch:.54},
 hearing:{x:-.50,y:.61,z:1.77,span:2.82,height:1.95,pitch:.49}
});
const royal=actor('yosef-viceroy',-.84,1.52,.93,{face:-1});
const place=(asset,x,z,h,o)=>actor(asset,x,z,h,o);
const row=(i)=>line(byAge,i,-.73,2.17,{step:.42,h:.63});
const meal=place('household-meal',-.73,2.44,.46);
const bread=(x,i,z=2.44)=>place('household-bread',x,z,.10,{name:`household-bread-${i}`,shadow:false});
const bag=(frame,x=-.62,extra={})=>place('cup-sack',x,2.54,.62,{frame,...extra});
const cargo=[place('loaded-donkey',-1.15,2.43,.81),place('grain-sack',-.18,2.38,.34)];
export function score(seconds){
 const t=Math.min(marks.at(-1),Math.max(0,seconds)),index=marks.slice(1,-1).filter(x=>t>=x).length;
 let site,shot,cast=[],quiet=false;
 if(index===0){
  if(t<3.70){site='chamber';shot='withdraws';quiet=true;cast=[place('yosef-viceroy',-.64,2.42,.93,{face:-1})];}
  else if(t<6.40){site='insert';shot='washes';quiet=true;cast=[place('wash-basin',-.63,2.53,.42)];}
  else if(t<8.30){site='board';shot='yosef-separate';cast=[place('yosef-viceroy',-.72,1.91,.88),meal];}
  else if(t<9.72){site='board';shot='egyptians-separate';cast=[place('grain-visitor-teal',-1.19,2.09,.72),place('grain-visitor-clay',-.16,2.10,.72),meal];}
  else{site='board';shot='brothers-separate';cast=[...row(0),meal];}
 }else if(index===1){
  if(t<14.30){site='board';shot='order-first';cast=row(0);}
  else if(t<17.20){site='board';shot='order-second';cast=row(1);}
  else if(t<19.38){site='board';shot='binyamin-seated';cast=[place('binyamin',-.71,2.02,.78),meal];}
  else{site='insert';shot='five-portions';cast=[bread(-1.25,0),...[-.67,-.43,-.19].map((x,i)=>bread(x,i+1,2.31)),bread(-.55,4,2.61),bread(-.31,5,2.61)];}
 }else if(index===2){
  if(t<27.52){site='insert';shot='food-and-silver';cast=[place('grain-sack',-.90,2.47,.46),place('silver-bundle',-.37,2.52,.27)];}
  else if(t<29.37){site='insert';shot='cup-insert';cast=[bag('insert')];}
  else if(t<32.24){site='insert';shot='cup-hidden';cast=[bag('concealed')];}
  else{site='road';shot='dawn';cast=cargo;}
 }else if(index===3){
  if(t<41.8){site='road';shot='caught';cast=cargo;}
  else if(t<46.74){site='visitors';shot='they-answer';cast=row(0);}
  else{site='visitors';shot='steward-terms';cast=[place('yehudah',-1.13,2.18,.75),place('binyamin',-.32,2.25,.76)];}
 }else if(index===4){
  if(t<55.30){site='insert';shot='search';cast=[bag('concealed',-1.10,{name:'cup-sack-one',h:.34}),bag('concealed',-.65,{name:'cup-sack-two',h:.34}),bag('concealed',-.19,{name:'cup-sack-three',h:.34})];}
  else if(t<58.65){site='insert';shot='cup-found';cast=[bag('reveal')];}
  else if(t<60.90){site='road';shot='return-all';cast=row(1);}
  else{site='road';shot='return-youngest';cast=[place('binyamin',-.43,2.18,.76),place('yehudah',-.91,2.02,.72,{face:-1}),place('shimon',.04,2.18,.71),place('loaded-donkey',-1.43,2.49,.52)];}
 }else{
  if(t<66.5){site='ruler';shot='fall-before';cast=[place('yosef-viceroy',-.59,1.39,.93)];}
  else if(t<71.9){site='hearing';shot='yehudah-offers';cast=[royal,place('yehudah',-.01,1.94,.83)];}
  else{site='hearing';shot='only-he-stays';cast=[royal,place('binyamin',-.04,1.92,.79)];}
 }
 return {location:'egypt',site,shot,cast,quiet,index,beat:beatIds[index]};
}
export const titles=Object.freeze({
 withdraws:['In private','Yosef leaves to weep where no one can see.'],washes:['Before returning','He washes his face.'],'yosef-separate':['At the meal','Yosef eats separately.'],'egyptians-separate':['At the meal','The Egyptians have their own place.'],'brothers-separate':['At the meal','The brothers eat separately as well.'],
 'order-first':['The brothers look around','They are placed in order of age.'],'order-second':['At the meal','From the oldest down to the youngest.'],'binyamin-seated':['The youngest','Binyamin has the last place.'],'five-portions':['Binyamin’s share','He receives five times as much.'],
 'food-and-silver':['Before they leave','The sacks are filled with grain and their silver.'],'cup-insert':['The steward follows orders','He puts Yosef’s cup in Binyamin’s sack.'],'cup-hidden':['In the youngest’s sack','The cup is hidden from the brothers.'],dawn:['At dawn','The brothers set out with their donkeys.'],
 caught:['Outside the city','The steward catches up with them.'],'they-answer':['On the road','The brothers deny taking the cup.'],'steward-terms':['The brothers listen','Only the man with the cup will stay as a slave.'],
 search:['The steward searches','He starts with the oldest and ends with the youngest.'],'cup-found':['Binyamin’s sack','The cup is found.'],'return-all':['They turn back','They are stricken and return together.'],'return-youngest':['Back to the city','They do not leave Binyamin behind.'],
 'fall-before':['Before Yosef','The brothers fall before him.'],'yehudah-offers':['Yehudah speaks','He offers all of them as slaves.'],'only-he-stays':['Yosef refuses','Only the one with the cup will stay.'],
});
