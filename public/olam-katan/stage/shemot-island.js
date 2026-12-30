import {GLTFLoader} from './exodus/vendor.js';
import {prepareScenery} from './scenery-island.js';

// Shemot's six supplied geographical bearings. A5 remains at Horeb (Ex 3:16–4:17),
// not the mislabelled Ex 5:1 hold. The full narrative still uses the original atlas text.
const stageYaw=[-60,0,-120,-300,-300,-240,-60];
export const prepare=(world,_player)=>prepareScenery(world,{
 id:13,stageYaw,
 loadModel:()=>new GLTFLoader().loadAsync(new URL('13-island.glb?v=r42',new URL('./exodus/',import.meta.url)).href).then(g=>g.scene)
});
