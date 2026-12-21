// Run from repository root: node --test scripts/build-olam-sefaria-index.test.mjs.
// These are real-corpus tests, with no Sefaria network call and no model invocation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {corpusManifest,offlineFind} from '../base44/functions/olamKatanSourcePilot/wide-index.js';
test('entire Hebrew Rashi Torah edition indexed in five shards, with two searchable languages; every shard records exact editions',()=>{
  const r=corpusManifest.filter(x=>x.kind==='rashi');assert.equal(r.length,5);
  assert.equal(r.reduce((n,x)=>n+x.count,0),7816);assert.equal(corpusManifest.reduce((n,x)=>n+x.count,0),15255);
  assert.ok(r.every(x=>x.count>=1000&&x.editions.every(v=>v.license==='Public Domain')));
  assert.ok(corpusManifest.every(x=>x.editions.every(v=>v.version&&v.license&&v.source)&&x.editions.map(e=>e.language).join(',')==='he,en'));
});
test('two questions outside the old Rashi packet independently resolve to different actual passages',async()=>{
  for(const [query,want] of [['forgotten sheaf','Rashi on Deuteronomy 24:19:1'],['birds nest eggs','Rashi on Deuteronomy 22:6:1']]){
    const [result]=await offlineFind({personaId:'rashi',query});assert.equal(result.ref,want);assert.equal(result.source,'sefaria-export');
  }
});
test('new subject, new speaker: retriever isolates relevant corpora',async()=>{
  const joseph=await offlineFind({personaId:'yosef',terms:['dream','sheaves']});assert.equal(joseph[0].ref,'Genesis 37:7');
  const moshe=await offlineFind({personaId:'moshe',query:'burning bush'});assert.equal(moshe[0].ref,'Exodus 3:2');
  const rambam=await offlineFind({personaId:'rambam',query:'anger temper'});assert.ok(rambam.some(r=>r.ref==='Mishneh Torah, Human Dispositions 2:3'));
  const ramchal=await offlineFind({personaId:'ramchal',query:'zeal diligence'});assert.ok(ramchal.length>0&&ramchal.every(r=>['Mesillat Yesharim','Derekh Hashem'].includes(r.work)));
});
test('unknown words and spoofed personas do not return plausible-looking default citations',async()=>{
  for(const arg of [{personaId:'rashi',query:'qxxzzyyyy'},{personaId:'__proto__',query:'sheaf'},{personaId:'constructor',query:'sheaf'},{personaId:'rashi',terms:[],query:''}])assert.deepEqual(await offlineFind(arg),[]);
});