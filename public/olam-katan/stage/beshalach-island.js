import {GLTFLoader} from './exodus/vendor.js';
import {prepareScenery} from './scenery-island.js';

// Native Beshalach geography, not a film or a timed simulation of the sea opening.
// One editorial bearing per aliyah: approach shore, shore, sea, sea, Marah/Elim,
// Wilderness of Sin, Rephidim. A3/A4/A5 have several source locations; this
// establishes an initial orientation without attributing off-clock reenactments.
const stageYaw=[-300,-300,0,0,-120,-180,-240];
export const prepare=(world,_player)=>prepareScenery(world,{
 id:16,stageYaw,
 loadModel:()=>new GLTFLoader().loadAsync(new URL('./exodus/16-island.glb',import.meta.url).href).then(g=>g.scene)
});

