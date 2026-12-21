import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const load=filename=>JSON.parse(readFileSync(new URL('../public/olam-katan/'+filename,import.meta.url),'utf8'));
const {version,entries}=load('ledger-source-citations-ancestral.json');const core=load('ledger-source-citations.json');
const editions=new Map([
  ['Tanach with Text Only',['Public Domain',[null]]],
  ["Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934",['Public Domain',['Rashi']]],
  ['Sefaria Vocalized Edition',['CC0',['Ramban','Radak','Sforno']]],
  ['daat',['Public Domain',['Rashbam']]],
  ['Piotrkow, 1907-1911',['Public Domain',['Ibn Ezra']]],
  ['Wikisource Bereshit Rabbah',['CC-BY-SA',['Bereshit Rabbah']]],
]);
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[^א-ת]+/gu,' ').trim();
const get=id=>{const row=entries.find(e=>e.id===id);assert.ok(row,id);return row};
test('ancestral shard expands both narrative arcs without repeating a source in the core shard',()=>{
  assert.equal(version,1);
  assert.equal(entries.length,39);
  for(const key of ['id','ref','url']){
    const all=[...core.entries,...entries];
    assert.equal(new Set(all.map(e=>e[key])).size,all.length,key);
  }
  for(const [p,expected,min] of [['avraham',[3,4,5],20],['yosef',[9,10,11,12],19]]){
    const s=entries.filter(e=>e.personaIds.includes(p));assert.equal(s.length,min,p);
    const parshas=[...new Set(s.flatMap(e=>e.parshaIds))].sort((a,b)=>a-b);
    assert.deepEqual(parshas,expected,p);
  }
});
test('quote provenance is exact, licensed, and separate from persona interpretation',()=>{
  for(const e of entries){
    assert.match(e.id,/^[a-z][a-z0-9-]{3,59}$/);
    assert.ok(e.personaIds.length&&e.personaIds.every(s=>['avraham','yosef','rashi'].includes(s)),e.id);
    assert.equal(e.personaIds.includes('rashi'),e.author==='Rashi',e.id);
    assert.equal(e.author===null,e.kind==='torah',e.id);
    assert.ok(e.parshaIds.length===1&&Number.isInteger(e.parshaIds[0]));
    assert.equal(typeof e.hebrew,'string');assert.match(e.hebrew,/[א-ת]/);
    assert.doesNotMatch(e.hebrew,/<[^>]+>|&(nbsp|amp|lt|gt|quot);|\ufffd/);
    const [license,authors]=editions.get(e.version)??[];assert.equal(e.license,license);assert.ok(authors?.includes(e.author),e.id);
    assert.equal(e.licenseUrl,{'Public Domain':null,'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','CC-BY-SA':'https://creativecommons.org/licenses/by-sa/4.0/'}[license]);
    assert.match(e.versionSource,/^https?:\/\//);
    const u=new URL(e.url);assert.equal(u.origin,'https://www.sefaria.org');assert.ok(!u.search&&!u.hash);
    const [work,ref]=e.ref.split(/ (?=\d)/);
    assert.equal(decodeURI(u.pathname),'/' + work.replaceAll(' ','_')+'.'+ref.replaceAll(':','.'));
    assert.ok(e.keywords.length>=6&&e.keywords.some(s=>/[א-ת]/.test(s)),e.id);
  }
  assert.equal(get('midrash-avraham-palace').kind,'commentary');
  assert.match(plain(get('midrash-avraham-palace').hebrew),/משל לאחד/);
  assert.match(plain(get('rashi-yosef-sale').hebrew),/בני יעקב את יוסף מן הבור/);
  assert.match(plain(get('rashbam-yosef-sale').hebrew),/ומכרוהו המדיינים/);
  assert.match(plain(get('ramban-avraham-hagar').hebrew),/וגם אברהם בהניחו לעשות כן/);
});
test('ancestral Hebrew excerpts match audited Sefaria export snapshot',()=>{
  const exact=entries.map(v=>[v.id,v.ref,v.version,v.license,v.hebrew,v.versionSource]);
  assert.equal(createHash('sha256').update(JSON.stringify(exact)).digest('hex'),'76727f23584e474f44663c9867d87d96f5bf8dfadde6ebac3add42c31f225d01');
});
