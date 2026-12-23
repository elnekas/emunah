import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingRows,discussId,displayLocator,COPY} from '../src/components/olam-katan/reviewed-reading-model.mjs';
const read=id=>JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+id+'.json',import.meta.url))).entries;
const all=Object.fromEntries(['sarah','rivkah','rachel','yitzchak'].map(id=>[id,read(id)]));
const mixed=Object.values(all).flat(),pick=all.rachel[0];
test('86 real commentary entries appear only in the chosen individual shelf',()=>{
 let total=0,eligible=0,browseOnly=0;
 for (const [persona,orig] of Object.entries(all)){
  const visible=readingRows(mixed,persona,true);
  assert.deepEqual(visible,orig);
  assert.deepEqual(readingRows(mixed,persona,false),[]);
  for(const row of visible) {
   ++total;
   if(row.usePolicy==='display-and-attributed-context') {
    ++eligible; assert.equal(discussId(visible,row.id,false,null),row.id);
   } else { ++browseOnly; assert.equal(discussId(visible,row.id,false,null),null); }
   assert.equal(discussId(visible,row.id,true,null),null);
   assert.equal(discussId(visible,row.id,false,row.id),null);
   assert.equal(discussId(visible,'nonexistent-id',false,null),null);
  }
 }
 assert.deepEqual([total,eligible,browseOnly],[86,58,28]);
});
test('refuse unscoped, malformed, conflated and unlicensed row displays',()=>{
 const bad=[{url:'http://www.sefaria.org/a'},{url:'https://www.sefaria.org.evil.example/a'},{url:'https://test@www.sefaria.org/a'},
 {personaIds:['rachel','sarah']},{license:'unknown'},{hebrew:''},{version:''},{kind:'torah'},{evidenceRole:'own-memory'},{excerptParts:0}];
 for(const delta of bad) assert.deepEqual(readingRows([{...pick,...delta}],'rachel',true),[]);
 assert.deepEqual(readingRows([pick,pick],'rachel',true),[]);
 assert.deepEqual(readingRows([pick],'leah',true),[]);
 assert.deepEqual(readingRows([pick],'rachel',1),[]);
});
test('all three locales have distinct controls; precise ref including comment number survives translation',()=>{
 assert.deepEqual(Object.keys(COPY.he).sort(),Object.keys(COPY.en).sort());
 assert.deepEqual(Object.keys(COPY.es).sort(),Object.keys(COPY.en).sort());
 for(const row of mixed) {
  const suffix=row.canonicalRef.match(/Genesis (.+)$/)[1];
  for (const lang of ['en','es','he']) assert.ok(displayLocator(row,lang).endsWith(suffix));
  assert.ok(/[א-ת]/u.test(displayLocator(row,'he')));
 }
});
