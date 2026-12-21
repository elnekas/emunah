import test from 'node:test';
import assert from 'node:assert/strict';
import {DISCOVERY_TERMS,discoverSources} from '../base44/functions/olamKatanSourcePilot/discover.mjs';
const noOffline=async()=>[];
const obj=x=>({ok:true,json:async()=>x});
const pathR='Tanakh Commentary/Rishonim on Tanakh/Rashi/Torah/Rashi on Genesis';
const link=(author,base='Genesis 42:9',ref=author+' on '+base+':1')=>({ref,anchorRef:base,index_title:author+' on '+base.split(' ')[0],type:'commentary'});
test('online search is scoped to entire author works, discards snippets/other authors/mismatched metadata',async()=>{
 const sent=[];const rows=[
 ['Rashi on Genesis 18:1:5',pathR],['Rashi on Genesis 18:1:5',pathR],
 ['Siftei Chakhamim on Rashi on Genesis 18:1:5',pathR],['Rashi on Genesis 18:1:6','incorrect path'],
 ['Rashi on Genesis 18:1',pathR],['Rashi on Genesis 18:1:0',pathR],['Genesis 18:1',pathR]];
 const out=await discoverSources({personaId:'rashi',terms:['hospitality','visitor personal email@site.com'],localQuery:'private names should never escape',refs:['https://example.org']},{fetcher:async(url,req)=>{sent.push(String(url)+req.body);return obj({hits:{hits:rows.map(([ref,path])=>({_source:{ref,path,text:'do not trust search snippets'}}))}})},offlineFind:noOffline});
 assert.equal(out.length,1);assert.deepEqual([out[0].ref,out[0].author],['Rashi on Genesis 18:1:5','Rashi']);assert.equal(out[0].text,undefined);assert.match(sent[0],/Rashi on Isaiah/);assert.match(sent[0],/Rashi on Shabbat/);assert.match(sent[0],/אורחים/);assert.doesNotMatch(sent.join(''),/email|private names|https:\/\/example/);
});
test('character evidence is a verse and the actual distinct anchored commentators, not cross-references',async()=>{
 const checks=[];const fetcher=async url=>{checks.push(String(url));return obj([link('Rashi'),link('Ramban'),link('Ibn Ezra'),link('Rashi','Genesis 42:9','Rashi on Genesis 43:1:1'),link('Sforno','Genesis 44:1'),link('Unknown'),{...link('Ramban'),type:'reference'},link('Ramban','Genesis 42:9','Ramban on Genesis 42:9:1-20')]);};
 const out=await discoverSources({personaId:'yosef',parshaId:10,refs:['Genesis 42:9']},{fetcher,offlineFind:noOffline});
 assert.deepEqual(out.map(x=>x.author),[null,'Rashi','Ramban','Ibn Ezra']);assert.equal(out[0].kind,'torah');assert(out.slice(1).every(x=>x.kind==='commentary'&&x.baseRef==='Genesis 42:9'));
 const n=checks.length;assert.deepEqual(await discoverSources({personaId:'yosef',parshaId:9,refs:['Genesis 42:9']},{fetcher,offlineFind:noOffline}),[]);assert.equal(checks.length,n);
});
test('early appearance and exact cutoff across all books; related commentary cannot evade cutoff',async()=>{
 const o={fetcher:async()=>obj([]),offlineFind:noOffline};
 for(const [p,parsha,ref,ok] of [['avraham',2,'Genesis 11:26',true],['avraham',1,'Genesis 11:26',false],['yosef',7,'Genesis 30:24',true],['yosef',6,'Genesis 30:24',false],['yosef',8,'Genesis 33:2',true],['yosef',8,'Genesis 33:7',true],['moshe',13,'Exodus 6:1',true],['moshe',13,'Exodus 6:2',false],['avraham',12,'Genesis 50:19',false],['moshe',53,'Deuteronomy 34:2',false],['moshe',53,'Deuteronomy 34:8',false],['moshe',54,'Deuteronomy 34:12',true]])assert.equal((await discoverSources({personaId:p,parshaId:parsha,refs:[ref] },o)).length>0,ok,ref);
 assert.deepEqual(await discoverSources({personaId:'yosef',parshaId:9,refs:['Rashi on Genesis 42:9:1','Psalms 1:1']},o),[]);
});
test('offline fallback retains exact same author gate, not raw remote questions; accepts only a canonical segment',async()=>{
 let offlineQ='',remote=false;
 const out=await discoverSources({personaId:'ramchal',terms:[],localQuery:'my own personal life',refs:[]},{fetcher:async()=>{remote=true;return obj({})},offlineFind:async({query})=>{offlineQ=query;return [{ref:'Mesillat Yesharim 7:20'},{ref:'Da\'at Tevunot 18:2'},{ref:'Rashi on Psalms 1:1:1'},{ref:'Mesillat Yesharim 7'}]}});
 assert.equal(offlineQ,'my own personal life');assert.equal(remote,false);assert.deepEqual(out.map(x=>x.ref),['Mesillat Yesharim 7:20',"Da'at Tevunot 18:2"]);
});
test('translators and widely attributed but unapproved works cannot stand in for the author',async()=>{
 const fetched=[];const out=await discoverSources({personaId:'rambam',refs:['Guide for the Perplexed, Introduction of Ibn Tibon 1','Guide for the Perplexed, Part 1 2:1','Mishneh Torah, Repentance 10:2','Lechem Mishneh on Mishneh Torah, Repentance 10:2:1']},{fetcher:async u=>{fetched.push(u);return obj([])},offlineFind:noOffline});
 assert.deepEqual(out.map(x=>x.ref),['Guide for the Perplexed, Part 1 2:1','Mishneh Torah, Repentance 10:2']);assert.equal(fetched.length,0);
});
test('unknown terms do not cause remote calls and no arbitrary URLs are accepted',async()=>{
 let calls=0;const o={fetcher:async()=>{calls++;return obj({})},offlineFind:noOffline};
 for(const p of ['rashi','constructor','__proto__'])assert.deepEqual(await discoverSources({personaId:p,refs:['private site/9','Genesis 42:9?x=private'],terms:['__proto__','free prose']},o),[]);
 assert.equal(calls,0);assert(Object.keys(DISCOVERY_TERMS).length>100);
});

test('two distinct direct readings precede other material for explicitly named anchor; out-of-book numbers are rejected',async()=>{
 const fetcher=async u=>{const m=/Genesis\.(\d+)\.(\d+)\?/.exec(String(u));const b='Genesis '+m[1]+':'+m[2];return obj([link('Sforno',b),link('Ramban',b),link('Rashi',b)]);};
 const out=await discoverSources({personaId:'yosef',parshaId:10,refs:['Genesis 42:9','Genesis 42:10','Genesis 42:99']},{fetcher,offlineFind:noOffline});
 assert.deepEqual(out.slice(0,3).map(x=>x.ref),['Genesis 42:9','Rashi on Genesis 42:9:1','Ramban on Genesis 42:9:1']);assert(!out.some(x=>x.ref.includes(':99')));
});
