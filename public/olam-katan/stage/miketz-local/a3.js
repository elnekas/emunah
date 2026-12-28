import {Ka as Loader,F as SRGB} from '../../runtime/part-6WPW2R7B.js';
import {rig} from '../theatre.js';
import {marks,beatIds,score,view} from './a3-score.js';
const own=new URL('./a3-media/',import.meta.url), earlier=new URL('./a1-media/',import.meta.url);
const json=async base=>{const res=await fetch(new URL('manifest.json',base));if(!res.ok)throw Error('Missing Miketz manifest');return res.json()};
const checked=(item,base)=>{
 if(!/^[0-9a-f]{64}$/.test(item?.sha256)||!item.url.startsWith(item.sha256.slice(0,12)+'-')||!/^[0-9a-f]{12}-[a-zA-Z0-9_-]+\.(?:webp|png|mp3)$/.test(item.url))throw Error('Invalid Miketz A3 asset');
 if(item.frames&&(!item.frames.length||item.frames.some(f=>!(f.x>=0&&f.y>=0&&f.w>0&&f.h>0&&f.x+f.w<=item.width&&f.y+f.h<=item.height&&f.pivot.x>=0&&f.pivot.x<=f.w&&f.pivot.y>=0&&f.pivot.y<=f.h&&f.visibleBounds.h>0))))throw Error('Invalid Miketz pose');
 return {...item,url:new URL(item.url,base).href};
};
const text={
 gifts:['The appointment','Signet ring • Fine linen • Gold chain'],
 chariot:['The appointment','Pharaoh’s second chariot'],
 name:['Pharaoh names Yosef','Tzafnat Paneach'],
 'family-news':['Yosef is thirty','Asenat becomes his wife'],
 field:['Years of plenty','The land yields great harvests'],
 storage:['Years of plenty','Yosef stores grain in the cities'],
 menashe:['Before the famine · first son','Menashe'],
 ephraim:['Before the famine · younger son','Ephraim'],
};
function card(parent,images){
 const node=(tag,style)=>{const e=document.createElement(tag);e.style.cssText=style;return e};
 const shell=node('section','position:absolute;pointer-events:none;z-index:8;box-sizing:border-box;left:50%;bottom:max(78px,calc(env(safe-area-inset-bottom) + 64px));transform:translateX(-50%);text-align:center;width:min(calc(100% - 28px),440px);padding:11px 14px 13px;border:1px solid #ddb872;border-radius:14px;background:#263e49f5;color:#fff3d8;box-shadow:0 6px 22px #14232d64');
 shell.dataset.miketzA3Card='';shell.hidden=true;
 const kicker=node('p','margin:0;color:#f3d793;font:700 11px/1.15 system-ui,sans-serif;letter-spacing:.054em;text-transform:uppercase');
 const title=node('p','margin:4px 0 0;font:650 clamp(13px,3.6vw,20px)/1.18 system-ui,sans-serif');
 const icon=node('img','pointer-events:none;max-height:75px;max-width:92%;height:auto;width:auto;object-fit:contain;margin:4px auto 0;display:block');icon.alt='';icon.setAttribute('aria-hidden','true');
 shell.append(kicker,icon,title);parent.append(shell);
 return key=>{
  shell.hidden=!key;shell.dataset.miketzA3Card=key||'';if(!key)return;
  [kicker.textContent,title.textContent]=text[key];
  const graphic=key==='gifts'?['appointment-gifts','idle']:key==='menashe'||key==='ephraim'?['swaddles',key]:null;
  icon.style.display=graphic?'block':'none';if(!graphic)return;
  const item=images.get(graphic[0]),f=item.frames.find(o=>o.name===graphic[1]), b=f.visibleBounds;
  const off=document.createElement('canvas');off.width=b.w;off.height=b.h;
  off.getContext('2d').drawImage(item.image,f.x+b.x,f.y+b.y,b.w,b.h,0,0,b.w,b.h);
  icon.src=off.toDataURL('image/png');
 };
}
export async function prepareA3(world,root,deck){
 const [prior,book]=await Promise.all([json(earlier),json(own)]),audio=book.audio.en;
 if(prior.parshaId!==10||prior.aliyah!==1||book.parshaId!==10||book.aliyah!==3||audio.duration!==marks.at(-1)||audio.beats.length!==beatIds.length||audio.beats.some((b,i)=>b.id!==beatIds[i]||b.visualStart!==marks[i]||b.visualEnd!==marks[i+1]))throw Error('Miketz A3 score clock mismatch');
 const from=(entries,names,base)=>Object.fromEntries(names.map(name=>[name,checked(entries[name],base)]));
 const stage={actors:{...from(prior.actors,['pharaoh','courtYosef'],earlier),...from(book.actors,['yosef-viceroy'],own)},props:from(book.props,['chariot','harvest-bunch','grain-sack'],own)};
 const images=new Map();
 const cardAssets=Promise.all(Object.entries(from(book.props,['appointment-gifts','swaddles'],own)).map(async ([name,item])=>{
  const image=new Image();image.src=item.url;await image.decode();images.set(name,{...item,image});
 }));
 const req=fetch(checked(audio,own).url), loader=new Loader();
 const texture=async url=>{const t=await loader.loadAsync(url);t.colorSpace=SRGB;return t};
 const relief=rig(root,null,{deck,texture,depth:1,pitch:0,feet:.012,effects:false,requireGround:true});relief.cast.visible=false;
 const [voice]=await Promise.all([req,relief.load(stage),cardAssets]);if(!voice.ok)throw Error('Missing original Miketz A3 narration');
 const src=URL.createObjectURL(new Blob([await voice.arrayBuffer()],{type:'audio/mpeg'}));
 const showCard=card(world.container,images);let last,previouslyVisible;
 function paint(seconds,now){
  const scene=score(seconds),{x,y,z,span,height,pitch}=view[scene.site];
  root.userData.performance={aliyah:3,seconds,site:scene.site,shot:scene.shot,beat:scene.beat};
  if(last!==scene.card){showCard(scene.card);last=scene.card;}
  relief.paint(stage,scene,now,true);
  const camera=world.camera,aspect=world.container.clientWidth/world.container.clientHeight;camera.view=null;
  camera.zoom=(camera.top-camera.bottom)/Math.max(height,span/aspect);
  camera.position.set(x,y+28*Math.sin(pitch),z+28*Math.cos(pitch));camera.lookAt(x,y,z);camera.updateProjectionMatrix();
 }
 return {id:10,root,eligible:()=>world.currentAliyahIndex===2,label:'▶ Play Aliyah 3',src,duration:audio.duration,paint,
  onStart(){previouslyVisible=world.charactersGroup.visible;world.charactersGroup.visible=false;},
  onStop(){relief.cast.visible=false;showCard(null);last=null;world.charactersGroup.visible=previouslyVisible;delete root.userData.performance;}
 };
}
