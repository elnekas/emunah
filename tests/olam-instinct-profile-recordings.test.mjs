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
