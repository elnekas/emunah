import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {score,marks,beatIds,titles,joined,view} from '../public/olam-katan/stage/miketz-local/a6-score.js';
import {travelers} from '../public/olam-katan/stage/miketz-local/a5-score.js';
const root=new URL('../public/olam-katan/stage/miketz-local/a6-media/',import.meta.url),m=JSON.parse(readFileSync(new URL('manifest.json',root)));
test('A6 original Chris track and local Workshop assets match the canonical clock and hashes',()=>{
 assert.deepEqual(m.audio.en.beats,beatIds.map((id,i)=>({id,visualStart:marks[i],visualEnd:marks[i+1]})));assert.equal(m.audio.en.duration,57.12);
 assert.deepEqual(Object.keys(m.props).sort(),['donkey-fodder','water-pitcher']);for(const a of [...Object.values(m.props),m.audio.en])assert.equal(createHash('sha256').update(readFileSync(new URL(a.url,root))).digest('hex'),a.sha256);
});
test('A6 uses the right brothers before and after Shimon comes out, and ends before the meal',()=>{
 const names=t=>score(t).cast.map(o=>o.asset); assert.deepEqual([...names(4),...names(7)],travelers);assert.equal(joined.length,11);assert.equal(new Set(joined).size,11);
 assert.equal(names(30).includes('shimon'),false);assert.equal(names(34).includes('shimon'),true);assert.deepEqual(names(37),['water-pitcher','donkey-fodder']);assert.deepEqual(names(56),['yosef-viceroy','binyamin']);
 const shots=new Set();for(let x=0;x<=5712;x++){const s=score(x/100);shots.add(s.shot);assert.ok(titles[s.shot]&&view[s.site]);assert.equal(s.location,'egypt');assert.equal(new Set(s.cast.map(c=>c.name)).size,s.cast.length);}
 assert.equal(shots.size,Object.keys(titles).length);
});
