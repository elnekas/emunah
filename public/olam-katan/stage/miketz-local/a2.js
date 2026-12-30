import {_ as Group, Ka as Loader, F as SRGB, X as Box, ra as Cylinder, ua as Gem, W as Mesh,T as Basic} from '../../runtime/part-6WPW2R7B.js';
import {rig} from '../theatre.js';
import {marks,beatIds,score,servants,views} from './a2-score.js';
const prior=new URL('./a1-media/',import.meta.url), own=new URL('./a2-media/',import.meta.url);
const manifest=async base=>{
 const res=await fetch(new URL('manifest.json',base));if(!res.ok)throw Error('Miketz media manifest unavailable');return res.json();
};
function source(item,base,extensions){
 if(!/^[0-9a-f]{64}$/.test(item?.sha256)||!item.url.startsWith(item.sha256.slice(0,12)+'-')||
    !new RegExp(`^[0-9a-f]{12}-[a-zA-Z0-9_-]+\\.(?:${extensions})$`).test(item.url))throw Error('Invalid Miketz A2 asset');
 return {...item,url:new URL(item.url,base).href};
}
const styles={
 card:'position:absolute;pointer-events:none;z-index:8;box-sizing:border-box;left:50%;transform:translateX(-50%);text-align:center;width:min(calc(100% - 28px),490px);padding:12px 16px 14px;border:1px solid #ddb872;border-radius:14px;background:#233b47f5;color:#fff3d8;box-shadow:0 6px 22px #14232d64;font-family:system-ui,sans-serif;line-height:1.15',
 kicker:'margin:0 0 5px;color:#f3d793;font:700 11px/1.15 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase',
 title:'margin:0;font:650 clamp(13px,3.6vw,20px)/1.15 system-ui,sans-serif',
 panels:'display:flex;align-items:flex-start;justify-content:center;gap:16px;margin:12px 0 0',
 tag:'display:block;margin-top:5px;font:600 clamp(10px,2.8vw,13px)/1.15 system-ui,sans-serif',
 tokens:'display:flex;justify-content:center;gap:clamp(2px,1vw,5px)',
 token:'display:block;border:1px solid #e6c994;width:clamp(7px,3vw,15px);height:clamp(9px,3.4vw,18px);border-radius:3px;box-sizing:border-box',
};
function labels(container){
 const node=(tag,text,key,parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(key)e.style.cssText=styles[key];parent?.append(e);return e};
 const make=(kicker,title,at)=>{
  const e=node('section',null,'card',container);e.dataset.miketzA2Card=at;e.hidden=true;
  if(at==='memory'){e.style.top='max(14px, env(safe-area-inset-top))';e.style.width='max-content';e.style.padding='11px 16px';e.style.maxWidth='calc(100% - 28px)';}
  else e.style.bottom='max(78px, calc(env(safe-area-inset-bottom) + 64px))';
  node('p',kicker,'kicker',e);node('p',title,'title',e);return e;
 };
 const memory=make('Dream recollection','Pharaoh recounts','memory');
 const years=make('Yosef interprets','One message, fourteen years','years');
 const reserve=make("Yosef's proposal",'Set aside a fifth for the famine','reserve');
 function row(parent,count,label,col){
  const lane=node('div',null,null,parent),tokens=node('div',null,'tokens',lane);tokens.setAttribute('aria-hidden','true');
  for(let i=0;i<count;i++){const e=node('span',null,'token',tokens);e.style.background=col(i);}
  node('span',label,'tag',lane);
 }
 const yr=node('div',null,'panels',years);
 row(yr,7,'7 years of plenty',()=> '#e8b958');row(yr,7,'7 years of famine',()=> '#936a58');
 const plan=node('div',null,'panels',reserve);
 row(plan,5,'One of five portions goes into reserve',i=>i===0?'#e8b958':'#405762');
 return choice=>{for(const [key,e] of Object.entries({memory,years,reserve}))e.hidden=key!==choice};
}
function courtServants(root,sector){
 const group=new Group();group.name='MiketzA2CourtAttendants';group.visible=false;root.add(group);
 const shape=(parent,geom,color,x,y,z)=>{
  const mesh=new Mesh(geom,new Basic({color}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 };
 for(const [i,[x,z]] of servants.entries()){
  const ground=sector.groundAt(x,z);if(ground===null)throw Error('Missing attendants ground');
  const attendant=new Group();attendant.position.set(x,ground,z);attendant.rotation.y=.63;group.add(attendant);
  shape(attendant,new Cylinder(.070,.11,.40,7),[0x8e6f57,0x72908a,0x8b8477][i],0,.22,0);
  shape(attendant,new Gem(1,0),0xb47f5e,0,.46,0).scale.set(.08,.1,.076);
  shape(attendant,new Gem(1,0),[0xdbbd8b,0xe0d9be,0x6a5444][i],0,.53,-.012).scale.set(.095,.06,.084);
  if(i===1)shape(attendant,new Box(.070,.081,.025),0xe2c89d,.070,.27,.056).rotation.z=.17;
 }
 return group;
}
export async function prepareA2(world,root,deck){
 const [base,book]=await Promise.all([manifest(prior),manifest(own)]),audio=book.audio.en;
 if(base.parshaId!==10||base.aliyah!==1||book.parshaId!==10||book.aliyah!==2||audio.duration!==marks.at(-1)||
    audio.beats.length!==beatIds.length||audio.beats.some((b,i)=>b.id!==beatIds[i]||b.visualStart!==marks[i]||b.visualEnd!==marks[i+1]))throw Error('Miketz A2 score clock mismatch');
 const pick=(list,names)=>Object.fromEntries(names.map(n=>[n,source(list[n],prior,'png|webp')]));
 const stage={actors:pick(base.actors,['pharaoh','courtYosef']),props:pick(base.props,['healthy','gaunt','full','scorched'])};
 const loader=new Loader(),texture=async path=>{const t=await loader.loadAsync(path);t.colorSpace=SRGB;return t};
 const voiceRequest=fetch(source(audio,own,'m4a').url);
 const relief=rig(root,null,{deck,texture,depth:1,pitch:0,feet:.012,effects:false,requireGround:true});
 const [voice]=await Promise.all([voiceRequest,relief.load(stage)]);relief.cast.visible=false;
 if(!voice.ok)throw Error('Miketz A2 narration unavailable');
 const src=URL.createObjectURL(new Blob([await voice.arrayBuffer()],{type:'audio/mp4'}));
 const grade=deck.turn.children.filter(x=>x.isMesh).map(mesh=>{
  const tint=mesh.material.clone();tint.color.setRGB(.60,.72,.94);return {mesh,tint};
 });
 // Snapshot materials at each start, not while A1 might still own them.
 let daylight=[],memo=false,visible=true,lastCard;
 function dream(value){if(value===memo)return;memo=value;grade.forEach(({mesh,tint},i)=>{mesh.material=value?tint:daylight[i]});}
 const attendants=courtServants(root,deck.parts.find(x=>x.key==='egypt'));
 const cards=labels(world.container);
 function paint(seconds,now){
  const scene=score(seconds),card=scene.memory?'memory':scene.insight;
  root.userData.performance={aliyah:2,seconds,site:scene.site,shot:scene.shot,beat:scene.beat};
  world.charactersGroup.visible=false;
  dream(scene.memory);attendants.visible=scene.servants;
  if(lastCard!==card){cards(card);lastCard=card;}
  relief.paint(stage,scene,now,true);
  const camera=world.camera,aspect=world.container.clientWidth/world.container.clientHeight;
  const {x,y,z,span,height,pitch}=views[scene.site];camera.view=null;
  camera.zoom=(camera.top-camera.bottom)/Math.max(height,span/aspect);
  camera.position.set(x,y+28*Math.sin(pitch),z+28*Math.cos(pitch));
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();
 }
 return {id:10,root,eligible:()=>world.currentAliyahIndex===1,label:'▶ Play Aliyah 2',src,duration:audio.duration,paint,
  onStart(){daylight=grade.map(({mesh})=>mesh.material);visible=world.charactersGroup.visible;world.charactersGroup.visible=false;},
  onStop(){dream(false);relief.cast.visible=attendants.visible=false;cards(null);lastCard=null;
   world.charactersGroup.visible=visible;delete root.userData.performance;}
 };
}
