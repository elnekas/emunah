import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {score,marks,beatIds,titles,byAge,view} from '../public/olam-katan/stage/miketz-local/a7-score.js';
const root=new URL('../public/olam-katan/stage/miketz-local/a7-media/',import.meta.url),m=JSON.parse(readFileSync(new URL('manifest.json',root)));
test('A7 original Chris clock and four Workshop assets are intact',()=>{
 assert.deepEqual(m.audio.en.beats,beatIds.map((id,i)=>({id,visualStart:marks[i],visualEnd:marks[i+1]})));assert.equal(m.audio.en.duration,77.6);
 assert.equal(Object.keys(m.props).length,4);for(const a of [...Object.values(m.props),m.audio.en])assert.equal(createHash('sha256').update(readFileSync(new URL(a.url,root))).digest('hex'),a.sha256);
 assert.deepEqual(m.props['cup-sack'].frames.map(f=>f.name),['insert','concealed','reveal']);
});
test('A7 remains ordered, serves five equal portions against one, and reveals the same cup only at insertion and discovery',()=>{
 assert.equal(new Set(byAge).size,11);assert.equal(byAge.at(-1),'binyamin');assert.equal(score(21).cast.filter(a=>a.asset==='household-bread').length,6);
 assert.equal(score(28.5).cast[0].frame,'insert');assert.equal(score(31).cast[0].frame,'concealed');assert.ok(score(53).cast.every(a=>a.frame==='concealed'));assert.equal(score(57).cast[0].frame,'reveal');assert.deepEqual(score(62).cast.map(a=>a.asset),['binyamin','yehudah','shimon','loaded-donkey']);assert.ok(score(76.5).cast.some(a=>a.asset==='binyamin'));
 const shots=new Set();for(let x=0;x<=7760;x++){const s=score(x/100);shots.add(s.shot);assert.ok(titles[s.shot]&&view[s.site]);assert.equal(s.location,'egypt');assert.equal(new Set(s.cast.map(c=>c.name)).size,s.cast.length);}
 assert.equal(shots.size,Object.keys(titles).length);
});
