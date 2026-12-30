import {Ka as Loader,F as SRGB,_ as Group,W as Mesh,X as Box,T as Basic} from '../../runtime/part-6WPW2R7B.js';
import {rig} from '../theatre.js';
const media=n=>new URL(`./a${n}-media/`,import.meta.url);
const json=async n=>{const b=media(n),r=await fetch(new URL('manifest.json',b));if(!r.ok)throw Error(`Missing Miketz A${n} manifest`);return [n,await r.json()];};
function entry(asset,n){
 if(!asset||!(/^[0-9a-f]{64}$/.test(asset.sha256))||!asset.url.startsWith(asset.sha256.slice(0,12)+'-')||!/^[0-9a-f]{12}-[A-Za-z0-9_-]+\.(?:mp3|webp|png)$/.test(asset.url))throw Error(`Invalid Miketz A${n} media`);
 if(asset.frames&&(!asset.frames.length||asset.frames.some(f=>!(f.x>=0&&f.y>=0&&f.w>0&&f.h>0&&f.x+f.w<=asset.width&&f.y+f.h<=asset.height&&f.pivot.x>=0&&f.pivot.x<=f.w&&f.pivot.y>=0&&f.pivot.y<=f.h&&f.visibleBounds.h>0))))throw Error(`Invalid Miketz A${n} pose`);
 return {...asset,url:new URL(asset.url,media(n)).href};
}
function placard(parent,n){
 const shell=document.createElement('section');shell.dataset.miketzFamilyCard=String(n);
 shell.style.cssText='position:absolute;pointer-events:none;z-index:8;box-sizing:border-box;left:50%;bottom:max(78px,calc(env(safe-area-inset-bottom) + 64px));transform:translateX(-50%);text-align:center;width:min(calc(100% - 28px),500px);padding:10px 12px 12px;border:1px solid #ddb872;border-radius:14px;background:#263e49f5;color:#fff3d8;box-shadow:0 6px 22px #14232d64';
 const kicker=document.createElement('p');kicker.style.cssText='margin:0;color:#f3d793;font:700 11px/1.15 system-ui,sans-serif;letter-spacing:.054em;text-transform:uppercase';
 const title=document.createElement('p');title.style.cssText='margin:4px 0 0;font:650 clamp(14px,3.2vw,19px)/1.21 system-ui,sans-serif';
 shell.append(kicker,title);shell.hidden=true;parent.append(shell);
 return (id,copy)=>{shell.hidden=!id;shell.dataset.shot=id||'';if(copy){[kicker.textContent,title.textContent]=copy;}};
}
function enclosure(root,deck){
 const room=new Group();room.name='MiketzQuietEnclosure';room.visible=false;root.add(room);
 const geo=new Box(1,1,1),mat=new Map(),site=deck.parts.find(p=>p.key==='egypt');
 const block=(x,z,w,h,d,y,color)=>{const ground=site.groundAt(x,z);if(ground===null)throw Error('Miketz enclosure floor missing');if(!mat.has(color))mat.set(color,new Basic({color,toneMapped:false}));const o=new Mesh(geo,mat.get(color));o.position.set(x,ground+y+h*.5,z);o.scale.set(w,h,d);room.add(o);};
 const shade=[0xb39674,0xbaa17d,0xab8f70,0xb79a73];
 for(let row=0;row<3;row++)for(let i=0;i<10;i++)block(-1.56+i*.25+(row%2)*.045,1.84,.252,.16,.18,row*.151,shade[(i+row*3)%shade.length]);
 for(let i=0;i<3;i++){block(-1.58,2.00+i*.17,.20,.18,.18,0,shade[i]);block(.81,2.00+i*.17,.20,.18,.18,0,shade[i+1]);}
 return room;
}
export async function prepareFamily(world,root,deck,{n,beatIds,marks,score,view,titles,sources}){
 const bs=[...new Set([n,...Object.keys(sources).map(Number)])],books=new Map(await Promise.all(bs.map(json))),book=books.get(n),audio=book.audio.en;
 if(book.parshaId!==10||book.aliyah!==n||audio.duration!==marks.at(-1)||audio.beats.length!==beatIds.length||audio.beats.some((b,i)=>b.id!==beatIds[i]||b.visualStart!==marks[i]||b.visualEnd!==marks[i+1]))throw Error(`Miketz A${n} score clock mismatch`);
 const stage={actors:{},props:{}};
 for(const [from,cats] of Object.entries(sources))for(const [kind,keys] of Object.entries(cats))for(const k of keys)stage[kind][k]=entry(books.get(+from)[kind][k],+from);
 const loader=new Loader();const texture=async url=>{const t=await loader.loadAsync(url);t.colorSpace=SRGB;return t};
 const relief=rig(root,null,{deck,texture,depth:1,pitch:0,feet:.014,effects:false,requireGround:true});relief.cast.visible=false;
 const [voice]=await Promise.all([fetch(entry(audio,n).url),relief.load(stage)]);if(!voice.ok)throw Error(`Missing original Miketz A${n} narration`);
 const src=URL.createObjectURL(new Blob([await voice.arrayBuffer()],{type:'audio/mpeg'}));
 const banner=placard(world.container,n),room=enclosure(root,deck);const nile=deck.turn.getObjectByName('Egypt_Nile_Water');let last,previouslyVisible,priorSets,priorNile;
 return {id:10,root,label:`▶ Play Aliyah ${n}`,eligible:()=>world.currentAliyahIndex===n-1,src,duration:audio.duration,
  paint(seconds,now){
   const s=score(seconds),{x,y,z,span,height,pitch}=view[s.site];
   if(last!==s.shot){banner(s.shot,titles[s.shot]);last=s.shot;}
   room.visible=!!s.quiet;
   for(const p of deck.parts)p.mesh.visible=p.key===s.location&&!s.hideSet;
   if(nile)nile.visible=s.location==='egypt'&&priorNile;
   root.userData.performance={aliyah:n,seconds,location:s.location,site:s.site,shot:s.shot,beat:s.beat};
   relief.paint(stage,s,now,true);
   const c=world.camera,a=world.container.clientWidth/world.container.clientHeight;c.view=null;
   c.zoom=(c.top-c.bottom)/Math.max(height,span/a);c.position.set(x,y+28*Math.sin(pitch),z+28*Math.cos(pitch));c.lookAt(x,y,z);c.updateProjectionMatrix();
  },onStart(){previouslyVisible=world.charactersGroup.visible;priorNile=nile?.visible;priorSets=deck.parts.map(p=>p.mesh.visible);world.charactersGroup.visible=false;},
  onStop(){relief.cast.visible=room.visible=false;banner(null);last=null;world.charactersGroup.visible=previouslyVisible;deck.parts.forEach((p,i)=>{p.mesh.visible=priorSets[i]});if(nile)nile.visible=priorNile;delete root.userData.performance;}
 };
}
