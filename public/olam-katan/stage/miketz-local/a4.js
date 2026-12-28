import {prepareFamily} from './family-stage.js';
import {beatIds,marks,score,ten,titles,view} from './a4-score.js';
export const prepareA4=(world,root,deck)=>prepareFamily(world,root,deck,{n:4,beatIds,marks,score,titles,view,sources:{
 1:{actors:['pharaoh']},3:{actors:['yosef-viceroy'],props:['grain-sack']},
 4:{actors:[...ten,'yaakov','binyamin','grain-visitor-teal','grain-visitor-clay'],props:['dry-stalks']}
}});
