import {prepareFamily} from './family-stage.js';
import {beatIds,marks,score,titles,view} from './a6-score.js';
import {ten} from './a4-score.js';
export const prepareA6=(world,root,deck)=>prepareFamily(world,root,deck,{n:6,beatIds,marks,score,titles,view,sources:{
 3:{actors:['yosef-viceroy']},4:{actors:[...ten,'binyamin']},5:{props:['silver-bundle','journey-gifts']},6:{props:['water-pitcher','donkey-fodder']}
}});
