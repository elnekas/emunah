import {prepareFamily} from './family-stage.js';
import {beatIds,marks,score,titles,view} from './a7-score.js';
import {ten} from './a4-score.js';
export const prepareA7=(world,root,deck)=>prepareFamily(world,root,deck,{n:7,beatIds,marks,score,titles,view,sources:{
 3:{actors:['yosef-viceroy'],props:['grain-sack']},4:{actors:[...ten,'binyamin','grain-visitor-teal','grain-visitor-clay']},5:{props:['silver-bundle','loaded-donkey']},7:{props:['wash-basin','household-meal','household-bread','cup-sack']}
}});
