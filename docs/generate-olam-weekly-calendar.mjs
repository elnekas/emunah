import { HDate, getSedra } from '@hebcal/core';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const index=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).entries;
assert.deepEqual(index.map(x=>x.n),Array.from({length:54},(_,i)=>i+1));
const start=Date.UTC(2020,0,4), week=7*86400000;
const rows=[];
const names=index.map(x=>[x.name,x.he]);
for(let t=start;t<Date.UTC(2101,0,1);t+=week){
 const iso=new Date(t).toISOString().slice(0,10);
 const date=new HDate(new Date(iso+'T12:00:00Z'));
 rows.push([true,false].map(il=>{
 const v=getSedra(date.getFullYear(),il).lookup(date);
 assert.equal(v.hdate.greg().getFullYear(),new Date(t).getUTCFullYear());
 if(v.chag)return 0;
 const n=Array.isArray(v.num)?v.num:[v.num];
 assert.ok(n.length<=2&&n.every(n=>Number.isInteger(n)&&n>=1&&n<=54));
 if(n.length===2){ assert.equal(n[1],n[0]+1);return -n[0]; }
 return n[0];
 }));
}
console.log('// Calendar dates and reading indices derived from Hebcal (https://www.hebcal.com/), via @hebcal/core 6.17.2. Data only; no library code bundled.');
console.log('export const start='+start+';');
console.log('export const names='+JSON.stringify(names)+';');
console.log('export const schedule='+JSON.stringify(rows)+';');
