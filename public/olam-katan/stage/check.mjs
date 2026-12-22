import {layouts,delta} from './locations.js';
const seen=new Set();
for(const parts of Object.values(layouts)){
 if(Math.abs(parts.reduce((n,p)=>n+p.width,0)-Math.PI*2)>1e-8)throw Error('Incomplete island');
 for(const a of parts)for(const b of parts){
 const step=delta(-a.angle,-b.angle);
 if(Math.abs(step)>Math.PI||Math.abs(Math.cos(-a.angle+step+b.angle)-1)>1e-8)throw Error('Wrong bearing')
 }
}
import {direction} from './directions.js';import fs from 'node:fs';
let sheet=[],times={},frames=0;
for(let i=1;i<=7;i++){let m=JSON.parse(fs.readFileSync(i+'.json')),score=i<7?await import('./native-film-a'+i+'-cinematic-score.js'):null;
for(let [lang,track] of Object.entries(m.audio)){
 times[lang]=(times[lang]||0)+track.duration;
 let prev='';
 for(let n=0;n<track.duration*20;n++){
 const t=n/20,f=direction(i,m,score,lang,t),s=f.kind+' '+f.cast.map(a=>a.asset).join(' ');frames++;
 if(!layouts[9].find(p=>p.key===f.location))throw Error('Missing slice '+f.location);
 seen.add(f.location);
 if(s!==prev&&lang==='en'){sheet.push([i,t,f.b.ref,f.location,s]);prev=s}
 for(let o of f.cast){let a=m.actors[o.asset]||m.props[o.asset];if(!a?.frames.some(x=>x.name===o.frame)||![o.x,o.z,o.h].every(Number.isFinite)||!fs.existsSync(a.url)) throw Error([i,lang,t,JSON.stringify(o)])}
 }
}}
console.log(times,frames);if(process.argv.includes('--write')) fs.writeFileSync('../../../docs/olam-katan-animation/stage-cues.json',JSON.stringify(sheet,null,2))

if(seen.size!==layouts[9].length)throw Error('Unused slice');console.log([...seen]);
