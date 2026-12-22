// Native Olam Katan stage-only progressive enhancement. Same Three revision.
import {_ as Group,wa as PlaneGeometry,T as MeshBasicMaterial,W as Mesh,Ka as TextureLoader,o as DoubleSide,F as SRGBColorSpace,z as LinearFilter,x as MagFilter} from './part-6WPW2R7B.js';
import * as Director from './native-vayeshev-director.js';
import {createNativeCardBinder} from './native-sprite-binder.js';
const THREE={Group,PlaneGeometry,MeshBasicMaterial,Mesh,TextureLoader,DoubleSide,SRGBColorSpace,LinearFilter,MagFilter};
const assetBase=new URL('../assets/animation/vayeshev/',import.meta.url);
const controllers=new WeakMap(),failed=new WeakSet();
const disabled=new URL(globalThis.location.href).searchParams.get('sprites')==='0';
function allowed(world){return !disabled&&world?.viewMode==='stage'&&world.currentParsha?.id===9&&world.currentAliyahIndex===0;}
function getController(world){
 let c=controllers.get(world);
 if(c)return c;
 const binder=createNativeCardBinder(THREE,{assetBase});
 const director=Director.createVayeshevDirector(THREE,{assetBase});
 c={director,binder,controls:null,live:false,failed:false};
 controllers.set(world,c);return c;
}
export function stepNativeSprites(world,elapsedSeconds){
 let c=controllers.get(world);
 if(!allowed(world)){
  if(c?.live){c.live=false;try{c.binder.reset()}catch{}try{c.director.stop()}catch{}try{c.controls?.dispose?.()}catch{}c.controls=null;}
  return;
 }
 if(c?.failed||failed.has(world))return;
 try{
  c=getController(world);
  if(!c.live){c.live=true;
   c.controls=Director.mountVayeshevControls(c.director,{container:document.getElementById('stage-dock'),getLocale:()=>document.documentElement.lang});
  }
  c.controls?.sync(world);
  const cue=c.director.tick(world);
  if(cue?.active&&cue.actorAction)c.binder.step(world.characterEntryMap.get('yosef'),cue,elapsedSeconds);
  else c.binder.reset();
 }catch(error){
  // Optional media failures must not break native world RAF.
  if(c){try{c.binder.reset();c.director.stop();c.controls?.dispose?.()}catch{}c.controls=null;c.live=false;c.failed=true;}
  failed.add(world);
  console.warn('[Olam Katan] optional Vayeshev animation unavailable; native stage retained',error);
 }
}
