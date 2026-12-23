import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize,searchKey,validLink,safeSource} from '../src/lib/torah-lexicon.js';
import {activeStudyArea,withStudyLanguage} from '../src/lib/study-navigation.js';
const data=JSON.parse(readFileSync(new URL('../public/torah-lexicon/entries.json',import.meta.url)));
test('indexed definitions have unique stable ids and bilingual text',()=>{
 assert.equal(new Set(data.map(x=>x.id)).size,data.length);
 for(const e of data){assert.ok(e.definition.en&&e.definition.es);assert.ok(e.courses.length);assert.ok(e.links.every(l=>validLink(l.href)));assert.ok(e.sources.every(s=>safeSource(s.url)));assert.ok(!('evidence' in e));}
});
test('all courses and exact 54 parsha paths',()=>{
 const lessons=new Set(data.flatMap(e=>e.links.filter(l=>l.type==='lesson').map(l=>l.href.split('#')[0])));
 assert.equal([...lessons].filter(l=>l.startsWith('/lesson/')).length,24);
 assert.equal([...lessons].filter(l=>l.startsWith('/courses/inner-parsha/')).length,54);
 assert.equal([...lessons].filter(l=>l.startsWith('/courses/jewish-calendar/')).length,3);
});
test('search and safe destinations',()=>{
 assert.equal(normalize('Néfesh'),'nefesh');assert.equal(normalize('נֶפֶשׁ'),'נפש');assert.ok(searchKey(data.find(e=>e.id==='emunah')).includes('faith'));assert.ok(!validLink('//bad.example'));assert.ok(!safeSource('https://www.sefaria.org.bad.example'));
});
test('legacy library, course links and new route',()=>{
 assert.equal(activeStudyArea('/','?view=sources&source=T26&t=1127.1'),'sources');
 assert.equal(activeStudyArea('/emunah','?view=lessons'),'curriculum');
 assert.equal(activeStudyArea('/lexicon',''),'lexicon');
 assert.equal(withStudyLanguage('/?view=sources&source=T26&t=1127.1','es'),'/?view=sources&source=T26&t=1127.1&lang=es');
 assert.equal(withStudyLanguage('/courses/jewish-calendar/rosh-chodesh#two-clocks','es'),'/courses/jewish-calendar/rosh-chodesh?lang=es#two-clocks');
});
