// Run from the model directory with node compile.mjs. Only the finished GLB ships.
import {illuminated} from '../../public/olam-katan/stage/illuminated.js';
import fs from 'node:fs';
import {bake} from './surface.mjs';
const kit=JSON.parse(fs.readFileSync('../../public/olam-katan/stage/kit/vayeshev_stage_sectors.json'));
const {meshes}=illuminated(kit,true);
const {min,max,cos,sin,sqrt,abs,PI,floor,hypot}=Math;
const flat=meshes.flatMap(o=>Array.from(o.geometry.attributes.position.array));
const size=640,depth=new Float32Array(size*size),n=flat.length/3;
const px=new Float32Array(n),py=new Float32Array(n),pz=new Float32Array(n);
const occ=new Float32Array(n),sun=new Float32Array(n);
// Depth sampled across the sky hemisphere with a small bias to avoid self-shadowing.
function exposure(phi,elev,result,amount){
 const ca=cos(phi),sa=sin(phi),ce=cos(elev),se=sin(elev),k=size/11.4;
 depth.fill(-100);
 for(let i=0;i<n;i++){
  let x=flat[3*i],y=flat[3*i+1],z=flat[3*i+2],r=sa*x+ca*z;
  px[i]=(ca*x-sa*z)*k+size/2;py[i]=(y*ce-r*se)*k+size/2;pz[i]=r*ce+y*se
 }
 for(let i=0;i<n;i+=3){
  const x=px[i],y=py[i],a=px[i+1],b=py[i+1],c=px[i+2],d=py[i+2],det=(a-x)*(d-y)-(c-x)*(b-y);
  if(abs(det)<.03)continue;
  const X=min(size-1,max(x,a,c)),Y=min(size-1,max(y,b,d)),x0=max(0,Math.ceil(min(x,a,c))),y0=max(0,Math.ceil(min(y,b,d)));
  for(let l=y0;l<=Y;l++)for(let j=x0;j<=X;j++){
   const u=((j-x)*(d-y)-(l-y)*(c-x))/det,v=((l-y)*(a-x)-(j-x)*(b-y))/det;
   if(u>=0&&v>=0&&u+v<=1){const t=j+l*size;depth[t]=max(depth[t],pz[i]*(1-u-v)+pz[i+1]*u+pz[i+2]*v)}
  }
 }
 for(let i=0;i<n;i++){
  const j=Math.round(px[i])+size*Math.round(py[i]),dz=depth[j]-pz[i];
  if(dz>.024)result[i]+=amount*min(1,(dz-.024)/.075)
 }
}
for(let i=0;i<44;i++)exposure(i*2.39996,Math.asin((i+.5)/44),occ,1/44);
for(let j=0;j<12;j++)exposure(-.46+.23*sin(j*2.4),.92+.15*cos(j*2.4),sun,1/12);
const schema={asset:{version:'2.0',generator:'Olam Katan • Vayeshev atelier'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],images:[],textures:[],buffers:[],bufferViews:[],accessors:[],materials:[],extensionsUsed:['KHR_materials_unlit']};
let parts=[],len=0;
function chunk(buf,target){
 const v={buffer:0,byteOffset:len,byteLength:buf.length};if(target)v.target=target;
 parts.push(buf);len+=buf.length;
 if(len%4){let pad=4-len%4;parts.push(Buffer.alloc(pad));len+=pad}
 return schema.bufferViews.push(v)-1
}
function data(arr,num){
 const floats=arr instanceof Float32Array;
 const obj={bufferView:chunk(Buffer.from(arr.buffer),34962),componentType:floats?5126:5121,count:arr.length/num,type:'VEC'+num};
 if(!floats)obj.normalized=true;
 if(num===3){
  obj.min=[99,99,99];obj.max=[-99,-99,-99];
  for(let i=0;i<arr.length;i++){obj.min[i%3]=min(obj.min[i%3],arr[i]);obj.max[i%3]=max(obj.max[i%3],arr[i])}
 }
 return schema.accessors.push(obj)-1
}
for(const [i,key] of ['stone','leaves','terrain','trim'].entries()){
 const pbr={metallicFactor:0,roughnessFactor:1};
 if(i<3){
  schema.images.push({name:key,bufferView:chunk(i===2?bake():fs.readFileSync(key+'.jpg')),mimeType:'image/jpeg'});
  schema.textures.push({source:i});pbr.baseColorTexture={index:i}
 }
 schema.materials.push({name:key,pbrMetallicRoughness:pbr,doubleSided:true,extensions:{KHR_materials_unlit:{}}})
}
const palette={
 cliff:[0,0,0,[.37,.18,.09]],bank:[0,0,0,[.4,.24,.14]],
 grass:[0,1,0,[.31,.44,.10]],sand:[0,0,1,[.83,.55,.28]],
 stone:[0,1,1,[.80,.53,.26]],leaf:[1,0,0,[.19,.34,.05]],
 wood:[1,1,0,[.32,.125,.051]],cloth:[1,0,1,[.67,.27,.096]],
 water:[1,1,1,[.07,.43,.49]],plain:[3,0,0,[1,1,1]]
};
const reflect=x=>1-abs(((x%2+2)%2)-1);
let offset=0;
for(let [idx,o] of meshes.entries()){
 const {position,color}=o.geometry.attributes,labels=o.userData.labels;
 const buckets=[0,1,2,3].map(()=>({pos:[],rgb:[],uv:[]}));
 const bearing=idx>0&&idx<7?kit.slices[idx-1].stage_rotate_y_deg*PI/180+PI:25*PI/180;
 const local=(x,y,z,t)=>[x*cos(t)-z*sin(t),y,x*sin(t)+z*cos(t)];
 for(let i=0;i<position.count;i+=3){
  const tag=labels[i/3], [page,tx,ty,base]=palette[tag],groundTile=idx===0&&['grass','bank','sand'].includes(tag),bucket=buckets[groundTile?2:page];
  const vs=[0,1,2].map(j=>[position.getX(i+j),position.getY(i+j),position.getZ(i+j)]);
  const [[x,y,z],[a,b,c],[d,e,f]]=vs.map(p=>local(...p,bearing));
  const nx=(b-y)*(f-z)-(c-z)*(e-y),ny=(c-z)*(d-x)-(a-x)*(f-z),nz=(a-x)*(e-y)-(b-y)*(d-x);
  const vertical=abs(ny)>max(abs(nx),abs(nz));
  const east=abs(nx)>abs(nz);
  let scale=tag==='leaf'?.83:tag==='wood'?.66:1.52;
  for(let j=0;j<3;j++){
   const at=offset+i+j,world=vs[j],[X,Y,Z]=local(...world,bearing);
   let U=(vertical||!east?X:Z)/scale+.47,V=(vertical?Z:-Y)/scale+.97;
   if(tag==='sand'||tag==='grass'){U=X/3.14+.532;V=Z/3.14+.33}
   if(tag==='bank'){U=(east?Z:X)/.99;V=-Y/.928}
   if(tag==='cliff'){U=Math.atan2(X,Z)*4/PI;V=(.28-Y)/3.1}
   if(tag==='leaf'){U=(X-.44*Z)/scale;V=(-Y+.25*Z)/scale}
   if(tag==='water'){U=(X+1.03)/2.25;V=(Z+3.71)/1.45}
   if(tag==='cloth'){U=east?(Z+3.52)/.948:(X+.68)/1.28;V=.977-(Y-.69)*1.51}
   bucket.pos.push(...world);if(groundTile)bucket.uv.push(.5+X/8.8,.5+Z/8.8);else bucket.uv.push((tx+.012+.976*reflect(U))*.5,(ty+.012+.976*reflect(V))*.5);
   const shadow=occ[at],sunshade=sun[at],source=[color.getX(i+j),color.getY(i+j),color.getZ(i+j)];
   const ground=tag==='grass'||tag==='sand';
   let factor=(1-shadow*(ground?.58:.43))*(1-sunshade*(ground?.38:.23));
   if(tag==='cliff')factor*=.86+.22*min(1,max(0,Y*.36+1));
   for(let ch=0;ch<3;ch++){
    let light=source[ch]/base[ch];
    if(tag==='leaf')light=min(1.27,.32+.87*light);
    else if(tag==='grass')light=.18+light*.76;
    else if(tag==='sand')light=.16+.83*light;
    else if(tag==='cloth')light=.25+.78*light;
    else if(tag==='cliff')light=[.22,.24,.28][ch]+.76*light;
    else if(tag==='wood')light=.27+.74*light;
    if(tag==='water')light=.39+.65*light;
    if(groundTile){
     const avg=source[0]+source[1]+source[2];
     light=.85+.145*min(avg,1.05);
     if(tag==='bank')light*=.86;
    }
    const warm=ch===2?(.91+.24*shadow):ch===0?(1-.106*shadow):1;
    bucket.rgb.push(Math.round(max(0,min(1,light*factor*warm))*255))
   }
   bucket.rgb.push(255)
  }
 }
 offset+=position.count;
 const primitives=[];
 for(let [material,b] of buckets.entries()){
  if(!b.pos.length)continue;
  const attributes={POSITION:data(new Float32Array(b.pos),3),COLOR_0:data(new Uint8Array(b.rgb),4)};
  if(material<3)attributes.TEXCOORD_0=data(new Float32Array(b.uv),2);
  primitives.push({attributes,material})
 }
 schema.scenes[0].nodes.push(idx);schema.meshes.push({name:o.name,primitives});
 schema.nodes.push({mesh:idx,name:o.name,...(idx>0&&idx<7?{extras:kit.slices[idx-1]}:{})})
}
schema.buffers.push({byteLength:len});
let json=JSON.stringify(schema);while(Buffer.byteLength(json)%4)json+=' ';
const j=Buffer.from(json),u32=xs=>Buffer.from(new Uint32Array(xs).buffer);
fs.writeFileSync('../../public/olam-katan/stage/kit/Vayeshev.glb',Buffer.concat([u32([0x46546c67,2,28+j.length+len,j.length,0x4e4f534a]),j,u32([len,0x004e4942]),...parts]));
console.log(n/3,'triangles,',len,'bytes;',schema.meshes.map(x=>x.name))
