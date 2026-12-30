import {media} from './media.js';
import {K as Texture,F as SRGB,V as Geometry,U as Attr,W as Mesh,T as Basic,R as Color,o as Both,_ as Group} from '../runtime/part-6WPW2R7B.js';

const storyLayout={
 "slices": [
  {
   "index": 1,
   "name": "Hebron Meadow & Sheaves",
   "id": "hebron",
   "actor_ground_anchor": [
    -1.515,
    0.396,
    -1.061
   ]
  },
  {
   "index": 2,
   "name": "Shechem & Dotan Dry Pit",
   "id": "dotan",
   "actor_ground_anchor": [
    0.161,
    0.077,
    -1.843
   ]
  },
  {
   "index": 3,
   "name": "Adullam & Enaim Crossroads",
   "id": "enaim",
   "actor_ground_anchor": [
    1.677,
    0.223,
    -0.782
   ]
  },
  {
   "index": 4,
   "name": "Caravan Desert & Nile Bridge",
   "id": "nile",
   "actor_ground_anchor": [
    1.515,
    0.461,
    1.061
   ]
  },
  {
   "index": 5,
   "name": "Potiphar's Egyptian Estate",
   "id": "potiphar",
   "actor_ground_anchor": [
    -0.161,
    0.221,
    1.843
   ]
  },
  {
   "index": 6,
   "name": "Beit HaSohar Royal Prison",
   "id": "prison",
   "actor_ground_anchor": [
    -1.677,
    0.22,
    0.782
   ]
  }
 ]
};
export async function readKit(painted=false,modelOverride=null){
 const instinct=painted==='story',detailed=instinct||painted==='legacy';
 const asset=instinct?'Instinct.glb':detailed?'Vayeshev.glb':'vayeshev_rotating_stage.glb';
 const [model,layout]=await Promise.all([asset,'vayeshev_stage_sectors.json'].map(async path=>{
  if(instinct&&path.endsWith('.json'))return storyLayout;
  const r=await fetch(path.endsWith('.glb')&&modelOverride?modelOverride:media('./kit/'+path));if(!r.ok)throw Error(path);return path.endsWith('glb')?r.arrayBuffer():r.json()
 }));
 const n=new DataView(model).getUint32(12,true);
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(model,20,n)));
 function read(index,type,size){
  const a=meta.accessors[index],v=meta.bufferViews[a.bufferView];
  return new type(model,28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*size)
 }
 const maps=await Promise.all((meta.images||[]).map(async image=>{
   if(typeof Image==='undefined')return null;
   const v=meta.bufferViews[image.bufferView],start=28+n+(v.byteOffset||0);
   const src=URL.createObjectURL(new Blob([model.slice(start,start+v.byteLength)],{type:image.mimeType}));
   try{
    const im=new Image();im.src=src;await im.decode();
    const tex=new Texture(im);tex.flipY=false;tex.colorSpace=SRGB;tex.anisotropy=4;tex.needsUpdate=true;return tex
   }finally{URL.revokeObjectURL(src)}
 }));
 // Blender preserves part names but can reorder nodes on export.
 const nodes=instinct?['Vayeshev_Island_Terrain',...layout.slices.map(s=>'Slice_'+String(s.index).padStart(2,'0')+'_'),'Island_Roots_And_Shards'].map(prefix=>{
  const found=meta.nodes.filter(n=>n.name.startsWith(prefix));
  if(found.length!==1)throw Error('Stage node '+prefix);
  return found[0]
 }):meta.nodes;
 const meshes=nodes.map(node=>{
  if(detailed){
   const part=new Group();part.name=node.name;
   for(const p of meta.meshes[node.mesh].primitives){
    const g=new Geometry(),a=p.attributes;
    g.setAttribute('position',new Attr(read(a.POSITION,Float32Array,3),3));
    if(instinct){
     const indices=read(p.indices,Uint16Array,1);
     const rgb=read(a.COLOR_0,Float32Array,3),normal=read(a.NORMAL,Float32Array,3);
     // Warm side light travels with the turntable. Preserve Blender's linear pigment.
     for(let j=0;j<rgb.length;j+=3){
      const light=.71+.44*Math.max(0,-.48*normal[j]+.8*normal[j+1]+.36*normal[j+2]);
      for(let c=0;c<3;c++)rgb[j+c]*=light
     }
     g.setIndex(new Attr(indices,1));g.setAttribute('color',new Attr(rgb,3))
    }else g.setAttribute('color',new Attr(read(a.COLOR_0,Uint8Array,4),4,true));
    if(a.TEXCOORD_0!=null)g.setAttribute('uv',new Attr(read(a.TEXCOORD_0,Float32Array,2),2));
    const mat=new Basic({vertexColors:true,side:Both,map:maps[meta.materials[p.material].pbrMetallicRoughness.baseColorTexture?.index]||null,toneMapped:false});
    if(p.material===(instinct?1:2))part.userData.surface=g;part.add(new Mesh(g,mat))
   }
   return part
  }
  const p=meta.meshes[node.mesh].primitives[0],geo=new Geometry();
  const bytes=read(p.attributes.COLOR_0,Uint8Array,4),rgb=new Float32Array(bytes.length*.75),ink=new Color();
  for(let i=0;i<bytes.length;i+=4)ink.setRGB(bytes[i]/255,bytes[i+1]/255,bytes[i+2]/255).convertSRGBToLinear().toArray(rgb,i*.75);
  geo.setIndex(new Attr(read(p.indices,Uint32Array,1),1));
  geo.setAttribute('position',new Attr(read(p.attributes.POSITION,Float32Array,3),3));
  geo.setAttribute('color',new Attr(rgb,3));
  const mesh=new Mesh(geo,new Basic({vertexColors:true,side:Both,toneMapped:false}));
  mesh.name=node.name;return mesh
 });
 if(meshes.length!==8||layout.slices.length!==6)throw Error('Unexpected stage layout');
 // Find the upper surface at each foot, independent of the position of the rotating island.
 const geo=detailed?meshes[0].userData.surface:meshes[0].geometry;
 const ids=geo.index?.array??Uint32Array.from({length:geo.attributes.position.count},(_,j)=>j),xyz=geo.attributes.position.array,faces=[];
 for(let j=0;j<ids.length;j+=3){
  const a=ids[j]*3,b=ids[j+1]*3,c=ids[j+2]*3;
  const x=xyz[a],y=xyz[a+1],z=xyz[a+2],bx=xyz[b]-x,bz=xyz[b+2]-z,cx=xyz[c]-x,cz=xyz[c+2]-z,d=bx*cz-cx*bz;
  if(detailed?Math.abs(d)>.000001:d<-.000001)faces.push([x,z,bx,bz,cx,cz,d,y,xyz[b+1]-y,xyz[c+1]-y])
 }
 // Bin projected ground triangles once so a walking sprite only checks its local patch.
 const grid=new Map(),cell=v=>Math.floor(v*5);
 for(const face of faces){
  const [x,z,bx,bz,cx,cz]=face;
  for(let u=cell(x+Math.min(0,bx,cx));u<=cell(x+Math.max(0,bx,cx));u++)
  for(let v=cell(z+Math.min(0,bz,cz));v<=cell(z+Math.max(0,bz,cz));v++){
   const key=u*128+v;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(face)
  }
 }
 function height(x,z){
  let h=-Infinity;
  for(const [X,Z,bx,bz,cx,cz,d,y,by,cy] of grid.get(cell(x)*128+cell(z))||[]){
   const u=((x-X)*cz-(z-Z)*cx)/d,v=(bx*(z-Z)-bz*(x-X))/d;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)h=Math.max(h,y+u*by+v*cy)
  }
  return isFinite(h)?h:.22
 }
 const art=painted===true?(await import('./illuminated.js')).illuminated(layout):null;
 const stage=art?.meshes??meshes;
 const floor=art?.height??height;
 return assemble(layout,stage,floor,painted)
}

export async function sculpt(){
 const names=['Hebron Meadow & Sheaves','Shechem & Dotan Dry Pit','Adullam & Enaim Crossroads','Caravan Desert & Nile Bridge','Potiphar’s Egyptian Estate','Beit HaSohar Royal Prison'];
 const slices=['hebron','dotan','enaim','nile','potiphar','prison'].map((id,i)=>{
   const bearing=(-125-i*60)*Math.PI/180;
   return {id,name:names[i],actor_ground_anchor:[Math.sin(bearing),0,Math.cos(bearing)]}
 });
 const {meshes,height}=(await import('./illuminated.js')).illuminated({slices},true);
 return assemble({slices},meshes,height,'sculpt')
}

function assemble(layout,stage,floor,painted){
 const instinct=painted==='story';
 const size=.36;
 function install(turn){
  turn.add(...stage);
  return layout.slices.map(({id,name,actor_ground_anchor:[x,,z]},i)=>{
   // Place the chosen scenery upstage. The doors and the prison bars face inward.
   const angle=Math.atan2(x,z)+Math.PI,co=Math.cos(angle),si=Math.sin(angle);
   const plot=new Group(),apron=new Group(),cache=new Map();
   plot.rotation.y=angle;turn.add(plot);plot.add(apron);
   apron.position.z=instinct?-({hebron:1.49,dotan:1.54,enaim:1.52,nile:1.32,potiphar:1.44,prison:1.40})[id]:-1.63;apron.scale.setScalar(size);
   function groundAt(x,z){
    const key=x+'/'+z;if(cache.has(key))return cache.get(key);
    const X=x*size,Z=apron.position.z+z*size;
    const y=floor(co*X+si*Z,co*Z-si*X)/size;
    if(cache.size<512)cache.set(key,y);
    return y
   }
   return {key:id,label:name,i,angle,width:Math.PI/3,plot,apron,mesh:stage[i+1],groundAt}
  })
 }
 return {install,ground:stage[0],size,painted}
}

export function stageCue(i,f){
 const {location,b,progress:p}=f;
 switch(i){
  case 1: f.location='hebron';break;
  case 2: f.location=location==='home'?'hebron':'dotan';break;
  case 3: f.location=location==='home'?'hebron':location==='egypt'?'nile':'dotan';
   if(b.id==='stripped-and-cast')for(const o of f.cast){
    if(o.asset.startsWith('yosef')){const t=Math.min(1,Math.max(0,(p-.26)/.23));o.x*=1-t;o.z=.52-3.31*t*t*(3-2*t)}
   }
   break;
  case 4: f.location='enaim';break;
  case 5: f.location=b.id==='arrival'&&p<.30?'nile':'potiphar';break;
  case 6: f.location=location==='prison'?'prison':'potiphar';break;
  case 7: f.royal=location==='court';f.location=f.royal?'potiphar':'prison';break
 }
 return f
}
