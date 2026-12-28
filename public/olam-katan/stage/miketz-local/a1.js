import {_ as Group, Ka as Loader, F as SRGB} from '../../runtime/part-6WPW2R7B.js';
import {readKit} from '../kit.js';
import {rig} from '../theatre.js';
import {marks,score} from './a1-score.js';

const media=new URL('./a1-media/',import.meta.url);
const views={
 nile:{x:1.38,y:.37,z:2.05,span:3.18,height:2.18,pitch:.78},
 bank:{x:-.69,y:.55,z:1.39,span:2.85,height:2.82,pitch:.76},
 grain:{x:-.47,y:.66,z:1.36,span:1.77,height:1.60,pitch:.34},
 court:{x:-.76,y:.68,z:1.43,span:2.68,height:1.93,pitch:.42},
 prison:{x:0,y:.74,z:-1.02,span:2.77,height:1.93,pitch:.38},
};
function frameView(site,seconds){
 if(site!=='nile'&&site!=='bank')return views[site];
 const v=Math.min(1,Math.max(0,(seconds-2.25)/.88)), k=v*v*(3-2*v);
 return Object.fromEntries(Object.keys(views.nile).map(key=>[key,views.nile[key]*(1-k)+views.bank[key]*k]));
}
const resolveAsset=file=>{
 if(!/^[0-9a-f]{12}-[a-zA-Z0-9_-]+\.(?:webp|png|m4a|glb)$/.test(file))throw Error('Unexpected local A1 asset');
 return new URL(file,media).href;
};
function validate(book){
 const {actors,props,audio,prison}=book;
 if(book.parshaId!==10||book.aliyah!==1||audio.en.duration!==marks.at(-1)||audio.en.beats.length!==marks.length-1||
  audio.en.beats.some((b,i)=>b.visualStart!==marks[i]||b.visualEnd!==marks[i+1]))throw Error('Miketz A1 clock mismatch');
 const entries=Object.values({...actors,...props});
 for(const o of [...entries,prison,audio.en]){
  if(!/^[0-9a-f]{64}$/.test(o.sha256)||!o.url.startsWith(o.sha256.slice(0,12)+'-'))throw Error('Miketz A1 asset identity mismatch');
  o.url=resolveAsset(o.url);
 }
 for(const {width,height,frames} of entries)if(!frames.length||frames.some(f=>!(f.w>0&&f.h>0&&f.x>=0&&f.y>=0&&f.x+f.w<=width&&f.y+f.h<=height&&f.pivot.x>=0&&f.pivot.x<=f.w&&f.pivot.y>=0&&f.pivot.y<=f.h&&f.visibleBounds.h>0)))throw Error('Invalid local A1 pose');
 return book;
}
export async function prepareA1(world,root,deck){
 const res=await fetch(new URL('manifest.json',media));if(!res.ok)throw Error('Miketz A1 manifest unavailable');
 const book=validate(await res.json());
 const loader=new Loader(),loaded=new Map();
 function texture(url){if(!loaded.has(url))loaded.set(url,loader.loadAsync(url).then(t=>{t.colorSpace=SRGB;return t}));return loaded.get(url)}
 const prisonScene=new Group();prisonScene.name='MiketzA1Prison';prisonScene.visible=false;
 // These meshes also supply neighbor/ring clones. Replace materials on the active
 // root only and never mutate the originals. Restore before returning to study.
 const dreamInk=deck.turn.children.filter(mesh=>mesh.isMesh).map(mesh=>{
  const original=mesh.material,dream=original.clone();dream.color.setRGB(.73,.79,.98);
  return {mesh,original,dream};
 });
 let dreaming=false;
 function grade(enabled){
  if(dreaming===enabled)return;dreaming=enabled;
  for(const {mesh,original,dream} of dreamInk)mesh.material=enabled?dream:original;
 }
 const relief=rig(root,null,{deck,texture,depth:1,pitch:0,feet:.012,effects:false,requireGround:true});relief.cast.visible=false;
 const prisonKit=await readKit('story',book.prison.url);
 const prison=rig(prisonScene,prisonKit,{texture,skipCourt:true,effects:false});
 const lock=()=>{world.charactersGroup.visible=false};let previouslyVisible=true;
 const [voice]=await Promise.all([fetch(book.audio.en.url),prison.load(book),relief.load(book)]);
 if(!voice.ok)throw Error('Miketz A1 original narration unavailable');
 const src=URL.createObjectURL(new Blob([await voice.arrayBuffer()],{type:'audio/mp4'}));
 root.add(prisonScene);
 function paint(seconds,now,instant){
  const scene=score(seconds), isPrison=scene.site==='prison';
  root.userData.performance={seconds,site:scene.site,beat:book.audio.en.beats[scene.index].id};
  deck.turn.visible=!isPrison;prisonScene.visible=isPrison;
  grade(scene.index<=2);
  lock();
  if(isPrison){relief.cast.visible=false;prison.paint(book,scene,now,true);prison.deck.illuminate(1);}
  else {prison.cast.visible=false;relief.paint(book,scene,now,true);}
  const camera=world.camera,aspect=world.container.clientWidth/world.container.clientHeight;
  const {x,y,z,span,height,pitch}=frameView(scene.site,seconds);camera.view=null;
  camera.zoom=(camera.top-camera.bottom)/Math.max(height,span/aspect);
  camera.position.set(x,y+28*Math.sin(pitch),z+28*Math.cos(pitch));
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();
 }
 return {id:10,root,label:'▶ Play Aliyah 1',src,duration:book.audio.en.duration,paint,
  onStart(){previouslyVisible=world.charactersGroup.visible;lock();},
  onStop(){
   grade(false);deck.turn.visible=true;relief.cast.visible=false;prisonScene.visible=false;prison.cast.visible=false;
   world.charactersGroup.visible=previouslyVisible;delete root.userData.performance;
  },
 };
}
