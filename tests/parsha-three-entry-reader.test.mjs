import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,readFileSync} from 'node:fs';
import {entries,readerIds,readerTerms,supported} from '../src/data/parsha-atlas-reader.js';
test('every student field, reading step, and source caption has independent EN ES and HE wording',()=>{
 const requireLex=x=>{assert.deepEqual(Object.keys(x).sort(),['en','es','he']);for(const l of supported)assert.equal(typeof x[l],'string');assert.match(x.he,/[\u0590-\u05FF]/);assert.ok(x.en&&x.es&&x.he)};
 for(const x of Object.values(readerTerms))requireLex(x);
 for(const [id,e] of Object.entries(entries)){for(const k of ['title','kind','tag','story','world','inner','reflect'])requireLex(e[k]);for(const s of e.steps){requireLex(s.title);requireLex(s.body);assert.ok(s.url.startsWith('https://www.sefaria.org/'))};for(const r of e.refs){ requireLex(r.title);assert.ok(r.path.startsWith('https://www.sefaria.org/'))};assert.equal(new Set(e.connections).size,e.connections.length); for(const k of e.connections){assert.ok(readerIds.includes(k));assert.ok(entries[k].connections.includes(id))};}
 assert.equal(entries['lech-lecha'].steps.length,7);assert.equal(entries.avraham.steps.length,5);assert.equal(entries.moach.steps.length,0);
 assert.deepEqual(entries['lech-lecha'].steps.map(x=>x.verse),['12:1–13','12:14–13:4','13:5–18','14:1–20','14:21–15:6','15:7–17:6','17:7–27']);
});
test('thematic echo is not an encounter and no raw inputs are shared',()=>{
 assert.match(entries.avraham.steps[3].body.en,/not a character/);assert.match(entries.avraham.steps[4].body.en,/not a meeting/);
 const text=JSON.stringify({entries,readerTerms});assert.doesNotMatch(text,/\bledger\b|sourceMappingURL|gemini\.google|drive\.google|G-d/);
 const path=new URL('../public/visuals/atlas-reader/',import.meta.url);for(const fn of ['avraham.webp','tent.webp']){const buf=readFileSync(new URL(fn,path));assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP');assert.ok(!buf.includes(Buffer.from('EXIF')));assert.ok(!buf.includes(Buffer.from('XMP ')))}
});
test('Gateway and eleven-entry publication stays local, inside the course and has no automatic sound',()=>{
 assert.equal(readerIds.length,11);assert.equal(entries.bereshit.steps.length,7);
 const gate=readFileSync(new URL('../src/components/parsha/AtlasGateway.jsx',import.meta.url),'utf8');
 const res=readFileSync(new URL('../src/components/parsha/AtlasResource.jsx',import.meta.url),'utf8');
 assert.match(gate,/Midrash_Tanchuma,_Pekudei\.3\.3/);assert.match(gate,/Zohar,_Terumah\.61\.635/);
 assert.doesNotMatch(res,/\sautoPlay|setTimeout|fetch\(['"]https?:/);assert.match(res,/preload="none"/);assert.match(res,/onClick=\{change\}/);assert.match(res,/localStorage.getItem\(muteKey\)/);
 const data=readFileSync(new URL('../public/audio/olam-katan-entrance.mp3',import.meta.url));
 assert.equal(data.length,120541);assert.ok(data.length<150_000);
});
