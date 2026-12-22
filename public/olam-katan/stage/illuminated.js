// An alternate, hand-built interpretation of the supplied painted turnaround.
// The six local frames and the acting positions come from the uploaded kit.
import {V as Geometry,U as Attr,W as Mesh,T as Basic,R as Color,o as Both} from '../runtime/part-6WPW2R7B.js';
const {sin,cos,hypot,PI,abs,max,min,exp}=Math,tau=PI*2;
const clamp=x=>max(0,min(1,x)),step=x=>(x=clamp(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
export function illuminated(layout,detail=false){
 let seed=27,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const range=(a,b)=>mix(a,b,rand()),pick=xs=>xs[Math.floor(rand()*xs.length)];
 const colors=new Map(),rgb=c=>{
  if(typeof c!=='string')return c;
  if(!colors.has(c))colors.set(c,new Color(c).toArray());
  return colors.get(c)
 };
 const tint=(c,k)=>rgb(c).map(x=>x*k),blend=(a,b,t)=>rgb(a).map((x,i)=>mix(x,rgb(b)[i],t));
 const meshList=[],shadows=[];
 const theta=25*PI/180;
 const rotate=([x,y,z],a)=>[cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x];
 let pts=[],cols=[],bearing=0,labels=[],surface='';
 const material=name=>{surface=name};
 const tag=(ink,a,b,c)=>{
  if(surface)return surface;
  if(typeof ink!=='string')return 'grass';
  let [r,g,v]=rgb(ink);
  if(g>r*1.12)return 'leaf';
  if(ink==='#41281e'||ink==='#38241c'||r<.055)return 'plain';
  if(ink==='#744323'||ink==='#744329'||ink==='#684026'||ink==='#5c3425'||ink==='#976135'||ink==='#603923')return 'wood';
  return 'stone'
 };
 function finish(name){
  const g=new Geometry();g.setAttribute('position',new Attr(new Float32Array(pts),3));g.setAttribute('color',new Attr(new Float32Array(cols),3));
  const m=new Mesh(g,new Basic({vertexColors:true,side:Both,toneMapped:false}));m.name=name;m.userData.labels=labels;meshList.push(m);pts=[];cols=[];labels=[]
 }
 function tri(a,b,c,ink,k=1,l=k,m=k){
  if(detail)labels.push(tag(ink,a,b,c));
  pts.push(...rotate(a,bearing+theta),...rotate(b,bearing+theta),...rotate(c,bearing+theta));
  cols.push(...tint(ink,k),...tint(ink,l),...tint(ink,m))
 }
 function rect(a,b,c,d,col,k=1){tri(a,b,c,col,k);tri(a,c,d,col,k)}
 function ring(x,y,z,u,h,v,c,n=7,rough=.15){
  const off=rand()*tau;
  const row=(Y,k)=>Array.from({length:n},(_,i)=>{
   const a=i*tau/n+off+Y*.26,s=k*range(1-rough,1+rough);
   return [x+u*sin(a)*s,y+h*(Y+range(-rough,rough)),z+v*cos(a)*s]
  });
  const lo=row(-.48,.85),hi=row(.42,.9);
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=.78+.23*cos((i+.5)*tau/n+off+bearing-.78);
   tri([x,y-h,z],lo[i],lo[j],c,.28,.48,.45);tri(lo[i],lo[j],hi[i],c,k*.54,k*.64,k);
   tri(hi[i],hi[j],lo[j],c,k,k*1.13,k*.61);tri(hi[i],hi[j],[x,y+h,z],c,k*1.23,k*1.35,1.48)
  }
 }
 function rod(a,b,r,v,col,n=6){
  const [x,y,z]=b.map((q,i)=>q-a[i]),d=hypot(x,z),l=hypot(d,y)||1;
  const u=d?z/d:1,w=d?-x/d:0;
  function p(o,r,t){let i=cos(t)*r,j=sin(t)*r;return [o[0]+u*i+w*y/l*j,o[1]+d/l*j,o[2]+w*i-u*y/l*j]}
  for(let i=0;i<n;i++){
   let t=tau*i/n,s=t+tau/n;
   rect(p(a,r,t),p(a,r,s),p(b,v,s),p(b,v,t),col,.72+.33*cos(t+bearing))
  }
 }
 function block(x,y,z,w,h,d,c){
  let p=(a,b,e)=>[x+a*w/2,y+b*h/2,z+e*d/2],a=p(-1,-1,-1),b=p(1,-1,-1),f=p(1,-1,1),g=p(-1,-1,1),A=p(-1,1,-1),B=p(1,1,-1),F=p(1,1,1),G=p(-1,1,1);
  rect(A,B,F,G,c,1.23);rect(a,b,B,A,c,.64);rect(g,f,F,G,c,.91);rect(a,g,G,A,c,.49);rect(b,f,F,B,c,.74)
 }
 const edge=a=>3.94+.095*cos(7*a)+.11*sin(3*a)+.063*sin(19*a)+.042*cos(31*a);
 const polar=(t,r,y)=>[r*sin(t),y,r*cos(t)];
 const noise=(x,z)=>sin(4*x+z*2.8)*.4+.3*cos(z*6.2-x*2)+.19*sin(9*x+z*8);
 const greens=(x,z)=>step(.42-.55*x-.18*z+.18*noise(x,z));
 function land(x,z){
  const r=hypot(x,z),d=hypot(x+1.66,z+2.60)+.068*noise(x,z);
  const hills=.22*step((1.71-d)/.19)+.25*step((1.18-d)/.18);
  const dune=step((x-1.46)/1.09)*step((z+.22)/.66)*(.18+.15*cos(4.2*x+3*z+.76*sin(z*3)));
  return .22+hills+dune+.026*noise(x,z)+.043*step((r-3.49)*3)*sin(x*12-z*6)
 }
 const ground=(x,z)=>{const [a,,b]=rotate([x,0,z],bearing);return land(a,b)};
 function shade(x,z,r,amount=.5){
  const [a,,b]=rotate([x,0,z],bearing);shadows.push([a,b,1/(r*r),amount])
 }
 function bush(x,z,r){
  let y=ground(x,z);shade(x,z,r*1.18);
  for(let j=0;j<3;j++)ring(x+r*(j-1)*.56,y+r*.27,z+sin(j*4)*r*.22,r*.61,r*(j===1?.8:.54),r*.53,['#5e852f','#91aa36','#658d39'][j],5)
 }
 function tree(x,z,k){
  const y=ground(x,z);shade(x,z,.63*k,.65);
  rod([x,y-.06,z],[x+.04,y+.74*k,z],.116*k,.036*k,'#744329');
  for(let j=0;j<4;j++){
   let a=j*1.61;rod([x,y+.21*k,z],[x+sin(a)*k*.23,y,z+cos(a)*k*.23],.066*k,.013,'#684026');
   rod([x,y+.4*k,z],[x+sin(a)*k*.23,y+.77*k,z+cos(a)*k*.23],.05*k,.016,'#5c3425')
  }
  for(let j=0;j<12;j++){
   const a=j*2.4,d=j<6?.29:j<11?.18:.01,s=range(.184,.274)*k;
   ring(x+sin(a)*d*k,y+k*(j<6?.8:j<11?1.02:1.18)+rand()*.05,z+cos(a)*d*k,s,1.11*s,s,
    j<6?pick(['#356535','#456d28','#507e2c']):j<11?pick(['#759c2f','#639132','#91a832']):'#b1c744',6,.21)
  }
 }
 function palm(x,z,k){
  let y=ground(x,z),a=[x,y-.1,z],b=[x+.13*k,y+.82*k,z+.08];
  shade(x,z,k*.26);
  rod(a,b,.075*k,.038*k,'#976135');
  for(let j=0;j<9;j++){
   const a=j*tau/9,r=range(.33,.53)*k,c=pick(['#588235','#7e9629','#477635','#799934']);
   const p=(d,w,h)=>[b[0]+r*(sin(a)*d+cos(a)*w),b[1]+k*h,b[2]+r*(cos(a)*d-sin(a)*w)];
   let mid=p(.46,0,.18),tip=p(1,0,range(-.20,.05));
   for(let u of [-1,1]){
    const q=p(.5,.16*u,.105);tri(b,mid,q,c,.6,1.4,.8);tri(q,mid,tip,c,.66,1.38,.52)
   }
  }
 }
 function rock(x,z,r){shade(x,z,r*1.3);ring(x,ground(x,z)+r*.29,z,r,r*.78,r*.85,pick(['#c99865','#9e794c','#d1ac73']),6)}
 const cream='#edc78c',brick='#bc8651',wood='#744323',dark='#41281e';
 function arch(x,y,z,r,h,c){
  block(x,y+h/2,z,2*r,h,.036,dark);
  for(let i=0;i<10;i++){
   const p=(t,u)=>[x+u*cos(t*PI/10),y+h+u*sin(t*PI/10),z+.016];
   tri([x,y+h,z],p(i,r),p(i+1,r),dark);
   rect(p(i,r),p(i,r+.095),p(i+1,r+.095),p(i+1,r),c,i%2?.87:1.16)
  }
  for(let s of [-1,1])block(x+s*(r+.046),y+h/2,z+.02,.092,h,.08,c)
 }
 for(const [index,slice] of layout.slices.entries()){
  bearing=Math.atan2(slice.actor_ground_anchor[0],slice.actor_ground_anchor[2])+PI-theta;
  if(index===0){
   tree(-1.04,-2.78,.88);tree(.85,-3.04,1.02);tree(1.31,-2.25,.72);
   for(const [x,z] of [[-1.3,-2.42],[-.81,-2.58],[.74,-2.52],[1.23,-2]])bush(x,z,.23);
   const y=ground(0,-3.06),a=[-.05,y+.61,-2.62],b=[-.05,y+.58,-3.5];shade(0,-3,.73);
   if(detail)material('cloth');
   tri([-.64,y,-2.62],[.54,y,-2.62],a,'#d49450');material('');tri([-.26,y,-2.599],[.14,y,-2.599],[-.05,y+.46,-2.599],dark);
   if(detail)material('cloth');tri([-.61,y,-3.5],[.52,y,-3.5],b,brick);material('');
   for(const s of [-1,1]){
    const p=[s*.6-.05,y,-2.62],q=[s*.6-.05,y,-3.5];
    if(detail)material('cloth');rect(p,q,b,a,s>0?'#b56836':'#f2ad61');
    material('');rod(p,a,.019,.019,wood);rod(a,[s*.77,y-.13,-2.44],.011,.011,wood,4)
   }
   rod(a,b,.026,.026,wood);
   if(detail){
    for(const side of [-1,1]){
     // Hand-sewn edging, cords and tent pegs.
     for(let j=0;j<4;j++){
      const z=-2.57-j*.29,x=side*.78-.05,Y=ground(x,z);
      rod([x,Y-.03,z],[x,Y+.15,z],.029,.024,wood);
      rod([x,Y+.12,z],[side*.51-.05,y+.075,z-.04],.008,.008,'#ead08e',4)
     }
     rod([-.05,y+.46,-2.58],[side*.213-.05,y+.008,-2.58],.015,.012,'#603923');
     for(let j=0;j<6;j++){
      const x=side*(.25+j*.048)-.05,t=y+(.56-abs(x+.05))*.9;
      tri([x,y+.01,-2.60],[x,t,-2.60],[x+.024*side,y+.01,-2.60],'#ac562d',.52,1,.8)
     }
    }
    for(let j=0;j<3;j++){
     const x=.58+.088*j,z=-2.57-.08*j,Y=ground(x,z)-.04;
     material('plain');ring(x,Y+.09,z,.08,.10,.082,'#c05e35',9,.05);material('');
     rod([x,Y+.15,z],[x,Y+.202,z],.046,.052,wood,10)
    }
   }
   if(detail)material('plain');
   for(let i=0;i<(detail?155:70);i++){
    const x=-1.19+rand()*.67,z=-2.21+rand()*.45,Y=ground(x,z),h=.19+rand()*.17;
    tri([x-.028,Y,z],[x+.028,Y,z],[x+.035,Y+h,z],pick(['#dda32a','#ffd466','#f3c546']),.47,.64,1.48);
    if(detail){
     rod([x,Y-.044,z],[x+.021,Y+h,z],.007,.004,'#cea027',3);
     ring(x+.026,Y+h*.93,z,.015,.054,.019,i%2?'#f8cb4f':'#ffe378',4,.07)
    }
   }
  }
  material('');
  if(index===1){
   const z=-2.35;shade(0,z,.89);
   for(let j=0;j<18;j++){
    const p=(w,r,y)=>[r*sin(tau*w/18),y,z+r*cos(tau*w/18)];
    const c=pick(['#a37e56','#c29c6f','#b69869','#d3ad79']),y=range(.375,.42);
    tri([0,.263,z],p(j,.48,.26),p(j+1,.48,.26),'#38241c');
    rect(p(j,.47,.245),p(j+1,.47,.245),p(j+1,.47,y),p(j,.47,y),c,.34);
    rect(p(j,.47,y),p(j+.98,.47,y),p(j+.98,.67,y),p(j,.67,y),c,1.21);
    rect(p(j,.67,.16),p(j+.985,.67,.16),p(j+.985,.67,y),p(j,.67,y),c,.73)
   }
   for(let j=0;j<16;j++)rock(range(-1.2,1.3),range(-3.51,-3.07),range(.069,.27));
   for(let k of [-1,1]){bush(1.02*k,-2.1,.19);bush(1.2*k,-3,.29)}
  }
  if(index===2){
   for(let s of [-1,1]){
    for(let j=0;j<5;j++){
     let x=s*(.65+j*.178),z=-2.95+j*.067;
     block(x,.42,z,.183,.49,.23,brick);block(x,.685,z,.195,.075,.264,cream)
    }
    block(s*.435,.71,-2.94,.26,1,.44,'#ce955c');block(s*.435,1.22,-2.94,.315,.11,.49,cream);
    rock(s*.94,-2.5,.15);shade(s*.51,-2.71,.48)
   }
   block(0,1.21,-2.94,.86,.19,.43,cream);block(0,1.35,-2.94,1.23,.1,.56,'#c3884d');
   for(let j=0;j<12;j++){
    const p=(k,r,z)=>[r*cos(PI*k/12),.83+r*sin(PI*k/12),z];
    rect(p(j,.324,-2.706),p(j,.456,-2.706),p(j+1,.456,-2.706),p(j+1,.324,-2.706),cream,j%2?.85:1.2);
    rect(p(j,.324,-2.706),p(j,.324,-3.16),p(j+1,.324,-3.16),p(j+1,.324,-2.706),brick,.6)
   }
  }
  if(index===3){
   // Carve the whole shore into the terrain. Rings of shallows surround the water.
   for(const [x,z,k] of (detail?[[-1.12,-2.76,1.09],[-.78,-3.50,.93],[1.17,-2.41,1.24],[1.39,-2.95,.93]]:[[-.97,-2.71,1.08],[-.62,-3.17,.86],[.97,-2.52,1.16],[1.28,-2.85,.76]]))palm(x,z,k);
   for(let j=0;j<46;j++){
    const pt=(i,r,y)=>[1.03*r*sin(i*tau/46)+.08,y,-3+.68*r*cos(i*tau/46)];
    const a=pt(j,.89,.366),b=pt(j+1,.89,.366);
    if(detail)material('water');tri([.08,.355,-3],a,b,'#2aa7b0',.59,1.17,1.2);
    rect(a,b,pt(j+1,1,.385),pt(j,1,.385),'#79d7ca',range(.92,1.18));
    material('');rect(pt(j,1,.385),pt(j+1,1,.385),pt(j+1,1.13,.22),pt(j,1.13,.22),'#e5b466')
   }
   if(detail){
    for(let j=0;j<24;j++){
     const a=j*.43,x=.08+sin(a)*1.082,z=-3+.71*cos(a);
     if(abs(x)<.49&&z>-3)continue;
     const r=range(.035,.104);
     ring(x,.38,z,r,r*.69,r*.88,pick(['#cfa16c','#aa7852','#e4c48a']),6)
    }
    for(const s of [-1,1])for(let j=0;j<13;j++){
     let x=s*(.84+rand()*.16),z=-2.45-rand()*.31;
     tri([x-.029,.36,z],[x+.029,.36,z],[x+range(-.14,.14),.51+rand()*.259,z+.07],'#61843a')
    }
   }
   for(let j=0;j<12;j++){
    let x=range(-.48,.55),z=range(-3.32,-2.74);
    tri([x,.37,z],[x+.125,.37,z+.013],[x+.033,.37,z+.026],'#b6f0df')
   }
  }
  if(index===4){
   // Banded stonework on both elevations so the estate also reads from the rim.
   block(0,.61,-2.94,1.47,.84,.52,'#e3ae76');
   block(0,1.01,-2.94,1.55,.08,.6,'#295965');
   block(0,1.12,-2.94,1.65,.14,.68,cream);
   for(const s of [-1,1]){
    const z=-2.94+s*.266;
    block(0,.512,z,.44,.59,.025,dark);
    block(0,.83,z,.56,.09,.068,cream);
    for(let j of [-1,1]){
     const x=.601*j,Z=-2.94+s*.463;
     rod([x,.19,Z],[x,.985,Z],.098,.078,'#ffd492',10);
     for(const [y,r,c] of [[.24,.148,brick],[.33,.104,cream],[.877,.092,'#258888'],[.936,.119,'#d59441'],[1.012,.14,cream]])
      rod([x,y-.04,Z],[x,y+.04,Z],r,r,c,9);
     block(x,1.08,Z,.28,.122,.29,cream)
    }
    block(0,1.14,-2.94+s*.464,1.68,.11,.3,'#dda96a');
    block(0,1.205,-2.94+s*.464,1.72,.034,.32,'#ffe1a9');
    block(s*1.03,.301,-2.61,.31,.193,.94,brick);
    block(s*1.03,.41,-2.61,.35,.058,1,cream);
    for(let j=0;j<7;j++)ring(s*1.03,.484,-3.02+j*.135,.142,.127,.12,'#658633',5);
    shade(.76*s,-2.55,.47)
   }
  }
  if(index===4&&detail){
   for(const s of [-1,1]){
    const z=-2.94+s*.639;
    for(const y of [1.098,1.18])block(0,y,z,1.73,.019,.019,'#337578');
    for(let j=-9;j<=9;j++){
     let x=j*.087;
     tri([x-.033,1.11,z+s*.012],[x+.033,1.11,z+s*.012],[x,1.17,z+s*.012],j%2?'#246369':'#c04425')
    }
    if(s>0)for(let i=0;i<3;i++)block(0,.233+.031*i,-2.39-i*.094,.73-.061*i,.056,.131,cream)
   }
  }
  if(index===5){
   const ash='#ab886a',buff='#dbb789';
   block(0,.721,-2.99,1.43,1.058,.82,ash);
   for(const z of [-3.406,-2.57]){
    block(0,1.29,z,1.53,.133,.12,buff);
    arch(0,.196,z,.228,.406,'#9e7658');
    for(let j=-2;j<=2;j++)rod([j*.084,.21,z+.06],[j*.084,.798-abs(j)*.035,z+.06],.018,.018,'#2b2423',5);
   }
   for(const s of [-1,1]){
    block(.696*s,1.29,-2.99,.142,.122,.79,buff);
    for(let i=0;i<4;i++){
     const x=s*(.56+.096*i),z=-2.19+.21*i;
     block(x,.46,z,.21,.54,.253,ash);block(x,.749,z,.256,.076,.27,buff)
    }
    shade(s*.61,-2.38,.42);bush(s*.98,-2.52,.19)
   }
   block(0,.421,-2.15,1.18,.44,.141,ash);
   block(0,.663,-2.15,1.21,.068,.186,buff);
   block(0,.407,-2.067,.311,.395,.03,dark);
   for(let j=-2;j<=2;j++)block(j*.055,.401,-2.044,.023,.40,.025,'#78644e')
  }
  if(index===5&&detail){
   for(const s of [-1,1]){
    const x=s*.726;
    block(x,.805,-2.993,.031,.38,.36,dark);
    for(let j=-2;j<=2;j++)block(x*1.02,.804,-2.993+j*.075,.04,.39,.023,'#282d33');
    block(x*1.04,1.017,-2.993,.086,.066,.47,cream);
    block(x*1.04,.603,-2.993,.086,.052,.47,cream);
    for(const z of [-3.35,-2.61])block(x,.73,z,.083,1.044,.084,'#cc9e72')
   }
  }
  // Quarter the two elevations at the sides of the island toward the opening view.
  // A straight radial layout would show the gate and the cell edge-on.
  if(index===2||index===5){
   const pivot=rotate([0,0,-2.91],bearing+theta),yaw=index===2?.68:-.57;
   for(let j=0;j<pts.length;j+=3){
    const dx=pts[j]-pivot[0],dz=pts[j+2]-pivot[2];
    pts[j]=pivot[0]+dx*cos(yaw)+dz*sin(yaw);
    pts[j+2]=pivot[2]+dz*cos(yaw)-dx*sin(yaw)
   }
  }
  finish(slice.name)
 }
 bearing=0;
 // The island surface and its paths. Leave an open clearing between each pair of sets.
 function elevation(x,z){
  const [u,,v]=rotate([x,0,z],PI*5/6);
  const d=hypot((u-.08)/1.03,(v+3)/.68);
  return mix(land(x,z),.26,step((1.2-d)/.22))
 }
 function field(x,z,r,t){
  const h=elevation(x,z),q=noise(x,z),green=greens(x,z);
  let color=blend('#efbd67','#9cbd42',green);
  const d=hypot(x+1.66,z+2.60)+q*.068;
  if(d<1.8&&((d>1.02&&d<1.17)||(d>1.54&&d<1.70)))color='#936336';
  const path=1-step((abs(r*sin(3*(t+q*.087-PI/6)))/3-.086)/.125);
  color=blend(color,'#fad080',path*step((3-r)/.63));
  let light=range(.89,1.06)+q*.092;
  for(const [u,v,d,k] of shadows){
   const q=((x-u)**2+(z-v)**2)*d;
   if(q<3)light*=1-k*exp(-q)
  }
  return [[x,h,z],tint(color,light)]
 }
 const N=144;
 let prior;
 for(let i=0;i<=35;i++){
  const row=[];
  for(let j=0;j<N;j++){
   const t=tau*(j+(i%2)*.38)/N,r=edge(t)*(i+((i&&i<35)?range(-.23,.23):0))/35;
   row.push(field(sin(t)*r,cos(t)*r,r,t))
  }
  if(i)for(let j=0;j<N;j++){
   const k=(j+1)%N;
   const tile=(a,b,c)=>{
    if(detail){
     const [x,y,z]=a[0],t=Math.atan2(x,z),r=hypot(x,z);
     const side=Math.max(y,b[0][1],c[0][1])-Math.min(y,b[0][1],c[0][1])>.11;
     const path=abs(r*sin(3*(t+noise(x,z)*.087-PI/6)))/3<.147&&r<2.92;
     labels.push(side?'bank':(greens(x,z)>.49&&!path?'grass':'sand'))
    }
    for(let [p,col] of [a,b,c]){pts.push(...rotate(p,theta));cols.push(...col)}};
   tile(prior[j],row[j],row[k]);if(i>1)tile(prior[j],row[k],prior[k])
  }
  prior=row
 }
 for(let j=0;j<N;j++){
  const [a,ca]=prior[j],[b,cb]=prior[(j+1)%N];
  const c=[b[0],b[1]-.148,b[2]],d=[a[0],a[1]-.148,a[2]];
  rect(a,b,c,d,ca,.84);
  if(greens(a[0],a[2])>.5)for(let i=0;i<4;i++){
   let u=rand(),p=[mix(a[0],b[0],u)*1.006,mix(a[1],b[1],u),mix(a[2],b[2],u)*1.006];
   tri(p,[p[0]+(b[0]-a[0])*.38,p[1],p[2]+(b[2]-a[2])*.38],[p[0]*1.004,p[1]-range(.08,.2),p[2]*1.004],cb,1.05,.9,.62)
  }
 }
 for(let j=0;j<430;j++){
  const t=rand()*tau,r=range(1.35,3.87),x=sin(t)*r,z=cos(t)*r,y=elevation(x,z);
  if(greens(x,z)>.56&&abs(sin(3*(t-PI/6)))>.35){
   for(let k=-2;k<=2;k++)tri([x-.016,y-.026,z],[x+.016,y-.026,z],[x+.034*k,y+range(.045,.136),z+rand()*.07],pick(['#407229','#81a42e','#c4cb48']),.43,.78,1.38)
  }
 }
 finish('Hill paths and grass');
 // Three uneven courses of split rock, with a dark recessed seam behind each slab.
 const cliff=(a,r,y)=>polar(a,edge(a)*r,y);
 if(detail)material('cliff');
 const rows=[[1,0],[.94,-1.04],[.68,-2.40],[.36,-3.65],[.018,-4.6]];
 const n=detail?41:37;
 const seams=rows.map(([r,y],i)=>Array.from({length:n},(_,j)=>{
  const a=(j+range(-.28,.28)+.29*i)*tau/n;
  const Y=i===0?land(sin(a)*edge(a),cos(a)*edge(a))-.078:y+range(-.29,.25);
  return cliff(a,r*(i?range(.91,detail?.988:1.02):.987),Y)
 }));
 const mid=(a,b,t,scale=1)=>a.map((v,k)=>mix(v,b[k],t)*(k===1?1:scale));
 for(let j=0;j<n;j++){
  let next=(j+1)%n,t=tau*j/n;
  for(let i=0;i<4;i++){
   if(detail)material('cliff');
   const a=seams[i][j],b=seams[i][next],c=seams[i+1][next],d=seams[i+1][j];
   const col=pick(['#945032','#ae6439','#b86439','#945137','#cc7d44','#b57346']);
   const tone=(1-.17*i)*(.82+.32*sin(t))*(.81+rand()*.33);
   const p=mid(a,b,.41,detail?1:1.028),q=mid(d,c,.58,detail?1:1.017),u=mid(mid(a,d,.44),mid(b,c,.31),range(.31,.7),detail&&i===0?range(1.01,1.044):range(1.075,1.17));
   const l=mid(a,d,range(.45,.81)),r=mid(b,c,range(.36,.75));
   const rim=[a,p,b,r,c,q,d,l],steps=[.65,1.45,1.15,.75,.46,.36,.48,.66];
   for(let k=0;k<8;k++){
    const m=tone*steps[k];tri(rim[k],rim[(k+1)%8],u,col,.68*m,.85*m,1.52*m)
   }
   if(i===0){
    const v=cliff(t,detail?.99:1.02,-.18);
    tri(a,b,v,col,.9,.75,.6);
    material('');
    if(detail&&j%3===0){
     let at=cliff(t,.971,.086);
     const n=Math.floor(range(8,18));
     for(let k=0;k<n;k++){
      const u=t+.031*sin(k*.7+j),tip=cliff(u,1.009-k*.005,.089-k*.119);
      rod(at,tip,.034*(1-k/n)+.005,.034*(1-(k+1)/n)+.003,'#603923',5);
      if(k===5||k===9)rod(tip,cliff(u-.064,1.031,tip[1]-.42),.02,.003,'#603923');
      if(j%2&&k<n*.76)ring(...tip,.078,.111,.079,pick(['#386432','#709331','#7c9734']),5);
      at=tip
     }
    }
    if(j%3===1){
     let root=cliff(t,detail?.968:1.01,-.27);
     for(let k=1;k<=6;k++){
      const tip=cliff(t+.026*sin(k+j),(detail?1.007:1.025)-k*.009,-.27-k*.2);
      rod(root,tip,.041-k*.005,.036-k*.005,'#603923',4);
      if(k===3)rod(tip,cliff(t-.054,1,-1.32),.024,.004,wood,4);
      if(k<5&&j%2)ring(...tip,.087,.107,.074,k%2?'#718631':'#61832e',5);
      root=tip
     }
    }
   }
  }
  if(detail)tri(seams[4][j],seams[4][next],[0,-4.94,0],'#783b26');
  if(j%5===0){
   const p=cliff(t,range(.24,.55),range(-4.1,-3.46));
   ring(...p,.119,.211,.117,'#925232',5);
   ring(p[0]+.07,p[1]-.29,p[2],.045,.067,.05,'#bb7944',5)
  }
 }
 // Underlay keeps the spaces between grassy edges and the outcroppings solid.
 for(let j=0;j<N;j++){
  if(detail)material('cliff');
  const a=prior[j][0],b=prior[(j+1)%N][0];
  const down=p=>[p[0]*.91,-.75,p[2]*.91];
  rect(a,b,down(b),down(a),'#78432a');tri(down(a),down(b),[0,-4.4,0],'#50291e')
 }
 material('');
 if(detail){
  for(let j=0;j<6;j++){
   const p=polar(j*1.8,range(1.02,1.21),range(-4.51,-4.25));
   material('cliff');ring(...p,.081,.139,.084,'#864323',5);material('')
  }
  // Irregular, finer trailing tufts at the seams between large stones.
  for(let j=0;j<47;j++){
   let t=rand()*tau,depth=range(.21,2.32),r=1.035-.044*depth-.053*depth*depth;
   if(j%2)continue;
   for(let k=0;k<6;k++){
    let tip=cliff(t+.013*sin(k*2.6),r+.022-.012*k,-depth-.066*k);
    ring(...tip,.083-.008*k,.104,.064,pick(['#6c912c','#7e9c39','#40703b']),5)
   }
  }
 }
 finish('Hanging cliffs and roots');
 return {meshes:[meshList[6],...meshList.slice(0,6),meshList[7]],height:(x,z)=>{
  const [u,,v]=rotate([x,0,z],-theta);return elevation(u,v)
 }}
}
