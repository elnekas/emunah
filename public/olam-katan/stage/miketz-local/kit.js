import { K as Texture, F as SRGB, V as Geometry, U as Attr, W as Mesh,
 T as Basic, o as Both } from '../../runtime/part-6WPW2R7B.js';

// The private relief export, not the Vayeshev or unrelieved GLB.
export const modelUrl = new URL('./miketz-relief.glb', import.meta.url);
const names = ['Miketz_Island_Terrain', 'Miketz_Broken_Cliff', 'Miketz_Roots_And_Shards',
 'Egypt_Nile_Water', 'Set_01_Egypt_Court_Granaries_And_Nile', 'Set_02_Canaan_Yaakov_Camp'];
export const sectors = Object.freeze([
 Object.freeze({ key: 'egypt', anchor: Object.freeze([1.48, .23]), angle: 18 * Math.PI / 180, node: names[4], study: Object.freeze([[-2,1.7],[-.78,1.7],[.78,1.7]].map(Object.freeze)) }),
 Object.freeze({ key: 'canaan', anchor: Object.freeze([-1.48, -.23]), angle: -35 * Math.PI / 180, node: names[5], study: Object.freeze([[-2,3.2],[.78,1.45],[2,1.7]].map(Object.freeze)) }),
]);

// Intentionally narrow: only the exact baked, embedded export is supported.
export function readRelief(bytes) {
 const v = new DataView(bytes);
 if (v.byteLength < 28 || v.getUint32(0,true) !== 0x46546c67 || v.getUint32(4,true) !== 2 || v.getUint32(8,true) !== v.byteLength) throw Error('Invalid Miketz GLB header');
 const jsonLen = v.getUint32(12,true), start = 28 + jsonLen;
 if (start > bytes.byteLength || v.getUint32(16,true) !== 0x4e4f534a || v.getUint32(start-4,true) !== 0x004e4942 || start+v.getUint32(start-8,true)!==bytes.byteLength) throw Error('Invalid Miketz GLB chunks');
 const m = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsonLen)));
 const roots = m.scenes[m.scene].nodes;
 if (m.buffers.length!==1 || m.buffers[0].uri || (m.extensionsRequired||[]).length || roots.length!==names.length) throw Error('Unexpected Miketz scene layout');
 function view(i) {
  const b=m.bufferViews[i], at=start+(b.byteOffset||0);
  if (b.buffer!==0 || b.byteStride || at<start || at+b.byteLength>bytes.byteLength) throw Error('Unsupported Miketz buffer layout');
  return [at,b.byteLength];
 }
 const types={5123:Uint16Array,5126:Float32Array}, dims={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 function read(i) {
  const a=m.accessors[i], [at,len]=view(a.bufferView), Typed=types[a.componentType], dim=dims[a.type], offset=a.byteOffset||0;
  if (!Typed||!dim||a.sparse||offset<0||offset+a.count*dim*Typed.BYTES_PER_ELEMENT>len) throw Error('Unsupported Miketz accessor');
  return {data:new Typed(bytes,at+offset,a.count*dim),dim,normalized:!!a.normalized,count:a.count};
 }
 const parts=names.map(name=>{
  const matches=roots.map(i=>m.nodes[i]).filter(n=>n.name===name);
  if (matches.length!==1 || ['translation','matrix','rotation','scale','children'].some(k=>k in matches[0])) throw Error(`Miketz asset mismatch: ${name}`);
  const prim=m.meshes[matches[0].mesh].primitives;
  if(prim.length!==1 || (prim[0].mode??4)!==4) throw Error('Unsupported Miketz primitives');
  const {attributes:a,indices:i,material}=prim[0], positions=read(a.POSITION), normals=read(a.NORMAL), ink=read(a.COLOR_0), idx=read(i);
  const rgb=new Float32Array(positions.count*3);
  if(positions.dim!==3||normals.dim!==3||normals.count!==positions.count||ink.count!==positions.count||idx.dim!==1||!(idx.data instanceof Uint16Array)||idx.count%3) throw Error('Miketz geometry attributes mismatch');
  const limit=ink.normalized&&ink.data instanceof Uint16Array?65535:1;
  if(ink.dim!==3&&ink.dim!==4)throw Error('Miketz pigment format');
  for(let i=0;i<positions.count;i++){
   const k=i*3, light=.73+.39*Math.max(0,-.44*normals.data[k]+.81*normals.data[k+1]+.38*normals.data[k+2]);
   for(let c=0;c<3;c++)rgb[k+c]=ink.data[i*ink.dim+c]*light/limit;
  }
  const uv=a.TEXCOORD_0===undefined?null:read(a.TEXCOORD_0);
  const texture=m.materials[material].pbrMetallicRoughness.baseColorTexture?.index;
  let image=null;
  if(texture!=null){const img=m.images[m.textures[texture].source],[at,len]=view(img.bufferView);if(img.mimeType!=='image/png'||img.uri||!uv)throw Error('Miketz embedded paint mismatch');image=new Uint8Array(bytes,at,len)}
  return {name,positions:positions.data,indices:idx.data,colors:rgb,uv:uv?.data,image};
 });
 return {parts, ground:makeGround(parts[0])};
}

function makeGround({positions:p,indices}) {
 const grid=new Map(),cell=v=>Math.floor(v*4),key=(x,z)=>`${x}:${z}`;
 for(let k=0;k<indices.length;k+=3){
  const a=indices[k]*3,b=indices[k+1]*3,c=indices[k+2]*3,x=p[a],y=p[a+1],z=p[a+2];
  const ux=p[b]-x,vx=p[c]-x,uz=p[b+2]-z,vz=p[c+2]-z,d=ux*vz-vx*uz;
  if(Math.abs(d)<1e-7)continue;
  const face=[x,y,z,ux,vx,uz,vz,d,p[b+1]-y,p[c+1]-y];
  for(let i=cell(Math.min(x,p[b],p[c]));i<=cell(Math.max(x,p[b],p[c]));i++)for(let j=cell(Math.min(z,p[b+2],p[c+2]));j<=cell(Math.max(z,p[b+2],p[c+2]));j++){
   const id=key(i,j);if(!grid.has(id))grid.set(id,[]);grid.get(id).push(face);
  }
 }
 return (x,z)=>{
  let floor=null;
  for(const [a,y,b,ux,vx,uz,vz,d,uy,vy] of grid.get(key(cell(x),cell(z)))||[]){
   const u=((x-a)*vz-(z-b)*vx)/d,v=(ux*(z-b)-uz*(x-a))/d;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001){const h=y+u*uy+v*vy;floor=floor===null?h:Math.max(floor,h)}
  }
  return floor; // no nominal height masking a missing surface
 };
}

export function facingGround(ground,angle,x,z) {
 const sin=Math.sin(angle),cos=Math.cos(angle);
 return ground(x*cos+z*sin,z*cos-x*sin);
}

export async function loadRelief() {
 const response=await fetch(modelUrl);
 if(!response.ok)throw Error(`Miketz relief ${response.status}`);
 const {parts,ground}=readRelief(await response.arrayBuffer());
 const meshes=await Promise.all(parts.map(async part=>{
  let map=null;
  if(part.image){
   const url=URL.createObjectURL(new Blob([part.image],{type:'image/png'}));
   try{const img=new Image();img.src=url;await img.decode();map=new Texture(img);map.flipY=false;map.colorSpace=SRGB;map.anisotropy=4;map.needsUpdate=true}
   finally{URL.revokeObjectURL(url)}
  }
  const g=new Geometry();g.setAttribute('position',new Attr(part.positions,3));g.setIndex(new Attr(part.indices,1));g.setAttribute('color',new Attr(part.colors,3));
  if(part.uv)g.setAttribute('uv',new Attr(part.uv,2));
  const mesh=new Mesh(g,new Basic({vertexColors:true,map,side:Both,toneMapped:false}));mesh.name=part.name;return mesh;
 }));
 return {meshes,ground};
}
