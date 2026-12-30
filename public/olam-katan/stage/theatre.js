import {media} from './media.js';
import {landscape} from './terrain.js';
import {layouts,delta,scale,radius,footing} from './locations.js';
import { V as Geometry, U as Attr,M as Vector, _ as Group, W as Mesh, T as Basic, Ba as Matte, X as Box, ra as Cylinder, ua as Gem, wa as Plane, qa as Disc, za as Torus, F as SRGB, Ka as Loader, o as Both, na as CanvasTexture } from '../runtime/part-6WPW2R7B.js';
export const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),pi=Math.PI;
const put=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o};
const matte=new Map(), unit=new Box(1,1,1), rock=new Gem(1,0),tile=new Plane(1,1);
function form(p,geo,col,x,y,z){
 if(!matte.has(col))matte.set(col,new Matte({color:col,flatShading:true,roughness:.94}));
 return put(p,new Mesh(geo,matte.get(col)),x,y,z)
}
function slab(p,col,x,y,z,w,h,d){const m=form(p,unit,col,x,y,z);m.scale.set(w,h,d);return m}
function drum(p,c,x,y,z,r,h,b=r,n=32){return form(p,new Cylinder(r,b,h,n),c,x,y,z)}
function stone(p,c,x,y,z,a,b,d){let m=form(p,rock,c,x,y,z);m.scale.set(a,b,d);return m}
const loader=new Loader(),loaded=new Map();
function texture(path){if(!loaded.has(path))loaded.set(path,loader.loadAsync(media(path)).then(t=>{t.colorSpace=SRGB;return t}));return loaded.get(path)}
const sun='#ffd57b',wood='#8c492d',ink='#173e51',teal='#23847d',clay='#b7603a',sand='#f5c882',green='#579460';
function shadeMap(){
 const c=document.createElement('canvas');c.width=c.height=80;
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(40,40,1,40,40,40);
 grad.addColorStop(0,'#28181cdc');grad.addColorStop(.58,'#30192272');grad.addColorStop(1,'#31172600');ctx.fillStyle=grad;ctx.fillRect(0,0,80,80);
 return new Basic({map:new CanvasTexture(c),transparent:true,depthWrite:false,opacity:.74})
}
let shade;
function shadow(p,x,z,w,d){let s=put(p,new Mesh(tile,shade??=shadeMap()),x,.023,z);s.rotation.x=-pi/2;s.scale.set(w,d,1);return s}
function tree(p,x,z,k=1){
 let g=put(p,new Group(),x,0,z);g.scale.setScalar(k);shadow(g,0,0,1.65,.94);
 drum(g,wood,0,.68,0,.085,1.36,.17,7);
 for(let j=0;j<4;j++){
 const a=j*2.4;stone(g,['#386b50','#629757','#98ba55','#bfd161'][j],.35*Math.sin(a),1.37+j*.19,.28*Math.cos(a),.72,.71,.64).rotation.y=a;
 }}
function house(p,x,z,h=2.05,c='#e4a56a'){
 const g=put(p,new Group(),x,0,z);g.rotation.y=-x*.12;
 slab(g,c,0,h*.5,0,2.5,h,1.38);slab(g,'#ffdfa2',0,h,0,2.68,.14,1.48);
 for(let i=-2;i<=2;i++)slab(g,wood,i*.5,h-.15,.73,.1,.11,.24);
 slab(g,'#703c2a',-.34,.61,.70,.78,1.22,.06);
 slab(g,'#432e31',-.34,.55,.74,.58,1.10,.05);
 slab(g,clay,-.34,1.23,.75,.93,.12,.17);
 slab(g,'#653b31',.72,1.11,.705,.42,.48,.06);slab(g,sun,.72,1.1,.754,.49,.085,.09);
 for(let i=0;i<8;i++)slab(g,i%2?'#af4830':'#fce1aa',-.93+i*.26,h-.39,.985,.262,.066,.78).rotation.x=.35;
 for(let xx of [-1.01,1.01])drum(g,wood,xx,(h-.5)/2,1.28,.044,h-.5,.06,7);
}
function palm(p,x,z){
 let g=put(p,new Group(),x,0,z);drum(g,wood,0,1.22,0,.10,2.44,.19,8);
 for(let i=0;i<9;i++){let h=put(g,new Group(),0,2.4,0);h.rotation.y=i*2.4;let f=stone(h,i%2?'#226d5f':'#599957',.48,.04,0,.83,.125,.27);f.rotation.z=i%3*.31-.24}
}
function scene(kind){
 const g=new Group();
 if(kind==='tamar'){
 house(g,-1.06,-2.07,1.8);
 tree(g,1.67,-1.42,1.03);
 for(let j=0;j<3;j++){let x=2.42-j*.26,z=-.55-.29*j;drum(g,j==1?teal:clay,x,.21,z,.14,.42,.17,10);drum(g,sand,x,.44,z,.17,.075,.14,10)}
 }
 if(kind==='pit'){drum(g,'#302133',0,.045,.4,.94,.09);for(let i=0;i<16;i++)stone(g,i%2?'#aa724f':'#cc9060',.97*Math.cos(i*pi/8),.12,.4+.78*Math.sin(i*pi/8),.29,.25,.29)}
 if(['court','egypt'].includes(kind)){
 slab(g,'#edaf64',0,1.19,-2.38,4.33,2.4,.7);slab(g,ink,0,1.09,-1.99,1.26,2.22,.18);slab(g,teal,0,2.46,-2.31,4.8,.24,1.04);
 for(let x of [-1.64,1.64]){drum(g,'#ffe1a2',x,1.15,-1.73,.255,2.3,.32,12);for(let j=0;j<4;j++)drum(g,[ink,sun,teal,ink][j],x,[.12,.26,2.04,2.22][j],-1.73,.36,.145,.37,12)}
 if(kind==='court')for(let j=0;j<3;j++)slab(g,j===1?sun:'#9c3f27',0,.018+j*.01,.55,2.9-j*.16,.009,4.39)
 palm(g,-2.48,-1.04);palm(g,2.45,-.88);

 }
 if(kind==='prison'){
 for(let i=0;i<7;i++)for(let j=-3;j<=3;j++)slab(g,['#82747a','#746372','#917d77'][(i+j+6)%3],j*.73+.16*(i%2),.21+i*.416,-1.94,.718,.40,.46);
 slab(g,'#392e3d',.24,1.1,-1.65,1.5,2.26,.34);for(let j=0;j<6;j++)slab(g,'#694333',-.32+j*.225,1.03,-1.45,.21,2.05,.12);
 for(let y of [.42,1.64])slab(g,'#382e32',.24,y,-1.35,1.52,.136,.07);
 for(let x of [-1.53,1.86]){slab(g,'#fff0af',x,1.9,-1.69,.74,.83,.06);for(let j=-1;j<=1;j++)slab(g,'#382e32',x+j*.18,1.9,-1.61,.058,.87,.1)}
 }
 return g
}
function tent(p,x,z,k,c='#a12d32'){
 const g=put(p,new Group(),x,0,z);g.scale.setScalar(k);
 slab(g,'#fae3b3',0,.52,0,2.22,1.04,1.6);
 slab(g,'#502f30',0,.51,.81,.81,1.05,.045);
 for(let side of [-1,1]){
  for(let j=0;j<7;j++){
   const roof=slab(g,j===1||j===5?c:'#fff1c7',side*.68,1.47,(j-3)*.322,1.72,.09,.326);
   roof.rotation.z=-side*.60
  }
  slab(g,c,side*.80,.54,.826,.115,1.08,.04)
 }
 const front=new Geometry();front.setAttribute('position',new Attr(new Float32Array([-1.26,1,.85,1.26,1,.85,0,1.92,.85]),3));front.computeVertexNormals();form(g,front,'#ddb47c',0,0,0);
 drum(g,wood,0,.99,1.1,.042,1.98,.055,6);
 for(let side of [-1,1]){
  const rope=drum(g,'#af774b',side*1.44,.49,.93,.021,1.11,.023,4);
  rope.rotation.z=side*.38
 }
 return g;
}
function scenery(p,key,wide){
 const g=put(p,new Group(),0,0,wide?6.50:footing);
 // Depth and width at the back of a wedge are smaller than at its apron.
 const decor=put(g,new Group());
 decor.scale.set(wide?1.29:key==='home'?1:key==='pasture'?.94:key==='egypt'?.79:.72,wide?1.21:1,wide?.81:.83);
 if(key==='home'){
  tent(decor,.24,-1.91,1.09);
  for(let j=0;j<3;j++)drum(decor,j===1?teal:clay,2.55-j*.29,.20,-.92-j*.36,.14,.40,.18,9);
  if(wide){tent(g,-3.86,.34,1.02,teal).rotation.y=.33;tent(g,3.04,1.18,.99).rotation.y=-.3}
 }else if(key==='sinai'){
  for(let j=-4;j<=4;j++){
   if(!j)continue;
   const a=j*.45,r=7.31+.5*Math.sin(j*2.32);
   tent(p,Math.sin(a)*r,Math.cos(a)*r,.94+.13*Math.cos(j*4.1),j%2?teal:clay).rotation.y=-a*.45
  }
  for(let j=-3;j<=3;j++)stone(p,'#a75a41',j*.6,.4,3.32,.48,.62,.39);
 }else{
  decor.add(scene(key));
  if(key==='pasture'){
   for(let j=0;j<22;j++){const x=(j%2?-1:1)*(1.26+.13*(j%9)),z=-1.37-.34*Math.cos(j*3.3);slab(decor,'#ba701f',x,.4,z,.04,.8,.04);stone(decor,'#ffdb5e',x,.81,z,.096,.26,.088)}
  }
  if(key==='road'){
   for(let x of [-1.86,1.86]){drum(decor,wood,x,.64,-.69,.075,1.28,.094,6);slab(decor,clay,x,1.10,-.68,.78,.25,.16)}
  }
  if(key==='court'){
   const sunDisc=drum(decor,'#ffc446',0,2.65,-1.94,.52,.15,.52,18);sunDisc.rotation.x=Math.PI/2;
   for(let k of [-1,1]){slab(decor,'#94283d',k*1.61,1.64,-1.32,.53,1.41,.06);slab(decor,sun,k*1.61,1.05,-1.28,.53,.11,.04)}
   if(wide){for(let k of [-1,1]){palm(g,5*k,.28);for(let j=0;j<3;j++)drum(g,'#d58536',k*(4.24+.88*j),.84,-2.97+j*.7,.58,1.7,.69,10)}}
  }
  if(key==='egypt')for(let j=0;j<14;j++)stone(decor,j%2?'#458854':'#87b646',(j%2?-1:1)*(2.48+.36*Math.sin(j)),.21,.43-j*.094,.36,.42,.35);
 }
}
// Merge permanent scenery into one shaded mesh per slice. Sprites remain separate.
function batch(root){
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert(),coords=[],colors=[],point=new Vector(),remove=[];
 root.traverse(m=>{
  if(!m.isMesh||m.material.map)return;
  const matrix=inverse.clone().multiply(m.matrixWorld),g=m.geometry,a=g.attributes.position,idx=g.index,c=m.material.color;
  for(let k=0;k<(idx?.count??a.count);k++){
   point.fromBufferAttribute(a,idx?idx.getX(k):k).applyMatrix4(matrix);
   coords.push(point.x,point.y,point.z);colors.push(c.r,c.g,c.b)
  }
  remove.push(m)
 });
 for(const m of remove)m.removeFromParent();
 const geo=new Geometry();
 geo.setAttribute('position',new Attr(new Float32Array(coords),3));geo.setAttribute('color',new Attr(new Float32Array(colors),3));
 geo.computeVertexNormals();
 return put(root,new Mesh(geo,new Matte({vertexColors:true,flatShading:true,roughness:1})))
}
export function wheel(p,pid,kit=null){
 const plan=layouts[pid],turn=put(p,new Group());if(!kit)turn.scale.setScalar(scale);
 const ground=kit?kit.ground:landscape(turn,pid);
 const parts=kit?kit.install(turn):plan.map(loc=>{
  const plot=put(turn,new Group());plot.rotation.y=loc.angle;
  scenery(plot,loc.key,plan.length<=2);
  const mesh=batch(plot);
  const apron=put(plot,new Group(),0,.045,footing);
  return {...loc,plot,mesh,apron}
 });
 let current=-parts[0].angle,start=0,duration=0,from=0,distance=0,active=parts[0],moving=false,lift=0;
 function face(key,now,instant=false){
  const next=parts.find(a=>a.key===key);
  if(!next)throw Error('Unbuilt location '+key);
  if(next!==active){
   active=next;start=now;from=current;distance=delta(current,-active.angle);
   duration=735+Math.abs(distance)*265;moving=true
  }
  if(instant){current=-active.angle;moving=false}
  const r=moving?clamp((now-start)/duration):1;
  if(moving)current=from+distance*ease(r);
  if(r===1)moving=false;
  lift=Math.sin(Math.PI*r)**2;
  turn.rotation.y=current;
  return active
 }
 function illuminate(focus){
  if(kit)turn.rotation.y=current+(1-focus)*Math.PI/6;
  for(const a of parts){
   const front=ease((Math.cos(a.angle+current)-.57)/.43);
   if(kit){
    // Fold the scenery nearest the audience below the sight line while close.
    // Reveal all six settings again as the camera pulls out for a turn.
    const hide=ease((focus-.18)/.76)*(1-front);
    a.mesh.visible=hide<.98&&!a.court?.visible;
    a.mesh.scale.y=1-hide;
   }else a.mesh.material.color.setScalar(1-focus*(1-front)*.77)
  }
 }
 return {turn,kit,ground,parts,face,illuminate,get active(){return active},get moving(){return moving},get lift(){return lift}}
}

export function rig(p,kit,options={}){
 const deck=options.deck??wheel(p,9,kit),turn=put(deck.active.apron,new Group()),players=new Map(),assets=new Map(),birds=[],drops=[];
 // During the cupbearer's dream and Pharaoh's birthday the Egyptian slice
 // takes a temporary court set. The underlying GLB is unchanged.
 let court;
 if(kit&&!options.deck&&!options.skipCourt){
  const egypt=deck.parts.find(t=>t.key==='potiphar');
  court=put(egypt.plot,new Group(),0,.205,egypt.apron.position.z-footing*kit.size);
  court.scale.setScalar(kit.size);
  scenery(court,'court',false);batch(court);court.visible=false;
  egypt.court=court
 }
 for(let j=0;j<(options.effects===false?0:2);j++){
 const g=put(turn,new Group());birds.push(g);
 stone(g,ink,0,0,0,.22,.12,.105);stone(g,ink,.16,.08,0,.115,.115,.10);stone(g,sun,.25,.07,0,.08,.044,.036);
 for(let side of [-1,1]){const wing=put(g,new Group());stone(wing,'#506582',-.05,0,.20*side,.123,.053,.30)}
 }
 for(let j=0;j<(options.effects===false?0:3);j++)drops.push(stone(turn,'#a13b6a',0,0,0,.05,.075,.05));
 async function load(m){await Promise.all(Object.values({...m.actors,...m.props}).map(async a=>{assets.set(a.url,await (options.texture??texture)(a.url))}))}
 function actor(spec,o,k){
 const key=spec.url+':'+k;
 let obj=players.get(key);
 if(!obj){
 const base=assets.get(spec.url);
 const mat=new Basic({map:base,transparent:true,alphaTest:.04,depthWrite:false,side:Both,toneMapped:false});
 const g=put(turn,new Group()),quad=put(g,new Mesh(tile.clone(),mat)),s=shadow(turn,0,0,1,1);
 obj={g,quad,s};players.set(key,obj)
 }
 const {g,quad,s}=obj;
 const f=spec.frames.find(a=>a.name===o.frame),mirror=o.face<0?-1:1;
 if(obj.f!==f||obj.mirror!==mirror){
 const attr=quad.geometry.attributes.uv;
 for(let j=0;j<4;j++)attr.setXY(j,(f.x+(.5+mirror*((j%2)-.5))*f.w)/spec.width,1-(f.y+(j>1?f.h:0))/spec.height);
 attr.needsUpdate=true;obj.f=f;obj.mirror=mirror;
 }
 const scale=o.h/spec.frames[0].visibleBounds.h;
 const z=o.z*(options.depth??.90), floor=deck.active.groundAt?.(o.x,z);
 if(options.requireGround&&floor==null){g.visible=s.visible=false;return}
 const y=floor??0, opacity=o.opacity??1;
 g.name=o.name??'';g.visible=true;g.position.set(o.x,y+o.y+(options.feet??.032),z);
 g.rotation.set(options.pitch??-.19,-deck.turn.rotation.y-deck.active.angle,o.lean||0,'YXZ');
 quad.material.opacity=opacity;
 quad.position.set(mirror*(f.w/2-f.pivot.x)*scale,(f.pivot.y-f.h/2)*scale,0);quad.scale.set(f.w*scale,f.h*scale,1);
 quad.renderOrder=20+o.z+o.y*.08;s.visible=o.y===0&&o.shadow!==false&&opacity>.5;s.position.set(o.x,y+.028,z);s.scale.set(o.h*.79,o.h*.38,1)
 }
 function paint(m,f,now,skip=false,manual=null){
 const key=manual??f.location,part=deck.face(key,now,skip);
 if(court)court.visible=!!f.royal&&manual===null;
 if(turn.parent!==part.apron)part.apron.add(turn);
 turn.visible=f.location===key&&(!deck.moving||deck.lift<.68&&Math.cos(deck.turn.rotation.y+part.angle)>.86);
 if(!turn.visible)return;
 for(let {g,s} of players.values())g.visible=s.visible=false;
 const counts={};for(let o of f.cast){let k=counts[o.asset]||0;counts[o.asset]=k+1;actor(m.actors[o.asset]||m.props[o.asset],o,k)}
 birds.forEach((g,j)=>{
 g.visible=f.birds;if(!g.visible)return;
 const t=f.progress*12-j*.8,v=Math.max(0,Math.min(1,(t-2.5)/2.7)),a=(j?1:-1);
 g.position.set(a*(.31+2.52*(1-v)),3.26+.65*(1-v)+Math.sin(t*4)*.10,.84);g.rotation.y=j?pi:0;g.rotation.z=v>.97?-.52:0;
 for(let k=0;k<2;k++)g.children[3+k].rotation.x=Math.sin(t*13)*(k?1:-1)*.99
 })
 drops.forEach((g,j)=>{g.visible=f.drops;g.position.set(1.52,1.9-((f.progress*15+j*.33)%1)*1.18,1.28)})
 }
 return {load,paint,deck,cast:turn,get effects(){return !!(birds[0].visible||drops[0].visible)}}
}
