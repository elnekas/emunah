import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const index=read('../src/data/parsha-study-index.json');
const packages=new Map(index.books.map(x=>[x.id,read('../public/parsha-study/'+x.id+'.json')]));
const all=Array.from(packages.values()).flatMap(x=>x.lessons);
const unavailable=/docs\.google|gemini\.google|g\.co\/gemini|chatgpt\.com|uploaded:|<unk>|<script>|https?:\/\//i;
test('54 individual canonical lessons across all five books: stable URLs, exact order and one complete packet per book',()=>{
 assert.deepEqual(index.books.map(b=>packages.get(b.id).lessons.length),[12,11,10,10,11]);
 assert.equal(index.entries.length,54);assert.equal(all.length,54);
 assert.equal(new Set(index.entries.map(p=>p.id)).size,54);
 assert.equal(index.entries[0].id,'bereshit'); assert.equal(index.entries.at(-1).id,'vezot-haberakhah');
 for(const [i,l] of all.entries()){
  assert.equal(l.n,i+1); assert.match(l.id,/^[a-z][a-z-]+$/);
  assert.deepEqual(index.entries[i],Object.fromEntries(['n','id','name','he','book','range','verses'].map(k=>[k,l[k]])));
  assert.match(l.range,/^\d+:\d+[–-][\d:]+$/); assert.equal(l.aliyot.length,7);
 }
});
test('every one of the 378 aliquot pairs and all 54 context blocks retain Spanish, exact reference text and matched refs',()=>{
 const inspect=(row,refs)=>{
  assert.ok(row.en.trim()&&row.es.trim());
  assert.ok(!unavailable.test(row.en+' '+row.es));
  for(const id of row.refs)assert.ok(refs[id],`Missing footnote ${id}`);
 };
 const referenced=new Set();
 for(const [k,data] of packages){
  const refs=data.references;
  for(const r of Object.values(refs)){assert.ok(r.title.trim());assert.ok(!unavailable.test(r.title));if(r.href)assert.match(r.href,/^https:\/\/(?:[^.]+\.)*(?:sefaria\.org(?:\.il)?|chabad\.org|chabadtorah\.com|hebrewbooks\.org|wikisource\.org|hebcal\.com|mechon-mamre\.org|alachot\.com)\//);}
  inspect(data.intro,refs);
  for(const lesson of data.lessons){
   assert.equal(lesson.book,k);
   assert.ok(!('source' in lesson)&&!('recordingTimeline' in lesson));
   for(const f of ['stage','cast','inquiry'])inspect(lesson[f],refs);
   for(const [i,a] of lesson.aliyot.entries()){
    assert.equal(a.n,i+1);assert.match(a.range,/^\d+:\d+[–-][\d:]+$/);assert.ok(a.title.length>=4&&a.title.length<=55);
    for(const f of ['pshat','inner'])inspect(a[f],refs);
    for(const id of a.rangeRefs)assert.ok(refs[id]);
    for(const n of a.related)assert.ok(lesson.related.includes(n));
   }
   for(const n of lesson.related){assert.ok(data.notes[n]);referenced.add(n);}
  }
  for(const n of Object.values(data.notes)){
   assert.match(n.titleEs,/\S/); assert.equal(n.blocks.length,3);
   for(const r of n.blocks)inspect(r,refs);
  }
 }
 assert.deepEqual([...referenced].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
 const bb=all.find(l=>l.id==='beshalach');assert.deepEqual(bb.aliyot[3].related,[5,6]);assert.deepEqual(bb.related,[5,6,9]);assert.ok(packages.get('shemot').notes[5].titleEs.includes('14:26–15:26'));
 assert.equal(all[0].aliyot[0].range,'1:1–2:3');
 assert.equal(all.at(-1).aliyot.at(-1).range,'34:1–12');
 assert.match(all.at(-1).inquiry.es,/33:27[–-]34:12/);
});
