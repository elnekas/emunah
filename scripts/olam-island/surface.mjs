// Bake a unique continuous ground albedo across the six sectors. Texture coordinates
// follow the paths in the height field, so no triangles have to switch from grass to dirt.
import {execFileSync} from 'node:child_process';
const {cos,sin,abs,max,min,floor,hypot,atan2}=Math;
const smooth=v=>{const u=min(1,max(0,v));return u*u*(3-2*u)};
const mirrored=x=>1-abs(((x%2+2)%2)-1);
export function bake(){
 const dim=2048, buf=Buffer.alloc(dim*dim*3),options={maxBuffer:32e6};
 const raw=execFileSync('ffmpeg',['-loglevel','error','-i','stone.jpg','-pix_fmt','rgb24','-f','rawvideo','-'],options);
 const width=Math.sqrt(raw.length/3);
 function fetch(tile,x,y){
  const u=floor(width*(.008+.484*mirrored(x)+(tile%2)*.5)),v=floor(width*(.008+.484*mirrored(y)+floor(tile/2)*.5));
  return 3*(u+v*width)
 }
 for(let j=0,k=0;j<dim;j++)for(let i=0;i<dim;i++,k+=3){
  const x=8.8*((i+.5)/dim-.5),z=8.8*((j+.5)/dim-.5),r=hypot(x,z),t=atan2(x,z);
  if(r>4.39)continue;
  const fine=.016*sin(74*x-31*z)+.013*cos(x*86+z*61)+.028*sin(32*x+17*z);
  const q=sin(4*x+z*2.8)*.4+.3*cos(z*6.2-x*2)+.19*sin(9*x+z*8);
  const bank=hypot(x+1.66,z+2.60)+q*.068;
  const green=smooth(.42-.62*x-.18*z+.25*q+fine*3.4);
  const path=1-smooth((abs(r*sin(3*(t+q*.087-Math.PI/6)))/3+.57*fine-.105)/.13);
  const g=green*(1-path*smooth((3-r)/.67)),dirt=fetch(2,x/3.24+.4,z/3.24+.49);
  const grass=fetch(1,x/2.05+.72,z/2.05+.21);
  const terrace=max(0,1-min(abs(bank-1.12),abs(bank-1.65))*8.5);
  const rock=fetch(0,atan2(x+1.66,z+2.60)*1.91,bank/.93);
  const band=smooth(terrace+fine*2)*.73*(1-path*.86);
  for(let ch=0;ch<3;ch++){
   const meadow=raw[grass+ch]*[.88,1.065,1.06][ch],sand=raw[dirt+ch]*.89+[29,24,23][ch];
   const soil=sand*(1-g)+meadow*g;
   buf[k+ch]=min(255,(soil*(1-band)+raw[rock+ch]*band)*(.981+q*.048))
  }
 }
 return execFileSync('ffmpeg',['-v','error','-f','rawvideo','-s',dim+'x'+dim,'-pix_fmt','rgb24','-i','-','-frames:v','1','-c:v','mjpeg','-pix_fmt','yuvj444p','-q:v','3','-f','image2pipe','-'],{...options,input:buf})
}
