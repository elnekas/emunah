import {addR042Handbrake} from './recording-r042-handbrake.mjs';
import {refineR042NourishBoth} from './recording-r042-nourish-both.mjs';
import {refineR042AnticipateNeeds} from './recording-r042-anticipate-needs.mjs';
import {addRepeatedHunger} from './recording-r042-repeated-hunger.mjs';
export function refineR042LateApplications(key,rows){
  return addRepeatedHunger(key,refineR042AnticipateNeeds(key,refineR042NourishBoth(key,addR042Handbrake(key,rows))));
}
