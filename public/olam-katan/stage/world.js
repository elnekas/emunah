import {shore,landscape} from './terrain.js';
import {Painter} from "./painter.js";
import { $ as Scene, Wa as Renderer,Oa as Camera, _ as Group, W as Mesh, T as Basic, Ba as Matte, M as V, La as Hemisphere, Pa as Key, V as Geometry,U as Attr, K as Texture, F as RGB, za as Torus, ua as Gem, ma as Points, la as Dot,g as portions } from '../runtime/part-6WPW2R7B.js';
import {island} from './islands.js';
import {layouts,scale,footing,delta} from './locations.js';
import {rig,wheel,pi,ease,clamp} from './theatre.js';
const add=(p,m,x=0,y=0,z=0)=>{p.add(m);m.position.set(x,y,z);return m};
export const R=76,step=pi/27,angle=i=>pi-(i*step),mod=i=>(i%54+54)%54;
const interp=(x,y,t)=>x+(y-x)*t,logmix=(a,b,t)=>Math.exp(interp(Math.log(a),Math.log(b),t));
// Preserve the authored props on the miniatures, replacing only the square
// pedestals and their decorative box waterfalls. The sea and flood keep their water.
function miniTerrain(art,id){
 const parts=art.children.slice();
 for(const m of parts){
  if(m.userData.baseSlab||(m.userData.waterDecor&&id!==2)||id===1&&m.position.y<-3)art.remove(m)
 }
 const soil=landscape(art,id,true,[11,13,14,15,16,17].includes(id)||(id>=19&&id<40));
 soil.scale.setScalar(.445);
 soil.position.y=({1:.42,2:-.24,8:.42,16:-.18,38:.40,47:.40,50:.40})[id]??.16;
}
export function makeWorld(el,kit){
 const scene=new Scene(),cam=new Camera(-10,10,10,-10,.01,2200),renderer=(()=>{try{return new Renderer({antialias:true,alpha:true})}catch{return new Painter()}})();
 el.append(renderer.domElement);renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 add(scene,new Hemisphere('#fff7e4','#efcaa2',1.79));add(scene,new Key('#fff4de',2),-6,10,5);add(scene,new Key('#bde5ff',.55),-2,6,-5);
 const bodies=new Group(),globe=new Group(),guides=new Group();scene.add(globe,bodies);globe.add(guides);
 const belt=(p,rad,w,c,y=0,horizontal=true)=>{let m=add(p,new Mesh(new Torus(rad,w,6,140),new Basic({color:c})),0,y);if(horizontal)m.rotation.x=pi/2;return m};
 belt(guides,R,.17,'#f2c785',-1.3);belt(guides,R-5,.078,'#c9a471',-1.3);belt(guides,R+5,.078,'#c9a471',-1.3);
 let nodes=[],theatre;const decks={};
 const highlight=belt(guides,5.14,.105,'#ffd67b',-.7);
 for(let i=0;i<54;i++){
 const a=angle(i),node=add(globe,new Group(),R*Math.sin(a),0,R*Math.cos(a));node.rotation.y=a+pi;node.userData.pid=i+1;
 let marker=add(node,new Mesh(new Gem(3,0),new Basic({color:['#ffba6b','#60c9cb','#ec9390','#aba2ea','#b2cd79'][portions[i].bookMeta.index]})));
 let art=layouts[i+1]?new Group():island(portions[i]);node.add(art);
 if(i===8){theatre=rig(art,kit);decks[i]=theatre.deck}
 else if(layouts[i+1])decks[i]=wheel(art,i+1);
 else art.scale.setScalar(.83);
 nodes.push({node,art,marker,ready:!!layouts[i+1]});
 }
 const dot=(p,r,color,x,y,z)=>add(p,new Mesh(new Gem(r,1),new Basic({color})),x,y,z);
 for(let i=0;i<5;i++)belt(guides,6+i*4,.10,'#ddae62',.25);
 const core=dot(guides,4.6,'#ffdb82',0,1,0);
 const aura=belt(bodies,196,.62,'#dbb26f',-34,false);aura.position.z=-69;
 const loci=[['#fff0b7',107],['#ffa772',0],['#87e7e8',-67]];
 for(let [c,y] of loci)dot(bodies,4,c,0,y,65);
 async function body(){
 let buf=await (await fetch(new URL('../assets/models/adam_kadmon.glb',import.meta.url))).arrayBuffer(),n=new Uint32Array(buf,12,1)[0],meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),start=n+28;
 const read=(idx,type,channels)=>{let a=meta.accessors[idx],v=meta.bufferViews[a.bufferView];return new Attr(new type(buf,start+v.byteOffset+(a.byteOffset||0),a.count*channels),channels)};
 const geo=new Geometry();geo.setIndex(read(0,Uint32Array,1));geo.setAttribute('position',read(1,Float32Array,3));geo.setAttribute('uv',read(2,Float32Array,2));geo.setAttribute('normal',read(3,Float32Array,3));
 const img=meta.images[0],v=meta.bufferViews[img.bufferView],pic=new Image();pic.src=URL.createObjectURL(new Blob([buf.slice(start+v.byteOffset,start+v.byteOffset+v.byteLength)],{type:img.mimeType}));await pic.decode();URL.revokeObjectURL(pic.src);
 let tex=new Texture(pic);tex.flipY=false;tex.colorSpace=RGB;tex.needsUpdate=true;
 let model=add(bodies,new Mesh(geo,new Matte({map:tex,roughness:1,emissive:'#825d27',emissiveIntensity:.32})),0,-31,-5);model.scale.setScalar(195)
 }
 const stars=new Geometry(),xyz=[];for(let i=0;i<430;i++)xyz.push(Math.sin(i*17.8)*2,Math.cos(i*335.2)*2,0);
 stars.setAttribute('position',new Attr(new Float32Array(xyz),3));const spark=add(scene,new Points(stars,new Dot({color:'#ffdea2',transparent:true,opacity:.57,size:1.8,sizeAttenuation:false})));
 let W,H;
 function resize(){W=el.clientWidth||innerWidth||1;H=el.clientHeight||innerHeight||1;renderer.setSize(W,H);cam.clearViewOffset()}
 resize();const observer=new ResizeObserver(resize);observer.observe(el);
 let loaded=false;
 function draw(lvl,index,focus,now,close=0){
 const a=angle(index),u=clamp(lvl),v=clamp(lvl-1),az=Math.atan2(Math.sin(a+pi),Math.cos(a+pi))*u,co=Math.cos(az),si=Math.sin(az);
 const aspect=W/H,horizontal=H<540&&aspect>1.1;
 if(lvl<1.1&&!loaded){loaded=true;body().catch(console.error)}
 const fade=ease((u-.12)/.58);
 bodies.visible=fade<.995;globe.position.y=-32*(1-u);globe.scale.setScalar(1+.43*(1-u));
 bodies.scale.setScalar(1+fade*.67);
 bodies.position.z=-270*fade;
 const lift=theatre.deck.lift*focus;
 const detailWeight=v;
 theatre.deck.illuminate(focus*(1-.86*lift));
 const kitWeight=kit?clamp(1-Math.min(mod(8-index),mod(index-8)))*v:0;
 const forward=focus*(kit?-1.46:footing*scale)*(1-.62*lift);
 const target=new V(-si*(R*v-forward),interp(-28,0,u)+v*interp(.70,-1.19,detailWeight)+focus*1.69+kitWeight*(.08+.28*focus),-co*(R*v-forward));
 const elv=interp(interp(.11,1.06,u),.47,v)-.033*detailWeight-focus*.107+.23*lift+kitWeight*(-.07+.19*focus);
 const wide=interp(Math.max(14,9.9*aspect),Math.max(10.27-.57*kitWeight,(17.65-.66*kitWeight)*aspect),detailWeight);
 const tight=interp((kit?kit.size:scale)*Math.max(7.35-close,5.94*aspect),Math.max(7.18,7.28*aspect),lift);
 const span=logmix(logmix(Math.max(433,675*aspect),Math.max(198,284*aspect),u),wide,v)*(1-focus+focus*tight/wide);
 const y=horizontal?.51:interp(lvl>1?.49+.045*kitWeight*clamp((aspect-.53)*3):.485,.48,focus);
 const x=horizontal?.464+focus*.036:.5;
 const size=span/aspect;
 cam.left=-span*x;cam.right=span*(1-x);cam.top=size*y;cam.bottom=-size*(1-y);cam.updateProjectionMatrix();
 const vec=new V(si*Math.cos(elv),Math.sin(elv),co*Math.cos(elv));cam.position.copy(target).addScaledVector(vec,740);cam.lookAt(target);
 spark.position.copy(target).addScaledVector(vec,-510);spark.quaternion.copy(cam.quaternion);spark.scale.setScalar(Math.max(span,size)*.43);spark.material.opacity=.72-focus*.38;
 guides.visible=focus<.08&&v<.945;highlight.visible=v<.88;core.rotation.y=now*.001;highlight.position.set(-R*si,-1,-R*co);
 for(let i=0;i<54;i++){
 const {node,art,marker}=nodes[i],d=Math.min(mod(i-index),mod(index-i));
 node.visible=(v<.25||d<Math.max(2.3,28*(1-v)))&&(focus<.95||d<.5);
 const detail=d<2.65;
 if(detail&&node.visible&&!nodes[i].ready){miniTerrain(art,i+1);nodes[i].ready=true}
 art.visible=detail;marker.visible=!detail;
 }
 const backdrop=focus===1&&!theatre.deck.moving&&!theatre.effects?[W,H,span,index,lvl,theatre.deck.active.key,!!theatre.deck.active.court?.visible].join('/'):null;
 if(renderer instanceof Painter)renderer.render(scene,cam,backdrop);
 else renderer.render(scene,cam);
 }
 function nearest(x,y){
 let found=-1,min=Infinity;cam.updateMatrixWorld();
 for(let i=0;i<54;i++){
 let {node}=nodes[i];if(!node.visible)continue;
 let pt=node.position.clone().project(cam),dx=(pt.x+1)*W/2-x,dy=(1-pt.y)*H/2-y,dist=Math.hypot(dx,dy);
 if(dist<min){min=dist;found=i}
 }
 return [found,min]
 }
 function pickSlice(pid,x,y){
 const deck=decks[pid];if(!deck)return null;
 const hit=new V(x/W*2-1,1-y/H*2,-1).unproject(cam),ray=new V(0,0,-1).applyQuaternion(cam.quaternion);
 hit.addScaledVector(ray,((deck.kit ? .22 : 0)-hit.y)/ray.y);
 const pt=deck.turn.worldToLocal(hit);if(Math.hypot(pt.x,pt.z)>(deck.kit?4.25:shore(Math.atan2(pt.x,pt.z),pid+1)+.31))return null;
 const a=Math.atan2(pt.x,pt.z)+(deck.kit?pi:0);
 return deck.parts.find(k=>Math.abs(delta(k.angle,a))<=k.width/2)?.i??null
 }
 function dispose(){observer.disconnect();renderer.dispose?.();renderer.domElement.remove()}
 return {dispose,draw,nearest,theatre,nodes,decks,pickSlice}
}
