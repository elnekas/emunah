import {prepareFamily} from './family-stage.js';
import {beatIds,marks,score,titles,view} from './a5-score.js';
import {ten} from './a4-score.js';
export const prepareA5=(world,root,deck)=>prepareFamily(world,root,deck,{n:5,beatIds,marks,score,titles,view,sources:{
 3:{actors:['yosef-viceroy'],props:['grain-sack']},4:{actors:[...ten,'yaakov','binyamin']},
 5:{props:['loaded-donkey','open-silver-sack','silver-bundle','journey-gifts']}
}});
