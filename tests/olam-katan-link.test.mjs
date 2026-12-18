import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {olamKatanHref} from '../src/lib/olam-katan-link.js';

test('Parsha links directly to the full Olam Katan entrance, with language but without forcing a subset or mode',()=>{
 for(const input of ['en','es','he',null,'fr','//other.example/','es&entry=limited']){
   const lang=['en','es','he'].includes(input)?input:'es';
   assert.equal(olamKatanHref(input),'/olam-katan/index.html?from=parsha&lang='+lang);
 }
 const page=readFileSync(new URL('../src/pages/Courses.jsx',import.meta.url),'utf8');
 assert.match(page,/course\.id==='inner-parsha'&&<a href=\{olamKatanHref\(olamLang\)\}/);
 assert.equal((page.match(/href=\{olamKatanHref/g)||[]).length,1);
 assert.doesNotMatch(page,/\/parsha-atlas\/|AtlasCourseEntry|AtlasResource|ParshaAtlas|atlas-reader/);
});
