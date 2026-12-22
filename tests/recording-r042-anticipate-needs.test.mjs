import {draftAnticipateRow,refineR042AnticipateNeeds} from '../src/data/recording-r042-anticipate-needs.mjs';
import {draftNourishRow} from '../src/data/recording-r042-nourish-both.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source='EMU-L26-R042',r=draftAnticipateRow();
test('only R042, sorted between earlier care and later hunger; guarded and idempotent',()=>{
 const old=[draftNourishRow(),{id:'hunger',start:2169.77,end:2198.26}];
 const rows=refineR042AnticipateNeeds(source,old);
 assert.deepEqual(rows.map(x=>x.id),[old[0].id,r.id,'hunger']);
 assert.strictEqual(rows[0],old[0]);assert.strictEqual(rows[2],old[1]);
 assert.strictEqual(refineR042AnticipateNeeds(source,rows),rows);
 assert.strictEqual(refineR042AnticipateNeeds('EMU-L26-R045',old),old);
 for(const other of [{start:2100,end:2150},{start:2087,end:2088},{start:2129,end:2131},{start:2000,end:2200}]){const conflict=[...old,other];assert.strictEqual(refineR042AnticipateNeeds(source,conflict),conflict);}
 assert.equal(refineR042AnticipateNeeds(source,[{start:1800,end:r.start},{start:r.end,end:2190}]).length,3);
});
test('half-open scene and word-clock boundaries, including reverse seek',()=>{
 const active=t=>(t>=r.start && t<r.end)?r.scene.explanatory.labels[r.scene.cues.filter(c=>c.at<=t-r.start+1e-9).at(-1)?.highlight]?.id:undefined;
 assert.deepEqual([2087.25,2087.26,2090.82,2105.52,2113.24,2130.019,2130.02,2140.94,2164.95,2113.24,2105.51].map(active),[undefined,undefined,'listen','rhythm','company','company',undefined,undefined,undefined,'company','listen']);
});
test('unique cues resolve to original illustration with accessible EN/ES notes; no prescriptive durations',()=>{
 const v=r.scene.explanatory;
 assert.equal(r.lesson,'A09');assert.equal(r.ordinal,undefined);assert.equal(r.end-r.start,r.scene.clip.duration_seconds);
 assert.deepEqual(v.labels.map(x=>x.id),v.order);assert.equal(new Set(v.order).size,3);
 assert.ok(fs.readFileSync(new URL('../public/visuals/source-watch/'+v.url.split('/').at(-1),import.meta.url),'utf8').includes('viewBox="0 0 420 300"'));
 assert.ok(v.en.alt&&v.es.alt);
 for(const [i,c] of r.scene.cues.entries()){assert.equal(c.highlight,i);assert.ok(c.at>0&&c.at<r.end-r.start);if(i)assert.ok(c.at-r.scene.cues[i-1].at>=6);}
 for(const l of v.labels){assert.ok(l.en&&l.es&&l.detail.en&&l.detail.es);assert.ok(l.x_pct>0&&l.x_pct<100&&l.y_pct>0&&l.y_pct<100);assert.doesNotMatch(l.detail.en+' '+l.detail.es,/\d/);}
});
