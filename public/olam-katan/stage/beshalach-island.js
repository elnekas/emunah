import {GLTFLoader} from './exodus/vendor.js';
import {prepareScenery} from './scenery-island.js';
import {prepareHeldViews} from './beshalach-held.js';
const stageYaw=[-300,-300,0,0,-120,-180,-240];
export async function prepare(world,_player){
 const scenery=await prepareScenery(world,{id:16,stageYaw,
  loadModel:()=>new GLTFLoader().loadAsync(new URL('./exodus/16-island.glb',import.meta.url).href).then(g=>g.scene)
 });
 const views=prepareHeldViews(world,()=>new GLTFLoader().loadAsync(new URL('./exodus/16-views.glb',import.meta.url).href).then(g=>g.scene));
 return {frame(){scenery.frame();views.frame()},detach(){views.detach();scenery.detach()}};
}

