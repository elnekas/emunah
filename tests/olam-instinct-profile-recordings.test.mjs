import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eligibleMembers} from '../public/olam-katan/runtime/profile-recordings.js';
import {validateCatalog,mediaURL,claimAudio} from '../public/olam-katan/stage/instinct-media.js';
const read=p=>JSON.parse(readFileSync(new URL('../public/olam-katan/'+p,import.meta.url)));
const {archetypes}=read('dialogue-catalog.json');
const tracks=validateCatalog(read('media/instinct-en/catalog.json')).characters;
const ids=(input)=>eligibleMembers(new URLSearchParams({mode:'character',...input}),archetypes,tracks).map(x=>x.id);
test('Every delivered character has two distinct media, and only their own on the individual Reader route',()=>{
 const members=archetypes.flatMap(g=>g.members||[]);
 assert.equal(members.length,21);
 for(const m of members){
  assert.deepEqual(ids({char:m.id}),[m.id]);
  for(const k of ['story','inner']){
    assert.equal(tracks[m.id][k].src,'profiles/'+m.id+'/'+k+'.mp3');
    assert.ok(mediaURL(tracks[m.id][k]));assert.ok(tracks[m.id][k].duration>1);
  }
  assert.notEqual(tracks[m.id].story.sha256,tracks[m.id].inner.sha256);
 }
});
test('Six paired dossiers offer both members only until the reader explicitly chooses one',()=>{
 const pairs=archetypes.filter(g=>g.members?.length===2);assert.equal(pairs.length,6);
 for(const g of pairs){
  assert.deepEqual(ids({archetype:g.id,char:g.name}),g.members.map(m=>m.id));
  for(const m of g.members)for(const char of [m.id,m.name,m.hebrew]){
   assert.deepEqual(ids({archetype:g.id,char}),[m.id]);
  }
 }
 assert.deepEqual(ids({archetype:'bilam-balak',char:'Balak'}),[]);
 assert.deepEqual(ids({archetype:'noach-tevah',char:'The Tevah (Ark)'}),[]);
 assert.deepEqual(ids({char:'lucidly-invented-actor'}),[]);
 assert.deepEqual(ids({mode:'beit-midrash',char:'moshe'}),[]);
 assert.deepEqual(ids({char:'adam',archetype:'avraham-sarah'}),[]);
});
test('Stopping or releasing an old audio channel cannot cancel the next owner',()=>{
 const log=[],old=claimAudio(()=>log.push('stop-old')),next=claimAudio(()=>log.push('stop-next'));
 old();const newest=claimAudio(()=>log.push('stop-newest'));next();newest();
 assert.deepEqual(log,['stop-old','stop-next']);
});

import {_a as adamCast} from '../public/olam-katan/runtime/part-6WPW2R7B.js';
test('all actual 54-parsha Adam profile labels resolve to the correct recording without fuzzy matches',()=>{
 const unique=new Map();for(let p=1;p<=54;p++)for(const a of adamCast(p))unique.set(a.archetypeId+'|'+a.id+'|'+a.name,a);assert.equal(unique.size,18);
 for(const a of unique.values()){
  const actual=ids({archetype:a.archetypeId,char:a.name});const g=archetypes.find(g=>g.id===a.archetypeId);
  const shared=['Adam & Chavah','Avraham & Sarah','Yitzchak & Rivkah','Rachel & Leah'];const expected=a.archetypeId==='mishkan-vessels'?[]:shared.includes(a.name)?g.members.map(m=>m.id):[a.id];assert.deepEqual(actual,expected,a.name);
 }
 assert.deepEqual(ids({archetype:'yaakov-esav',char:'Yosef (Yesod)'}),[]);
 assert.deepEqual(ids({archetype:'yosef',char:'Yosef (unknown)'}),[]);
});
test('profile recording controls bootstrap before Atlas and are independent of chat attachment',()=>{
 const root=new URL('../public/olam-katan/',import.meta.url),script=readFileSync(new URL('runtime/profile-recordings.js',root),'utf8'),open=readFileSync(new URL('runtime/open.js',root),'utf8'),chat=readFileSync(new URL('runtime/character-insights.js',root),'utf8');
 assert.match(open,/attachProfileRecordings.*profiles2/);assert(!chat.includes("import('./profile-recordings.js')"));assert(!script.includes("const selector='.ok-inline-chat-panel > ok-dialogue'"));
 for(const id of ['inspector-adam-view','inspector-archetype-view','atlas-reader','ok:character-entered','ok:selection'])assert(script.includes(id),id);
 assert.match(script,/playsinline/);assert.match(script,/visibilitychange/);assert.match(script,/claimAudio/);assert.match(script,/this\.wasMuted/);
});
