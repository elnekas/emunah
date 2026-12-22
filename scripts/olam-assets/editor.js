'use strict';
const $=id=>document.getElementById(id),{assets,books}=catalog;
const canvas=$('stage'),ctx=canvas.getContext('2d'),images=new Map();
// First usable row of each original PNG. Ketoret smoke meets its label.
const firstRow={"adam_leather":54,"adam_light":57,"aharon":55,"amalek":53,"asher":59,"avraham":65,"bilam":54,"binyamin":60,"chavah_leather":59,"chavah_light":59,"dan":59,"esav":51,"gad":57,"leah":59,"levi":58,"miriam":60,"moshe_elder":57,"moshe_young":58,"naftali":59,"noach":65,"pharaoh":53,"rachel":54,"reuven":59,"rivkah":52,"sarah":66,"shimon":58,"yaakov":52,"yehoshua":57,"yehudah":57,"yehudah_tribe":58,"yissachar":56,"yitzchak":57,"yosef_coat":56,"yosef_tribe":59,"yosef_viceroy":56,"zevulun":58,"aron":74,"babel":103,"baby_basket":73,"banners":103,"burning_bush":69,"choshen":104,"donkey":135,"etz_hachaim":66,"etz_hadaat":66,"golden_calf":105,"grapes":111,"ketonet_pasim":80,"kiyor":120,"luchot":97,"manna":103,"mateh":67,"menorah":113,"mizbeach":72,"nachash":74,"nechushtan":97,"pitcher":110,"rainbow":138,"scales":101,"sefer_torah":103,"shofar":145,"shulchan":133,"silver_cup":107,"sulam":62,"teivah":75,"tent":103,"timbrel":116,"well":106,"ketoret":114};
const slug=s=>s.trim().toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'');
const clean=s=>s.toLowerCase().replace(/[-_]/g,' ');
const tell=s=>$('status').textContent=s;
const guard=fn=>async e=>{try{await fn(e)}catch(error){tell(error.message)}};
const options=(id,items)=>$(id).replaceChildren(...items.map(([v,label])=>new Option(label,v)));
const button=(title,fn)=>{const b=document.createElement('button');b.textContent=title;b.onclick=guard(fn);return b};
let poses=[{name:'idle',layers:[]}],i=0,j=0,timer=null,selected,scene;
const current=()=>poses[i], layer=()=>current().layers[j];
function sceneMenu(){
 const choices=books.filter(b=>b.folder===$('book').value&&b.aliyah===+$('aliyah').value);
 options('beat',choices.map(b=>[books.indexOf(b),b.id]));sceneInfo()
}
function sceneInfo(){
 scene=books[+$('beat').value];selected=null;
 $('notes').textContent=[scene.ref,scene.action,scene.inventory?'Full aliyah inventory shown.':''].filter(Boolean).join(' · ');
 $('cues').replaceChildren();
 for(const kind of ['actors','props'])for(const obj of scene[kind]){
  const match=assets.find(a=>a.kind===kind&&clean(a.id)===clean(obj.id));
  const candidate=obj.id==='yosef-silver-goblet'?'silver_cup':'';
  const b=button((match?'• ':'')+obj.id,()=>{
   selected={...obj,kind};$('search').value=match?match.id:candidate;$('filter').value=kind;
   if(!current().layers.length){$('name').value=slug(obj.id);$('kind').value=kind;anchor()}
   gallery();brief();tell(match?'Matching art below. Select it to add a layer.':(candidate?'Suggested reference. Check its suitability before using it.':'No exact match. Use a reference or import new art.'))
  });b.title=obj.note||kind;$('cues').append(b)
 }
 brief()
}
function brief(){
 $('brief').value=['Olam Katan · '+scene.folder+' · Aliyah '+scene.aliyah+' · '+scene.id,scene.ref,
 'Draw '+(selected?.id||$('name').value||'the selected subject')+' as a standalone '+((selected?.kind||$('kind').value)==='actors'?'full-body puppet with visible feet':'prop')+'.',
 'Match the supplied Olam Katan reference, its proportions, simple silhouette, colours and soft shading. Keep the subject fully inside a transparent square. No text, scenery or cast shadows.',
 selected?.note, 'Story context only — '+scene.action].filter(Boolean).join('\n')
}
options('book',[...new Set(books.map(b=>b.folder))].map(n=>[n,n.replace(/^\d+-/,'').replace(/^./,c=>c.toUpperCase())]));
options('aliyah',Array.from({length:7},(_,n)=>[n+1,'Aliyah '+(n+1)]));
$('book').onchange=$('aliyah').onchange=sceneMenu;$('beat').onchange=sceneInfo;
$('copy').onclick=guard(async()=>{ $('brief').select();await navigator.clipboard.writeText($('brief').value);tell('Brief copied') });
function gallery(){
 $('gallery').replaceChildren();
 for(const a of assets){
  if(($('filter').value&&a.kind!==$('filter').value)||!clean(a.id).includes(clean($('search').value)))continue;
  const b=button(a.id,()=>add(a));const img=new Image();img.src=a.src;img.alt='';b.prepend(img);$('gallery').append(b)
 }
}
$('search').oninput=$('filter').onchange=gallery;
async function decode(src){
 if(images.has(src))return images.get(src);
 if(!/^data:image\/(png|webp);base64,/.test(src))throw Error('Use PNG or WebP images.');
 const img=new Image();img.src=src;await img.decode();images.set(src,img);return img
}
function surface(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function bounds(c){
 const {width:w,height:h}=c,bytes=c.getContext('2d').getImageData(0,0,w,h).data;
 let x=w,y=h,r=-1,b=-1;
 for(let v=0;v<h;v++)for(let u=0;u<w;u++)if(bytes[(v*w+u)*4+3]>=32){x=Math.min(x,u);r=Math.max(r,u);y=Math.min(y,v);b=v}
 return r<0?null:{x,y,w:r-x+1,h:b-y+1}
}
function trimRow(l,img){return Math.round((l.trim||0)*img.height/100)}
function fit(l){
 const img=images.get(l.src),c=surface(img.width,img.height);c.getContext('2d').drawImage(img,0,0);
 c.getContext("2d").clearRect(0,0,img.width,trimRow(l,img));const box=bounds(c);if(!box)throw Error('Artwork is fully transparent.');
 const k=216/Math.max(box.w,box.h);
 Object.assign(l,{size:k*Math.max(img.width,img.height)*100/256,x:128+(img.width/2-box.x-box.w/2)*k,
 y:($('kind').value==='actors'?238-box.h*k/2:128)+(img.height/2-box.y-box.h/2)*k,angle:0,flip:false});
}
async function add(a){
 stop();const decoded=await decode(a.src);
 const l={id:a.id,src:a.src,hue:0,trim:a.sha256?(firstRow[a.id]||0)*100/decoded.height:0,hash:a.sha256};
 if(!current().layers.length&&!$('name').value){$('name').value=a.id;$('kind').value=a.kind;anchor()}
 fit(l);if(current().layers.length){l.size*=.31;l.y=158;l.x=174}
 j=current().layers.push(l)-1;sync();brief()
}
$('upload').onchange=guard(async e=>{
 const files=Array.from(e.target.files);e.target.value='';
 for(const f of files){
  const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
  await add({id:slug(f.name.replace(/\.[^.]+$/,'')),src,kind:$('kind').value})
 }
});
function render(c,p,guide=false){
 const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.save();g.scale(c.width/256,c.width/256);
 for(const l of p.layers){
  const img=images.get(l.src),k=l.size*2.56/Math.max(img.width,img.height);
  g.save();g.translate(l.x,l.y);g.rotate(l.angle*Math.PI/180);g.scale(l.flip?-k:k,k);
  if(l.hue)g.filter='hue-rotate('+l.hue+'deg)';
  const y=trimRow(l,img);g.drawImage(img,0,y,img.width,img.height-y,-img.width/2,y-img.height/2,img.width,img.height-y);g.restore()
 }
 if(guide){
  const x=+$('px').value,y=+$('py').value;
  g.strokeStyle='#1076c9';g.lineWidth=1;g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x,y+8);g.stroke()
 }
 g.restore();return c
}
function paint(){render(canvas,current(),!timer)}
function strip(){
 $('strip').replaceChildren();poses.forEach((p,n)=>{
  const b=button(p.name,()=>{stop();i=n;j=0;sync()});b.classList.toggle('on',n===i);
  const img=new Image();img.src=render(surface(80),p).toDataURL();b.prepend(img);$('strip').append(b)
 })
}
function sync(){
 $('pose').value=current().name;
 options('layer',current().layers.map((l,n)=>[n,(n+1)+' · '+l.id]));$('layer').value=j;
 for(const id of ['size','angle','hue','trim'])$(id).value=layer()?.[id]||0;
 for(const id of ['size','angle','hue','trim','flip','delete','fit','up','down'])$(id).disabled=!layer();
 $('remove').disabled=poses.length===1;paint();strip()
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ Animate';paint()}
function anchor(){$('px').value=128;$('py').value=$('kind').value==='actors'?238:128;paint()}
$('kind').onchange=()=>{anchor();brief()};$('name').onchange=brief;
$('feet').onclick=()=>{$('px').value=128;$('py').value=238;paint()};
$('middle').onclick=()=>{$('px').value=$('py').value=128;paint()};
$('px').oninput=$('py').oninput=paint;
$('layer').onchange=()=>{j=+$('layer').value;sync()};
$('pose').oninput=()=>{current().name=$('pose').value;strip()};
$('duplicate').onclick=()=>{stop();if(poses.length>=64)return tell('Maximum 64 poses.');poses.push({name:'pose-'+(poses.length+1),layers:current().layers.map(l=>({...l}))});i=poses.length-1;sync()};
$('remove').onclick=()=>{stop();poses.splice(i,1);i=Math.max(0,i-1);j=0;sync()};
$('delete').onclick=()=>{stop();current().layers.splice(j,1);j=Math.max(j-1,0);sync()};
for(const [key,d] of [['up',1],['down',-1]])$(key).onclick=()=>{const a=current().layers;if(a[j+d]){[a[j],a[j+d]]=[a[j+d],a[j]];j+=d;sync()}};
$('flip').onclick=()=>{layer().flip=!layer().flip;sync()};
$('fit').onclick=()=>{fit(layer());sync()};
for(const id of ['size','angle','hue','trim']){$(id).oninput=()=>{stop();layer()[id]=+$(id).value;paint()};$(id).onchange=strip}
$('rate').onchange=()=>{if(timer){stop();$('play').click()}};
let drag;
canvas.onpointerdown=e=>{stop();if(!layer())return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,layer().x,layer().y]};
canvas.onpointermove=e=>{if(!drag)return;const k=256/canvas.clientWidth;layer().x=drag[2]+(e.clientX-drag[0])*k;layer().y=drag[3]+(e.clientY-drag[1])*k;paint()};
canvas.onlostpointercapture=()=>{drag=null;strip()};
$('play').onclick=()=>{if(timer)return stop();let n=i;timer=setInterval(()=>render(canvas,poses[++n%poses.length]),1000/+$('rate').value);$('play').textContent='■ Stop'};
$('clear').onclick=()=>{if(poses.some(p=>p.layers.length)&&!confirm('Clear this asset? Save a project first to keep it.'))return;stop();poses=[{name:'idle',layers:[]}];i=j=0;$('name').value='';anchor();sync();tell('')};
const encode=s=>new TextEncoder().encode(s);
const json=o=>encode(JSON.stringify(o,null,2));
const assetId=()=>slug($('name').value)||'untitled';
function project(){
 const sources=[];
 return {format:'olam-1',id:assetId(),kind:$('kind').value,px:+$('px').value,py:+$('py').value,fps:+$('rate').value,beat:books.indexOf(scene),
 poses:poses.map(p=>({name:p.name,layers:p.layers.map(({src,...l})=>{if(!sources.includes(src))sources.push(src);return {...l,image:sources.indexOf(src)}})})),sources}
}
function download(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);tell('Prepared '+name)
}
$('save').onclick=()=>download(assetId()+'.project.json',new Blob([json(project())]));
$('open').onchange=guard(async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 const p=JSON.parse(await f.text());
 if(p.format!=='olam-1'||!p.poses?.length||p.poses.length>64||!['actors','props'].includes(p.kind))throw Error('Invalid workshop file.');
 for(const pose of p.poses)for(const l of pose.layers){
  l.src=p.sources[l.image];if(![l.x,l.y,l.size,l.angle,l.hue].every(Number.isFinite))throw Error('Invalid layer.');
  await decode(l.src)
 }
 stop();poses=p.poses;i=j=0;$('name').value=p.id;$('kind').value=p.kind;$('px').value=p.px;$('py').value=p.py;$('rate').value=p.fps;
 const b=books[p.beat];if(b){$('book').value=b.folder;$('aliyah').value=b.aliyah;sceneMenu();$('beat').value=p.beat;sceneInfo()}
 sync();tell('Opened '+f.name)
});
const blob=(c,type)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('Image encoding failed')),type,1));
$('png').onclick=guard(async()=>download(assetId()+'-'+slug(current().name)+'.png',await blob(render(surface(512),current()),'image/png')));
// ZIP, stored entries, little-endian records. Use only generated ASCII paths.
function zip(files){
 const body=[],directory=[];let offset=0,bytes=0;
 const record=(...values)=>{const out=[];for(const [n,k] of values)for(let j=0;j<k;j++)out.push(n>>>(8*j)&255);return new Uint8Array(out)};
 for(const [path,data] of files){
  const name=encode(path);let crc=-1;
  for(const b of data){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const fields=[[20,2],[0,2],[0,2],[0,2],[33,2],[~crc,4],[data.length,4],[data.length,4],[name.length,2],[0,2]];
  const local=record([0x04034b50,4],...fields);
  const index=record([0x02014b50,4],[20,2],...fields,[0,2],[0,2],[0,2],[0,4],[offset,4]);
  body.push(local,name,data);directory.push(index,name);offset+=local.length+name.length+data.length;bytes+=index.length+name.length
 }
 return new Blob([...body,...directory,record([0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[bytes,4],[offset,4],[0,2])],{type:'application/zip'})
}
async function pack(){
 const p=project(),id=p.id,cols=Math.ceil(Math.sqrt(poses.length)),sheet=surface(cols*256,Math.ceil(poses.length/cols)*256);
 if(!/^[a-z0-9][a-z0-9_-]*$/.test(id)||id==='untitled')throw Error('Enter a short asset ID using English letters or numbers.');
 if(![p.px,p.py].every(v=>Number.isInteger(v)&&v>=0&&v<=256))throw Error('Choose a pivot inside the tile.');
 const names=new Set();
 const frames=poses.map((pose,n)=>{
  const name=slug(pose.name);
  if(!name||names.has(name))throw Error('Give each pose a unique English name.');
  names.add(name);
  const tile=render(surface(256),pose),box=bounds(tile);
  if(!box)throw Error(name+' is empty.');
  if(!box.x||!box.y||box.x+box.w>=256||box.y+box.h>=256)throw Error(name+' touches the edge. Reduce its size or move it.');
  const x=n%cols*256,y=Math.floor(n/cols)*256;
  sheet.getContext('2d').drawImage(tile,x,y);
  return {name,x,y,w:256,h:256,pivot:{x:p.px,y:p.py},visibleBounds:box}
 });
 const image=await blob(sheet,'image/webp'),data=new Uint8Array(await image.arrayBuffer());
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('');
 const path='art/'+id+(image.type==='image/webp'?'.webp':'.png');
 const entry={id,texture:path,url:path,width:sheet.width,height:sheet.height,sha256:hash,frames,animations:{cycle:{frames:[...names],fps:p.fps,loop:true}}};
 const manifest={schemaVersion:1,actors:{},props:{}};manifest[p.kind][id]=entry;
 return zip([[path,data],['manifest.json',json(manifest)],['project.json',json(p)],['brief.txt',encode($('brief').value)]])
}
$('export').onclick=guard(async()=>{stop();const id=assetId();download(id+'.zip',await pack())});
sceneMenu();gallery();sync();tell('Choose artwork from the library to begin.');
