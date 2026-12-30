import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyReading,effectiveRegion,selectWeeklyEntry,setupWeeklyGate} from '../public/olam-katan/runtime/weekly-parsha.js';
import {worldTarget} from '../public/olam-katan/runtime/part-ETE24EHO.js';
import {start,schedule} from '../public/olam-katan/runtime/weekly-parsha-data.js';
import {readFileSync} from 'node:fs';
const on=(day,region,zone='Asia/Jerusalem')=>weeklyReading(new Date(day+'T12:00:00Z'),region,zone);
test('this week and both regional schedules; actual divergence and reunion',()=>{
 for(const r of ['israel','diaspora'])assert.deepEqual(on('2026-12-22',r).ids,[12]);
 assert.deepEqual(on('2026-05-30','israel').ids,[36]);
 assert.deepEqual(on('2026-05-30','diaspora').ids,[35]);
 assert.deepEqual(on('2026-05-23','israel').ids,[35]);
 assert.equal(on('2026-05-23','diaspora').holiday,true);
 assert.equal(on('2026-05-23','diaspora').readingDate,'2026-05-30');
});
test('doubled portions support both entry targets and holiday labels are accurate',()=>{
 const d=on('2026-04-25','diaspora');
 assert.deepEqual(d.ids,[29,30]);
 assert.equal(selectWeeklyEntry('https://example.test/?inside=1',d).searchParams.get('entry'),'parsha:29');
 assert.equal(selectWeeklyEntry('https://example.test/?inside=1',d,'30').searchParams.get('entry'),'parsha:30');
 assert.equal(selectWeeklyEntry('https://example.test/?inside=1',d,'999').searchParams.get('entry'),'parsha:29');
 const h=on('2026-10-03','israel');assert.equal(h.holiday,true);assert.equal(h.readingDate,'2026-10-10');assert.deepEqual(h.ids,[1]);
});
test('timezone-specific civil day and automatic region, manual override',()=>{
 assert.equal(effectiveRegion('auto','Asia/Jerusalem'),'israel');
 assert.equal(effectiveRegion('auto','America/New_York'),'diaspora');
 assert.equal(effectiveRegion('diaspora','Asia/Jerusalem'),'diaspora');
 assert.equal(effectiveRegion('israel','America/New_York'),'israel');
 const t=new Date('2026-12-20T01:00:00Z');
 assert.deepEqual(weeklyReading(t,'auto','Asia/Jerusalem').ids,[12]);
 assert.deepEqual(weeklyReading(t,'auto','America/New_York').ids,[11]);
});
test('all calendar IDs correspond to native 3D stages; explicit deep links stay unchanged',()=>{
 for(const row of schedule) for(const n of row) if(n){
  for(const id of (n<0?[-n,-n+1]:[n]))assert.deepEqual(worldTarget('parsha:'+id),{mode:'stage',pid:id,idx:0});
 }
 for(const entry of ['parsha:3','actor:yosef','item:menorah','tier:moach']){
  const url='https://example.test/?atlas=reader&entry='+entry+'&lang=he';
  assert.equal(selectWeeklyEntry(url,on('2026-12-22','israel')).href,new URL(url).href);
 }
 assert.equal(weeklyReading(new Date('2102-01-01T12:00:00Z'),'israel','UTC'),null);
});
test('real welcome path resolves weekly selection before the 3D launch and retains the reader path',()=>{
 const html=readFileSync('public/olam-katan/index.html','utf8'),boot=readFileSync('public/olam-katan/runtime/open.js','utf8');
 assert.match(html,/id="ok-reading-region"/);assert.match(html,/id="ok-week-portion"/);
 // The module URL may be versioned for media/cache updates; the weekly bootstrap must still be loaded.
 assert.match(html,/<script type="module" src="\.\/runtime\/open\.js\?v=[a-zA-Z0-9-]+"><\/script>/);
 assert.match(boot,/import \{setupWeeklyGate\} from '\.\/weekly-parsha\.js';/);assert.match(boot,/let y=weeklyGate.entry\(s\(\)\);/);
 assert.match(boot,/!s\(\).searchParams.has\("entry"\)/);
 assert.ok(boot.indexOf('weeklyGate.entry(s())')<boot.indexOf('await import("./part-6NYE7JF7.js'));
});

test('blocked browser storage cannot break the welcome boot',()=>{
 const region={value:'',addEventListener(){}},doc={getElementById:id=>id==='ok-reading-region'?region:{}};
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('Storage blocked')}});
 try{assert.doesNotThrow(()=>setupWeeklyGate({doc,zone:'Asia/Jerusalem'}));assert.equal(region.value,'auto')}
 finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage}
});
