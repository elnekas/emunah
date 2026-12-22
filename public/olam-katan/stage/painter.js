// Same orthographic camera and mesh graph on browsers without WebGL.
import {P as Matrix,M as Vector,R as Color} from '../runtime/part-6WPW2R7B.js';
const pages=new WeakMap();
function swatch(tex){
 if(pages.has(tex))return pages.get(tex);
 const {width,height}=tex.image;
 const c=document.createElement('canvas');c.width=width;c.height=height;
 const ctx=c.getContext('2d');ctx.drawImage(tex.image,0,0);
 const page={width,height,data:ctx.getImageData(0,0,width,height).data};
 pages.set(tex,page);return page
}
export class Painter {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.r=1}
 setPixelRatio(r){this.r=Math.min(1.5,r)}
 setSize(w,h){this.w=w;this.h=h;const c=this.domElement;c.width=w*this.r;c.height=h*this.r;c.style.width=w+'px';c.style.height=h+'px';this.ctx.scale(this.r,this.r);
 this.cached=null;this.frame=this.ctx.createImageData(c.width,c.height);this.rgb=new Uint32Array(this.frame.data.buffer);
 this.depth=new Float32Array(this.rgb.length)
 }
 // Interpolate camera depth per pixel. A center-depth triangle sort can hide doors, seams and paths.
 triangle(x,y,z,b,d,v,e,f,q,area,hex,page,uv,A,B,C){
 const W=this.frame.width,H=this.frame.height,r=this.r,depth=this.depth,rgb=this.rgb;
 let startX=Math.max(0,Math.floor(Math.min(x,b,e)*r)),endX=Math.min(W,Math.ceil(Math.max(x,b,e)*r));
 let startY=Math.max(0,Math.floor(Math.min(y,d,f)*r)),endY=Math.min(H,Math.ceil(Math.max(y,d,f)*r));
 if(startX>=endX||startY>=endY)return;
 const ix=(y-f)/r,iy=(e-x)/r,jx=(d-y)/r,jy=(x-b)/r;
 const U=(v-z)/area,V=(q-z)/area;
 const rgba=0xff000000|((hex&255)<<16)|(hex&65280)|(hex>>>16);
 let x0,y0,dx1,dy1,dx2,dy2,mr,mg,mb;
 if(page){
  x0=uv.getX(A)*page.width;y0=uv.getY(A)*page.height;
  dx1=(uv.getX(B)*page.width-x0)/area;dy1=(uv.getY(B)*page.height-y0)/area;
  dx2=(uv.getX(C)*page.width-x0)/area;dy2=(uv.getY(C)*page.height-y0)/area;
  mr=(hex>>>16)/255;mg=((hex>>>8)&255)/255;mb=(hex&255)/255
 }
 for(let row=startY;row<endY;row++){
  const a=startX+.5-x*r,t=row+.5-y*r;
  let i=ix*a+iy*t,j=jx*a+jy*t;
  for(let k=row*W+startX,end=row*W+endX;k<end;k++,i+=ix,j+=jx){
   if(i<0||j<0||i+j>area)continue;
   let near=z+U*i+V*j;
   if(near<depth[k]){
    depth[k]=near;
    if(!page)rgb[k]=rgba;
    else{
     const p=4*(((x0+i*dx1+j*dx2)|0)+page.width*((y0+i*dy1+j*dy2)|0)),data=page.data;
     rgb[k]=0xff000000|((data[p+2]*mb)<<16)|((data[p+1]*mg)<<8)|(data[p]*mr)
    }
   }
  }
 }
 }
 render(scene,camera,backdrop){
 const c=this.ctx,w=this.w,h=this.h;scene.updateMatrixWorld();camera.updateMatrixWorld();
 const proj=new Matrix().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),all=[],ink=new Color(),tmp=new Vector();
 // Once the camera settles, keep the opaque painted scenery and redraw just the puppets.
 const reuse=backdrop&&backdrop===this.cached;
 if(!reuse){this.depth.fill(Infinity);this.rgb.fill(0)}
 this.cached=backdrop;
 scene.traverseVisible(m=>{
 if(!m.isMesh&&!m.isPoints||!m.material?.visible)return;
 const g=m.geometry,a=g.attributes?.position;if(!a)return;
 const mat=m.material;
 if(reuse&&!(mat.map&&a.count===4))return;
 const M=new Matrix().multiplyMatrices(proj,m.matrixWorld).elements;
 if(!g.boundingSphere)g.computeBoundingSphere();
 const bound=g.boundingSphere,rad=bound.radius*m.matrixWorld.getMaxScaleOnAxis()*w/(camera.right-camera.left);
 const mid=tmp.copy(bound.center).applyMatrix4(m.matrixWorld).applyMatrix4(proj);
 if(!m.isPoints&&(rad<.58||Math.abs(mid.x)>1+2*rad/w||Math.abs(mid.y)>1+2*rad/h))return;
 const px=[],py=[],pz=[];
 for(let j=0;j<a.count;j++){
 const x=a.getX(j),y=a.getY(j),z=a.getZ(j);px[j]=w*.5*(1+M[0]*x+M[4]*y+M[8]*z+M[12]);py[j]=h*.5*(1-M[1]*x-M[5]*y-M[9]*z-M[13]);pz[j]=M[2]*x+M[6]*y+M[10]*z+M[14]
 }
 if(m.isPoints){
 for(let i=0;i<a.count;i++){const x=Math.floor(px[i]*this.r),y=Math.floor(py[i]*this.r);
 if(x<0||x>=this.frame.width-1||y<0||y>=this.frame.height-1)continue;
 const k=x+y*this.frame.width;
 if(this.depth[k]===Infinity)this.rgb[k]=this.rgb[k+1]=this.rgb[k+this.frame.width]=0x82a6dff9
 }return}
 if(mat.map&&a.count===4){
 const uv=g.attributes.uv,im=mat.map.image;
 // Keep ground shadows on the front of the island from projecting through the ridge.
 const sx=Math.floor((px[0]+px[3])*this.r/2),sy=Math.floor((py[0]+py[3])*this.r/2);
 if(sx>=0&&sx<this.frame.width&&sy>=0&&sy<this.frame.height&&this.depth[sy*this.frame.width+sx]<mid.z-.00036)return;
 let x=uv.getX(0),y=uv.getY(0),fw=uv.getX(1)-x,fh=y-uv.getY(2);
 all.push({z:mid.z-(m.renderOrder>0?.0006:.00006),paint(){
 c.save();c.globalAlpha=mat.opacity;c.transform(px[1]-px[0],py[1]-py[0],px[2]-px[0],py[2]-py[0],px[0],py[0]);
 if(fw<0){c.translate(1,0);c.scale(-1,1);x+=fw;fw=-fw}
 c.drawImage(im,x*im.width,(1-y)*im.height,fw*im.width,fh*im.height,0,0,1,1);c.restore()
 }});return
 }
 const page=mat.map&&a.count>4&&g.attributes.uv?swatch(mat.map):null;
 const arr=g.index?.array,sz=arr?.length||a.count,col=g.attributes.color;
 for(let j=0;j<sz;j+=3){
 const u=arr?arr[j]:j;
 let v=arr?arr[j+1]:j+1,q=arr?arr[j+2]:j+2;
 if(mat.side===2&&(px[q]-px[u])*(py[v]-py[u])<(px[v]-px[u])*(py[q]-py[u])){const tmp=v;v=q;q=tmp}
 if((px[u]<0&&px[v]<0&&px[q]<0)||(px[u]>w&&px[v]>w&&px[q]>w)||(py[u]<0&&py[v]<0&&py[q]<0)||(py[u]>h&&py[v]>h&&py[q]>h))continue;
 const x=px[u],y=py[u],b=px[v],d=py[v],e=px[q],f=py[q],area=(e-x)*(d-y)-(b-x)*(f-y);
 if(area<.09||!isFinite(area))continue;
 if(col&&mat.isMeshBasicMaterial)ink.setRGB((col.getX(u)+col.getX(v)+col.getX(q))/3,(col.getY(u)+col.getY(v)+col.getY(q))/3,(col.getZ(u)+col.getZ(v)+col.getZ(q))/3).multiply(mat.color);
 else if(col)ink.fromBufferAttribute(col,u).multiply(mat.color);else if(mat.map)ink.set('#ffdfa3');else if(mat.color)ink.copy(mat.color);else ink.set('#68acb0');
 const dz=(pz[v]-pz[u])*1100*w/(camera.right-camera.left),dz2=(pz[q]-pz[u])*1100*w/(camera.right-camera.left);
 let nx=((d-y)*dz2-(f-y)*dz),ny=((e-x)*dz-(b-x)*dz2),light=(.48*nx+.69*ny+.54*area)/Math.hypot(nx,ny,area);
 ink.multiplyScalar(mat.isMeshBasicMaterial?1:.62+.60*light);
 this.triangle(x,y,pz[u],b,d,pz[v],e,f,pz[q],area,ink.getHex(),page,g.attributes.uv,u,v,q)
 }
 });
 c.putImageData(this.frame,0,0);
 all.sort((a,b)=>b.z-a.z);
 for(const t of all)t.paint()
 }
}
