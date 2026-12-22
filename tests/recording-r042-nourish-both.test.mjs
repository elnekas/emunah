import {draftNourishRow,refineR042NourishBoth} from '../src/data/recording-r042-nourish-both.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source='EMU-L26-R042';
const current=[{id:'rest',start:1896.48,end:1927.59},{id:'late-hunger',start:2169.77,end:2198.26}];
test('adds just one nonoverlapping R042 window with old rows untouched',()=>{
 const rows=refineR042NourishBoth(source,current);
 assert.deepEqual(rows.map(x=>x.id),['rest','R042-NOURISH-BOTH-198111','late-hunger']);
 assert.strictEqual(rows[0],current[0]);assert.strictEqual(rows[2],current[1]);
 assert.strictEqual(refineR042NourishBoth(source,rows),rows);
 assert.strictEqual(refineR042NourishBoth('EMU-L26-R041',current),current);
 const occupied=[...current,{id:'competing',start:2000,end:2001}];
 assert.strictEqual(refineR042NourishBoth(source,occupied),occupied);
});
test('original-clock anchors and backwards seek, half-open bounds',()=>{
 const row=draftNourishRow();
 const active=t=>row.start<=t&&t<row.end?row.scene.explanatory.labels[row.scene.cues.filter(c=>c.at<=t-row.start+1e-9).at(-1)?.highlight]?.id:undefined;
 assert.deepEqual([1981.10,1983.83,1989.35,1995.07,2015.49,2026.44,1989.35,2030.38].map(active),[undefined,'learn','growth','dignity','talents','together','growth',undefined]);
});
test('all cues, art and bilingual labels use valid IDs and coordinates',()=>{
 const row=draftNourishRow(),v=row.scene.explanatory;
 assert.equal(row.lesson,'A09');assert.equal(row.ordinal,undefined);
 assert.deepEqual(v.labels.map(x=>x.id),v.order);
 for(const label of v.labels){assert.ok(label.en&&label.es&&label.detail.en&&label.detail.es&&label.x_pct>=0&&label.x_pct<=100&&label.y_pct>=0&&label.y_pct<=100);}
 assert.ok(row.scene.cues.every(c=>c.at>=0&&c.at<row.end-row.start&&c.highlight>=0));
 assert.ok(fs.readFileSync(new URL('../public/visuals/source-watch/'+v.url.split('/').at(-1),import.meta.url),'utf8').includes('viewBox="0 0 420 300"'));
});
