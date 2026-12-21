import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as fs} from 'node:fs';
import {createHash} from 'node:crypto';
import {decodeRamchalShard,selectRamchalSources,expandRamchalShelf,loadRamchalCorpus} from '../src/lib/olam-katan-ramchal-corpus.js';
import {wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
const dir=new URL('../public/olam-katan/ramchal/',import.meta.url);
const read=(file)=>fs(new URL(file,dir),'utf8');
const mf=JSON.parse(read('manifest.json'));
const docs=mf.books.flatMap(b=>b.shards.flatMap(sh=>decodeRamchalShard(b,JSON.parse(read(sh.path)))));
test('local corpus preserves audited canonical refs, short questions, long text slices and edition hashes',()=>{
 assert.equal(mf.books.length,9);
 let segments=0;
 for(const b of mf.books){
  assert.equal(b.nodes.reduce((n,x)=>n+x[1],0),b.segments);
  segments+=b.segments;
  const subset=docs.filter(s=>s.corpusBook===b.id);assert.equal(new Set(subset.map(s=>s.ref)).size,b.segments);
  assert.equal(subset.length,b.excerpts);
  for(const sh of b.shards)assert.equal(createHash('sha256').update(read(sh.path)).digest('hex'),sh.sha256);
 }
 assert.equal(segments,3819);assert.equal(new Set(docs.map(s=>s.id)).size,docs.length);
 assert(docs.every(s=>s.personaIds.length===1&&s.personaIds[0]==='ramchal'&&s.author==='Ramchal'&&s.hebrew.length<=1450));
 assert(!docs.some(s=>s.ref.includes('HaMelitzah, Epilogue')||s.ref==='Asarah Perakim LeRamchal 1:2'||s.ref==='Kalach Pitchei Chokhmah 104:3'));
 const daat=docs.filter(s=>s.corpusBook==='daat');
 for(let i=1;i<=195;i++)assert(daat.some(s=>s.ref==="Da'at Tevunot "+i));
 assert(daat.every(s=>s.url.startsWith('https://he.wikisource.org/wiki/')&&s.sourceSpeaker&&s.licenseUrl.endsWith('/by-sa/4.0/')));
 assert(daat.some(s=>s.ref==="Da'at Tevunot 18"&&s.hebrew.includes('מאן דאכיל')&&s.sourceSpeaker==='אמר השכל'));
});
test('native questions find exact topic passages across English, Spanish and Hebrew without ad hoc live search',()=>{
 const examples=[
  ['Why does it feel embarrassing to receive a gift I have not earned?',/Da.at Tevunot 18$/],
  ['Am I stealing time from my employer when I check personal email at work?',/Mesillat Yesharim 11:(8|9|10|11|12)$/],
  ['¿Cómo puede la adulación afectar mi humildad?',/Mesillat Yesharim 23:18$/],
  ['מה קורה לנשמה בזמן השינה והחלומות?',/On the Soul and Its Activities 6$/]
 ];
 for(const [q,target] of examples){
  const selected=selectRamchalSources(docs,q);
  assert(selected.some(s=>target.test(s.ref)),q+': '+selected.map(s=>s.ref));
  assert(selected.length<=6&&selected.reduce((n,s)=>n+s.hebrew.length,0)<=6500);
  const payload=wrapLedgerCitationTurn({message:q,sources:selected});
  assert.deepEqual(offeredLedgerIds(payload),selected.map(s=>s.id));
  const model=[{role:'user',content:payload},{role:'assistant',content:'My reflection. [[OK_SRC:'+selected[0].id+']] [[OK_SRC:invented-id]]'}];
  assert.deepEqual(annotateLedgerMessages(model,docs)[1].ledgerSources.map(s=>s.id),[selected[0].id]);
 }
});
test('exact edition references, chapter scope, and an immediate follow-up retain their intended selection',()=>{
 const exact=selectRamchalSources(docs,"Da'at Tevunot 18");
 assert(exact.length&&exact.every(s=>s.ref==="Da'at Tevunot 18"));
 assert(selectRamchalSources(docs,'Mesillat Yesharim chapter 2').every(s=>s.ref.startsWith('Mesillat Yesharim 2:')));
 assert.deepEqual(selectRamchalSources(docs,'Can you explain that?',exact.map(s=>s.id)).map(s=>s.ref),[...new Set(exact.map(s=>s.ref))]);
});
test('corpus intake fetches only same-origin static files; English terms do not enter the native prompt',async()=>{
 const calls=[],was=globalThis.fetch;
 try{
  globalThis.fetch=async(url)=>{calls.push(url);assert(url.startsWith('/olam-katan/ramchal/'));return new Response(read(url.split('/').pop()))};
  const one=await loadRamchalCorpus(),n=calls.length,two=await loadRamchalCorpus();
  assert.equal(one.length,docs.length);assert.equal(one,two);assert.equal(calls.length,n);
  const shelf=expandRamchalShelf([],one),q='tzedakah and humility',s=selectRamchalSources(shelf,q);
  const native=wrapLedgerCitationTurn({message:q,sources:s});
  assert(!native.includes('indexTerms'));assert(!native.includes('versionSource'));assert.equal(calls.length,n);
 }finally{globalThis.fetch=was}
});
