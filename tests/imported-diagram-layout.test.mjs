import {test} from 'node:test';import assert from 'node:assert/strict';
import {nextArtistStep,badgeLayout} from '../src/lib/imported-diagram-layout.js';
import {geminiCourseDiagrams as registry} from '../src/data/gemini-course-assets.js';
const all=Object.values(registry);
test('artist orders across 215 charts, including 22 shuffled arrays, differ from old numeric cue semantics safely',()=>{
 assert.equal(all.length,215);let mismatch=0;
 for(const a of all){const raw=a.labels.map(x=>x.id);assert.equal(new Set(raw).size,raw.length);assert.deepEqual([...a.order].sort(),[...raw].sort());if(a.order.some((id,i)=>raw[i]!==id))mismatch++;
 let next=nextArtistStep(a.order,null,1);for(let i=0;i<a.order.length;i++){assert.equal(next,a.order[i]);if(i>0)assert.equal(nextArtistStep(a.order,next,-1),a.order[i-1]);next=nextArtistStep(a.order,next,1)}assert.equal(next,a.order.at(-1));}
 assert.equal(mismatch,22);
});
test('no intersections or out-of-bounds badges at all representative canvas widths; anchors are unmodified',()=>{
 for(const a of all){for(const w of [160,192,220,239,258,288,320,358,390,420,496]){const l=badgeLayout(a.order,a.labels,w);for(let i=0;i<l.dots.length;i++){let d=l.dots[i],p=a.labels.find(x=>x.id===d.id);assert.equal(d.ax,p.x_pct);assert.equal(d.ay,p.y_pct);const wx=d.x*w/100,wy=d.y*w*5/8/100;assert.ok(Math.min(wx,w-wx,wy,w*5/8-wy)>=l.size/2-1e-6,`${a.id}: edges`);for(let j=0;j<i;j++){const b=l.dots[j];assert.ok(Math.hypot((b.x-d.x)*w/100,(b.y-d.y)*w*5/8/100)>=l.size+2.99,`${a.id} at ${w}`)}}}}
});
