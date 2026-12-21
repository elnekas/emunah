import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const file=new URL('../public/olam-katan/ledger-source-citations.json',import.meta.url);
const {version,entries}=JSON.parse(readFileSync(file,'utf8'));
const get=id=>{const e=entries.find(a=>a.id===id); assert.ok(e,id);return e};
const subjects=['avraham','yosef','moshe','rashi','rambam','ramchal'];
const expected=['author','hebrew','id','keywords','kind','license','licenseUrl','parshaIds','personaIds','ref','url','version','versionSource'].sort();
const plain=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[^א-ת]+/gu,' ').trim();
const editions=new Map([
  ['Tanach with Text Only','Public Domain'],["Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934",'Public Domain'],
  ['Sefaria Vocalized Edition','CC0'],['Wikisource Mishneh Torah','CC-BY-SA'],['Handwritten Manuscript EH 47 C 32. 1896','Public Domain'],['Shechem Messilat Yesharim','Public Domain']
]);
test('source keys are unique, globally addressable, shaped for offline chat, and role-scoped',()=>{
  assert.equal(version,1);assert.ok(entries.length>=48);
  for(const k of ['id','ref','url'])assert.equal(new Set(entries.map(v=>v[k])).size,entries.length,k);
  for(const e of entries){
    assert.deepEqual(Object.keys(e).sort(),expected,e.id);assert.match(e.id,/^[a-z][a-z0-9-]{3,59}$/);
    assert.ok(e.personaIds.length&&e.personaIds.every(p=>subjects.includes(p)));assert.equal(new Set(e.personaIds).size,e.personaIds.length);
    assert.ok(Array.isArray(e.parshaIds)&&e.parshaIds.every(n=>Number.isInteger(n)&&n>=1&&n<=54));
    assert.ok(e.keywords.length>=3&&e.keywords.every(s=>typeof s==='string'&&s.trim()));
    assert.ok(['torah','commentary','work'].includes(e.kind));assert.equal(e.author===null,e.kind==='torah');if(e.kind!=='work')assert.ok(e.parshaIds.length);
    assert.match(e.hebrew,/[א-ת]{2}|[א-ת][\u0591-\u05c7]/);assert.doesNotMatch(e.hebrew,/<[^>]+>|&(?:nbsp|amp|lt|gt);|\[object Object\]|\ufffd/);
    const u=new URL(e.url);assert.equal(u.origin,'https://www.sefaria.org');assert.ok(!u.search&&!u.hash);
    const expectedRef=e.ref.match(/^(.*) (\d+(?::\d+)*(?:-\d+)?)$/);assert.ok(expectedRef,e.ref);
    assert.equal(decodeURI(u.pathname),'/' + expectedRef[1].replaceAll(' ','_')+'.'+expectedRef[2].replaceAll(':','.'));
    assert.equal(editions.get(e.version),e.license,'unreviewed edition or license '+e.id);
    assert.equal(e.licenseUrl,{'Public Domain':null,'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','CC-BY-SA':'https://creativecommons.org/licenses/by-sa/4.0/'}[e.license]);
    assert.match(e.versionSource,/^https?:\/\//);
  }
  for(const p of subjects)assert.ok(entries.filter(e=>e.personaIds.includes(p)).length>=5,p);
});
test('separate biblical episode, attributed commentary and author’s own work',()=>{
  assert.equal(get('avraham-egypt').kind,'torah');
  assert.equal(get('ramban-avraham-egypt').author,'Ramban');
  assert.ok(plain(get('ramban-avraham-egypt').hebrew).includes('חטא'));
  assert.equal(get('avraham-departure').hebrew.split('\n').length,4);
  assert.equal(get('avraham-egypt').hebrew.split('\n').length,7);
  assert.match(plain(get('rashi-yosef-dreams').hebrew),/נתקיימו/);
  assert.match(plain(get('ramban-yosef-dreams').hebrew),/בהפך/);
  assert.equal(get('sforno-moshe-suffering').author,'Sforno');
  assert.equal(get('rashi-gossip').ref,'Rashi on Leviticus 19:16:1');
  for(const [p,a,k] of [['rashi','Rashi','commentary'],['rambam','Rambam','work'],['ramchal','Ramchal','work']]){
    assert.ok(entries.filter(e=>e.personaIds.includes(p)).every(e=>e.kind===k&&e.author===a));}
  assert.deepEqual(get('ramchal-enthusiasm').parshaIds,[]);
  for(const e of entries.filter(e=>e.kind==='work'))assert.deepEqual(e.parshaIds,[]);
});
test('reviewed original language, canonical references, editions and licenses match the pinned Sefaria export snapshot',()=>{
  // New sources can be appended; editing an existing excerpt requires a new edition audit and pin.
  const verified=entries.slice(0,48).map(e=>[e.id,e.ref,e.version,e.license,e.hebrew]);
  assert.equal(createHash('sha256').update(JSON.stringify(verified)).digest('hex'),'80fdbe7de623fc36fc0415c8b3213f8b5d1fe544295912e37601e9f39c75c337');
});
