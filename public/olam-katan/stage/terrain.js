// The set bearings are independent of the topography. A single continuous, seeded mesh
// carries all of the sets and their performance clearings around the same turning axis.
import {V as Geometry,U as Attr,W as Mesh,T as Basic,R as Color, o as Both} from '../runtime/part-6WPW2R7B.js';
import {layouts,delta} from './locations.js';
const {sin,cos,PI,hypot,abs,min,max,exp}=Math, TAU=2*PI;
const sat=x=>min(1,max(0,x)),fade=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;

const palette=new Map();
function rgb(c){if(typeof c!=='string')return c;if(!palette.has(c))palette.set(c,new Color(c).toArray());return palette.get(c)}
const stain=(c,t)=>{const [r,g,b]=rgb(c);return [r*t,g*t,b*t]};
const blend=(c,d,t)=>{const a=rgb(c),b=rgb(d);return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]};
function seed(n){let state=n*1069+1023;return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}}
export function shore(a,id){
 return 10.05+.35*sin(3*a+id)+.28*sin(5*a+1.29*id)+.20*cos(9*a-id)+.18*sin(17*a+id)+.093*cos(32*a)+.082*sin(43*a+id)
}
export function landscape(parent,id,small=false,desert=false){
 const random=seed(id),rand=(a,b)=>mix(a,b,random()),plan=layouts[id],sinai=id===18,split=id===10,full=id===9;
 const coords=[],colors=[],shadeSpots=[];
 const pick=a=>a[Math.floor(random()*a.length)];
 function face(a,b,c,color,d=color,e=color){
  coords.push(...a,...b,...c);colors.push(...rgb(color),...rgb(d),...rgb(e))
 }
 function facet(a,b,c,color,k=1){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
  const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
  const dot=(-.52*nx+.8*ny+.29*nz)/(hypot(nx,ny,nz)||1);
  face(a,b,c,stain(color,k*(.81+.42*dot)))
 }
 function solid(x,y,z,rx,ry,rz,col,sections=7,rough=.18,leaf=false){
  const offset=rand(0,TAU),rows=[],top=[x+rx*rand(-.24,.24),y+ry,z+rz*rand(-.19,.19)],bottom=[x,y-ry,z];
  for(const level of [-.45,.44]){
   const row=[];
   for(let j=0;j<sections;j++){
    const a=offset+TAU*j/sections+level*.31,m=.87+rand(-rough,rough);
    row.push([x+rx*m*sin(a),y+ry*(level+rand(-rough,rough)),z+rz*m*cos(a)])
   }rows.push(row)
  }
  for(let j=0;j<sections;j++){
   const n=(j+1)%sections,a=rows[0][j],b=rows[0][n],c=rows[1][j],d=rows[1][n];
   facet(bottom,b,a,col,leaf?.58:.76);facet(a,b,c,col,leaf?.76:.94);facet(c,b,d,col);
   facet(c,d,top,col,leaf?1.24:1.10)
  }
 }
 // Curved tapered roots, limbs and shoots.
 function limb(a,b,r,t,c,s=5){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1;
  const q=hypot(dx,dz),ux=q?dz/q:1,uz=q?-dx/q:0,vx=dy*uz/l,vy=(dz*ux-dx*uz)/l,vz=-dy*ux/l;
  const point=(p,r,i)=>{const u=r*cos(TAU*i/s),v=r*sin(TAU*i/s);return [p[0]+ux*u+vx*v,p[1]+vy*v,p[2]+uz*u+vz*v]};
  for(let j=0;j<s;j++){
   const x=point(a,r,j),y=point(a,r,j+1),z=point(b,t,j),w=point(b,t,j+1);
   facet(x,y,z,c);facet(z,y,w,c)
  }
 }
 const pool=split?[-5.33,-2.44,1.98]:[3.11,2.45,1.19];
 const poolD=(x,z)=>hypot((x-pool[0])*.90,(z-pool[1])*1.12)/pool[2];
 function biome(x,z){
  const a=Math.atan2(x,z),noise=.36*sin(1.9*x-z)+.24*cos(2.1*z+x)+.16*sin(3*x+2.9*z);
  if(small){
   if([8,47,50].includes(id))return fade(.5-.35*x+noise*.43);
   return desert?.025:.82+.12*noise
  }
  if(sinai)return .04+.095*fade(.5+noise);
  if(split)return fade(.52+(-z-.22*x+1.48*sin(.79*x)+noise)*.55);
  const d=hypot(x,z);
  return max(fade(.56+.55*(z*.5+x*.31+.96*cos(.51*x-.26*z)+noise)),fade(1.32-hypot(x+5,z+4)*.32)*.83,fade(1.98-poolD(x,z)))
 }
 function height(x,z){
  const r=hypot(x,z),a=Math.atan2(x,z),m=.18*sin(x*1.36+.41*z)+.12*cos(z*1.64-x*.29)+.14*sin(.81*x+z);
  if(small)return (id===38&&abs(x)<1.3? -3.95:0)+fade((r-6)/3)*(.15+m);
  if(sinai){
   const d=hypot(x*.89,z+1.28)+m*1.65+.27*sin(a*8);
   return max(0,6.6-d*1.32)*(.97+.064*cos(a*5))+(.39+.38*sin(2*x+z+m))*fade((7-r)/2)+(.18+m)*fade((r-8.3)/1.5)
  }
  const k=hypot(x+.53,z+.85)+m*1.33+.21*sin(3*a+.5),g=biome(x,z);
  const terraces=fade((5.05-k)/.54)*.87+fade((3.80-k)/.58)*.87+fade((2.34-k)/.53)*.92;
  const sand=(1.08+.78*cos(x*1.44+z*.95+m)+.41*sin(z*2.4-x*.26))*fade((6-k)/2);
  let h=mix(sand,terraces,g)+(.32+m)*fade((5.4-k)/1.3);
  if(full){
   // Preserve a clear, level patch under each cast. Banks rise between stages.
   const gap=min(...plan.map(s=>abs(delta(a,s.angle))/s.width*2));
   h=h*fade((5.22-r)/1.10)+fade((gap-.89)/.11)*(.45+m)*fade((r-5)/1.5)*fade((10-r)/1.4)
  }else h*=fade((5.5-r)/1.67);
  const lip=fade((r-9.44)/.59);
  h+=lip*(m+.14*cos(11*a)+.11);
  const d=poolD(x,z);
  return mix(h,-.18+.14*d,fade((1.4-d)/.56))
 }
 function shadow(x,z,r,w=r,strength=.36){shadeSpots.push([x,z,1/(r*r),1/(w*w),strength])}
 function tree(x,z,k){
  const y=height(x,z)-.08,bark=pick(['#875032','#77422b','#68422b']);
  const lean=rand(-.22,.22)*k;
  const base=[x,y,z],fork=[x+lean,y+1.12*k,z+.11*k],crown=[x+lean*.65,y+1.88*k,z];
  shadow(x,z,1.52*k,1.11*k,.48);shadow(x+.68*k,z-.45*k,1.32*k,1.18*k,.24);
  limb(base,fork,.235*k,.117*k,bark,7);limb(fork,crown,.13*k,.075*k,bark);
  for(let j=0;j<5;j++){
   const a=j*2.4,r=rand(.39,.76)*k;
   limb([x,y+.37*k,z],[x+sin(a)*r,y+.04,z+cos(a)*r],.141*k,.027*k,bark);
   if(j<3)limb([fork[0],fork[1]-.11*k,z],[x+sin(a)*k*.58,y+1.57*k,z+cos(a)*k*.58],.1*k,.045*k,bark)
  }
  const greens=pick([['#296143','#548830','#83b43a','#b5d94e'],['#275c43','#48863f','#77b553','#a3d552'],['#375f2c','#62932c','#92b92f','#bad94d']]);
  for(let j=0;j<10;j++){
   const a=j*2.4,u=j<5?.62:j===9?.08:.43,t=j<5?1.63:j===9?2.52:2.16,s=rand(.51,.68)*k;
   solid(crown[0]+k*sin(a)*u,y+k*(t+rand(-.11,.12)),z+k*cos(a)*u,s,s*1.14,s,greens[j<5?j%2:j===9?3:2],6,.135,true)
  }
 }
 function shrub(x,z,k){
  const y=height(x,z);
  shadow(x,z,k*1.32,k*.91,.39);
  for(let i=0;i<3;i++)solid(x+k*(i-1)*.51,y+k*(i===1?.45:.26),z+sin(i*4)*k*.22,k*.53,k*(i===1?.68:.5),k*.51,['#609436','#8fb532','#468142'][i],5,.17,true)
 }
 function stones(x,z,k){
  const y=height(x,z);
  shadow(x,z,k*1.46,k,.48);
  for(let j=0;j<4;j++){
   const s=k*(j?rand(.19,.49):1),a=j*2.4,dx=j?cos(a)*k*.76:0,dz=j?sin(a)*k*.71:0;
   solid(x+dx,y+s*.29,z+dz,s*.79,s*rand(.53,.91),s*.63,pick(['#bf8854','#dfa461','#a16841','#cd985c']),5,.26)
  }
 }
 if(small&&!desert&&id!==2){
  tree(-5.99,1.04,.94);
  if(id%2===0)tree(4.43,-4.08,1.16)
 }else if(full){
  for(const [x,z,k] of [[-2.28,5.8,1.21],[2.42,5.86,.84],[1.54,3.73,.91],[.03,1.95,.86],[4.87,-.38,1.03],[3.60,1.00,.72],[-2.8,2.06,1.14],[-2.05,-1.77,1.14],[-4.7,-2.04,.78],[1.25,-3.71,.8]])tree(x,z,k)
 }else if(split){
  for(const [x,z,k] of [[-7.62,-4.5,1.3],[-7.78,-1.23,1.02],[-5.41,-6.69,.97],[-2.91,-2.35,1.21],[2.43,-2.3,1.17],[6.15,-6.35,.98],[7.63,-4.66,1.27],[6.93,-.51,.91],[.31,-1.38,.85]])tree(x,z,k)
 }
 const number=small?12:full?53:72;
 for(let i=0;i<number;i++){
  const a=rand(0,TAU),r=i%3||small?shore(a,id)-rand(.35,1.06):rand(2.6,5.3),x=r*sin(a),z=r*cos(a);
  if(!small&&!sinai&&poolD(x,z)<1.2)continue;
  if(split&&z>3.3&&abs(x)<2.2)continue;
  if(sinai&&r<5.25)continue;
  if(full&&r>5.93&&min(...plan.map(s=>abs(delta(a,s.angle))/s.width))<.36)continue;
  if(biome(x,z)>.49)shrub(x,z,rand(.33,.79));else stones(x,z,rand(.25,.79))
 }
 if(!small)for(const part of plan){
  const a=part.angle,r=full?5.39:3.66;
  if(!['pasture','road','sinai'].includes(part.key))shadow(r*sin(a),r*cos(a),2.75,1.88,.39)
 }
 function surface(x,z,y){
  const g=biome(x,z),r=hypot(x,z),a=Math.atan2(x,z);
  const n=sin(1.24*x-.92*z)*.16+cos(z*1.62+.51*x)*.17+.07*cos(5*z-3*x)+.06*sin(x*8+z*5);
  const grass=blend('#76a735','#d3dc54',sat(.39+n+.21*cos(.93*x+.54*z)));
  const sand=blend('#d69449','#ffe494',sat(.62+n+.11*sin(4*x-z)));
  let c=blend(sand,grass,g);
  const lane=abs(r-(7.59+.51*sin(3*a+id)+.42*sin(a*6+.72)));
  const trail=abs(x-1.58*sin(1.71*z+1.45)-.37)*.66;
  const path=max(fade((.62-lane)/.32),fade((.43-trail)/.29)*fade((7.66-r)/1.26)*fade((z+2.14)/1.35));
  c=blend(c,'#f3c277',path*(.38+.46*g));
  const dx=(height(x+.12,z)-height(x-.12,z))/.24,dz=(height(x,z+.12)-height(x,z-.12))/.24;
  const slope=hypot(dx,dz);
  if(slope>.88||sinai&&y>1.38)c=blend(c,sinai?'#c27a49':'#b8814e',sinai?.96:fade((slope-.88)*1.14));
  let k=.73+.33*(.59*dx+.85-.32*dz)/hypot(1,dx,dz)+rand(-.043,.043);
  for(const [u,v,invX,invZ,dark] of shadeSpots){
   const d=(x-u)**2*invX+(z-v)**2*invZ;
   if(d<2.3)k*=1-dark*(1-d/2.3)**2
  }
  return stain(c,k)
 }
 const N=small?46:112,R=small?12:33,ring=[];
 for(let j=0;j<=R;j++){
  const row=[];
  for(let i=0;i<N;i++){
   const a=i*TAU/N+(j===R||!j?0:rand(-.21,.21)/N*TAU);
   const r=shore(a,id)*(j+(j===R||!j?0:rand(-.18,.18)))/R;
   const x=r*sin(a),z=r*cos(a),y=height(x,z);
   row.push({p:[x,y,z],c:surface(x,z,y)})
  }
  if(j)for(let i=0;i<N;i++){
   const n=(i+1)%N,a=ring[j-1][i],b=ring[j-1][n],c=row[i],d=row[n];
   face(a.p,c.p,d.p,a.c,c.c,d.c);
   if(j>1)face(a.p,d.p,b.p,a.c,d.c,b.c)
  }
  ring.push(row)
 }
 // Eroded shoreline, a narrow topsoil layer and fractured stone dropping into a deep keel.
 const under=[ring[R].map(v=>v.p)];
 const keel=[.72,-14.90,.30];
 const strata=[[1,-.23,.06,.04],[.992,-.56,.13,.08],[.985,-1.8,.33,.15],[.934,-3.28,.7,.38],[.89,-3.59,.67,.35],[.8,-5.33,.68,.73],[.68,-6.3,.73,.56],[.61,-6.56,.67,.38],[.45,-8.27,.96,.55],[.29,-9.14,.74,.35],[.182,-11.44,.54,.29]];
 const cols=['#92b335','#85512d','#bf7544','#b86a3e','#6e3928','#995132','#9e5637','#653329','#81452f','#673733','#593135'];
 for(let j=0;j<strata.length;j++){
  const [width,depth,dy,dr]=strata[j],row=[];
  for(let i=0;i<N;i++){
   const a=i*TAU/N,r=shore(a,id)*width+dr*(sin(16*a+j*.46)+.32*cos(37*a)+rand(-.35,.35));
   const angle=a+(j<2?0:rand(-.17,.17)*TAU/N),t=1-width;
   row.push([r*sin(angle)+keel[0]*t,depth+dy*(.68*sin(8*a+j*.25)+.55*cos(15*a)+rand(-.44,.44))+under[0][i][1]*(1-t),r*cos(angle)+keel[2]*t])
  }
  under.push(row)
 }
 for(let i=0;i<N;i++){
  const a=i*TAU/N,n=(i+1)%N,x=under[0][i],g=biome(x[0],x[2]),tone=rand(.87,1.07);
  for(let j=0;j<strata.length;j++){
   const a=under[j][i],b=under[j][n],c=under[j+1][i],d=under[j+1][n];
   const color=j===0?blend('#f7ca72',cols[0],g):blend(cols[j],j<5?'#ffbb63':'#c17d51',(.58-.42*g)*(1-j*.053));
   facet(a,c,b,color,tone);facet(b,c,d,color,tone*.93)
  }
  facet(under.at(-1)[i],keel,under.at(-1)[n],'#593438',tone);
  if(i%3===0&&sin(i*26.5+id)>.04){
   const j=3+(i%2)*3,l=under[j][i],k=rand(.53,.94);
   solid(l[0]*.94,min(-2.45,l[1]-.31),l[2]*.94,k,rand(1.24,1.93),k,pick(['#a45935','#a56443','#be7849','#925239']),5,.28)
  }
  if(i%(small?8:5)===1&&g>.25&&sin(i*14)>.06){
   let point=under[1][i];
   for(let j=0;j<7;j++){
    const next=[point[0]+rand(-.17,.17)+sin(a)*.06,point[1]-rand(.35,.88),point[2]+rand(-.19,.19)+cos(a)*.06];
    limb(point,next,.081-j*.01,.067-j*.01,'#593926',4);
    if(j===2||j===4)limb(next,[next[0]+rand(-.39,.39),next[1]-.64,next[2]+rand(-.36,.36)],.045,.006,'#6d3e24',4);
    if(j<3)solid(next[0],next[1],next[2],.26-j*.054,.32,.25-j*.047,pick(['#6f9629','#588d39','#8da935']),5,.2,true);
    point=next
   }
  }
 }
 for(let j=0;j<10;j++){
  const a=j*2.46,r=rand(2.05,4.2),s=rand(.095,.39);
  solid(r*sin(a),-13.63+.63*r+rand(-.53,.51),r*cos(a),s,s*1.41,s,'#996044',5,.25)
 }
 function grass(x,z,y,k,g){
  for(let j=0;j<4;j++){
   const a=2.4*j+x,s=k*rand(.61,1.32),h=s*rand(.47,1);
   const dx=.064*cos(a),dz=-.064*sin(a);
   face([x-dx,y-.02,z-dz],[x+dx,y-.02,z+dz],[x+sin(a)*s*.57,y+h,z+cos(a)*s*.57],g?'#609325':'#c58635',g?'#7fab2f':'#d69a45',g?'#d4ef50':'#ffdf80')
  }
 }
 for(let j=0;j<(small?55:460);j++){
  const a=rand(0,TAU),r=shore(a,id)-(j%2?rand(.04,.45):rand(.8,8.83));
  const x=r*sin(a),z=r*cos(a),g=biome(x,z),y=height(x,z);
  if(!small&&!sinai&&poolD(x,z)<1.08)continue;
  if(g>.45&&r>9.17){
   const p=[x,y+.066,z],k=rand(.15,.41),c=pick(['#85af33','#bdcf48','#75972d','#a6c135']);
   face([x-.27*cos(a),p[1],z+.27*sin(a)],[x+.27*cos(a),p[1],z-.27*sin(a)],[x+sin(a)*.49,y-k,z+cos(a)*.49],c)
  }
  if(r>6.23&&r<9.22&&full||split&&z>3.2&&abs(x)<2.26)continue;
  if(random()<.16+g*.71)grass(x,z,y,rand(.14,.42),g>.46);
  else if(!small&&random()<.39)solid(x,y+.025,z,.107,.087,.112,'#b57c44',4)
 }
 if(small&&[1,8,47,50].includes(id)){
  let prev;
  for(let j=0;j<=48;j++){
   const z=j*.36-7.3,x=.92*sin(z*.65+id)+.45*sin(z*1.21);
   const row=[-1,0,1].map(side=>[x+side*(.61+.16*cos(.77*z)),.095+height(x,z)*.36,z]);
   if(prev)for(let k=0;k<2;k++){
    face(prev[k],row[k],row[k+1],'#68dfdb','#2aafcd','#67dedc');
    face(prev[k],row[k+1],prev[k+1],'#53d0d9','#36b3d5','#71deeb')
   }
   prev=row
  }
  for(let j=0;j<9;j++)stones((j%2?1:-1)*(1.52+.49*cos(j*2.1)),j*1.47-6,.33)
 }
 if(!small&&!sinai){
  const [cx,cz,r]=pool;
  const poolPoint=(i,t)=>{
   const a=i*TAU/40,s=t*r*(.98+.062*sin(5*a)+.045*cos(8*a));
   return [cx+s*sin(a)*1.11,.083,cz+s*cos(a)*.893]
  };
  for(let j=0;j<40;j++){
   const a=poolPoint(j,1),b=poolPoint(j+1,1),d=poolPoint(j,.84),e=poolPoint(j+1,.84);
   face([cx,.083,cz],d,e,'#137b9f','#43c7d3','#41bdce');
   face(d,a,e,'#43c7d3','#83e2dc','#41bdce');face(e,a,b,'#41bdce','#83e2dc','#89e8df');
   if(j%3===0){let k=rand(.095,.246);solid(a[0],.09,a[2],k*1.41,k,k*1.24,'#8b8172',5)}
   if(j%6===0)grass(a[0],a[2],.09,.49,true)
  }
  for(let j=0;j<14;j++){
   const p=poolPoint(j,rand(.21,.82)),[x,,z]=p;
   face([x-.25,.094,z],[x+.24,.094,z-.052],[x+.034,.099,z+.037],j%2?'#a6edf1':'#69ddeb')
  }
  // A high spring feeds the pool, following the slopes and falling over the shelves.
  let last;
  for(let i=0;i<=48;i++){
   const t=i/48,x=mix(cx*.20,cx*.85,t)+.32*sin(t*6.3),z=mix(-.72,cz*.81,t)+.27*sin(t*4.1);
   const w=.21+.08*cos(5*t),row=[];
   for(let j=-2;j<=2;j++){
    const xx=x-.67*w*j*.5,zz=z+.78*w*j*.5;
    row.push([xx,max(.095,height(xx,zz)+.104),zz])
   }
   if(last)for(let j=0;j<4;j++){
    const c=abs(last[j][1]-row[j][1])>.15?'#b6f7f1':j===0||j===3?'#87e6dc':'#29b6cd';
    face(last[j],last[j+1],row[j],c);face(row[j],last[j+1],row[j+1],c)
   }
   last=row
  }
 }
 const geo=new Geometry();
 geo.setAttribute('position',new Attr(new Float32Array(coords),3));
 geo.setAttribute('color',new Attr(new Float32Array(colors),3));
 const terrain=new Mesh(geo,new Basic({vertexColors:true,side:Both}));terrain.name='Living terrain';terrain.userData.surfaceY=height;parent.add(terrain);
 return terrain
}
