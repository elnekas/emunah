import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeRamchalShard,selectScopedRamchalTurn} from '../src/lib/olam-katan-ramchal-corpus.js';
import {wrapRamchalTurn,readRamchalScopeHistory} from '../src/lib/olam-katan-ramchal-grounding.js';
const dir=new URL('../public/olam-katan/ramchal/',import.meta.url);
const read=f=>JSON.parse(readFileSync(new URL(f,dir),'utf8'));
const mf=read('manifest.json');
const rows=mf.books.flatMap(b=>b.shards.flatMap(s=>decodeRamchalShard(b,read(s.path))));
const stem='Derekh Hashem, Part One, On the Creator';
const refs=[1,2,3,4,5,6].map(n=>stem+' '+n);
const run=(q,prior)=>selectScopedRamchalTurn(rows,q,prior?.sources.map(s=>s.id)||[],prior?.scope);
const refsOf=x=>x.sources.map(s=>s.ref);
test('Broad Boreh question retrieves six actual foundational teachings, not an English homograph or arbitrary justice chapter',()=>{
 const bad=run('Derekh Hashem, Part Two, On Personal Providence section 4');
 assert(bad.sources.length);
 for(const q of [
 'what do we know about the bore','What do we know about Boreh?','What do we know about HaBore?',
 'What do we know about Bore Olam?','What do we know about the Creator?', 'What do we know about Hashem?',
 'What can we know about God in general?', 'Who is the Boreh?', 'What are the attributes of Hashem?', 'What are Hashem’s six attributes?',
 '¿Qué sabemos del Creador?', '¿Qué sabemos de Dios?', '¿Qué sabemos de Boré?',
 'מה אנחנו יודעים על הבורא?', 'מה אפשר לדעת על הבורא?', 'מה ידוע לנו על הקב״ה?'
 ]) for(const prior of [undefined,bad]){
  const t=run(q,prior);assert.deepEqual(refsOf(t),refs,q);
  assert.equal(t.scope.scopeKind,'topic');assert.equal(t.scope.topic,'creator');
  assert(t.sources.every(s=>s.author==='Ramchal'&&s.corpusBook==='dh'&&s.hebrew.length));
  assert(t.sources.reduce((n,s)=>n+s.hebrew.length,0)<=6500);
  const envelope=wrapRamchalTurn({message:q,scope:t.scope,sources:t.sources});
  assert.match(envelope,/six foundations/);assert.deepEqual(readRamchalScopeHistory([{role:'user',content:envelope}]).scope,t.scope);
 }
});
test('Exact chapter intent and context stay pinned; topic changes release stale scopes',()=>{
 const personal=run('Derekh Hashem, Part Two, On Personal Providence section 4');
 const linked=run('What does this passage say about the Creator?',personal);
 assert.equal(linked.scope.stem,personal.scope.stem);assert(refsOf(linked).every(ref=>ref.startsWith(personal.scope.stem)));
 const named=run('What do we know about the Creator in Derekh Hashem Part Two chapter 3?',personal);
 assert.notEqual(named.scope.stem,stem);
 const whole=run('what do we know about the bore',personal);
 const short=run('why?',whole);assert.deepEqual(refsOf(short),refs);
 const resume=selectScopedRamchalTurn(rows,'Tell me more',[],whole.scope);
 assert.deepEqual(refsOf(resume),refs);assert.deepEqual(refsOf(run('Can you elaborate?',whole)),refs);
 const newQ=run('Why does receiving an unearned gift feel shameful?',whole);
 assert.equal(newQ.scope,null);assert(newQ.sources.some(s=>s.ref==="Da'at Tevunot 18"));
 const specific=run('What is Hashem’s simplicity?',personal);
 assert.equal(specific.scope.stem,stem);assert(specific.sources.some(s=>s.ref===stem+' 5'));
 assert(specific.sources.some(s=>s.ref===stem+' 2'));
 const independence=run('What does it mean that Hashem is independent?',whole);
 assert.deepEqual(refsOf(independence),[stem+' 4',stem+' 3']);
 const peshitut=run('What is peshitut?');
 assert(peshitut.sources.some(s=>s.ref===stem+' 5'));
});
test('Do not reroute a different topic, explicit location, or English verb to Creator fundamentals',()=>{
 for(const q of ['Why does the Creator allow suffering?','What is the purpose of creation?','Why did you bore a hole?', 'What is the second chapter of Derekh Hashem about?']){
   const t=run(q);assert.notEqual(t.scope?.topic,'creator',q);assert.notDeepEqual(refsOf(t),refs,q);if(q.includes('bore a hole'))assert.equal(t.sources.length,0);
 }
 const t=run('What do we know about the Boreh in Derekh Hashem Part One chapter 2?');
 assert.notEqual(t.scope.stem,stem);
});

test('Creator overview is distinct from creation purpose, with exact primary chapter and topic reset',()=>{const prior=run('what do we know about the bore');const purpose='Derekh Hashem, Part One, On the Purpose of Creation';for(const q of ['What is the purpose of creation?','Why did Hashem create the world?','¿Cuál es el propósito de la creación?','מה תכלית הבריאה?']){const t=run(q,prior);assert.equal(t.scope.topic,'creation-purpose',q);assert.deepEqual(refsOf(t),[1,2,3,4,5].map(n=>purpose+' '+n),q);assert.deepEqual(refsOf(run('Tell me more',t)),[1,2,3,4,5].map(n=>purpose+' '+n));}});
