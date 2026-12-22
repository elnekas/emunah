import {landscape} from './terrain.js';import {layouts,footing} from './locations.js';import {_ as Group} from '../runtime/part-6WPW2R7B.js';import {direction} from './directions.js';import fs from 'node:fs';
const y=landscape(new Group(),9).userData.surfaceY;
let issues={},samples=0;
for(let i=1;i<=7;i++){const m=JSON.parse(fs.readFileSync(i+'.json')),score=i===7?null:await import('./native-film-a'+i+'-cinematic-score.js');
for(const [lang,track] of Object.entries(m.audio))for(let t=0;t<track.duration;t+=.05){
 const f=direction(i,m,score,lang,t),s=layouts[9].find(p=>p.key===f.location),c=Math.cos(s.angle),q=Math.sin(s.angle);
 for(const actor of f.cast){
 if(actor.y!==0)continue;
 const z=footing+.90*actor.z,x=actor.x;
 const h=y(z*q+x*c,z*c-x*q);
 samples++;
 if(Math.abs(h)>.085){let key=i+' '+f.location+' '+actor.asset;issues[key]=Math.max(issues[key]||0,Math.abs(h))}
 }
}}
console.log('sampled feet / props',samples,issues)
if(Object.keys(issues).length)throw Error('Recheck the cast against the terrain');
for(let i=1;i<=54;i++){
 const geo=landscape(new Group(),i,!layouts[i],i===11||i>=13&&i<40).geometry;
 for(const v of [geo.attributes.position,geo.attributes.color])if(!v.array.every(Number.isFinite))throw Error('Invalid geometry for island '+i)
}
console.log('All 54 meshes valid');
