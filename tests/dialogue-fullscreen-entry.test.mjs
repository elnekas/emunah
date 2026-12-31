import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {_a as cast} from '../public/olam-katan/runtime/part-6WPW2R7B.js';
import {resolveCharacter,canonicalAtlasCharacter} from '../src/lib/olam-katan-dialogue.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const catalog=JSON.parse(read('public/olam-katan/dialogue-catalog.json'));
test('strict direct character entry resolves the actual cast of all 54 portions',()=>{
 const all=new Map();
 for(let i=1;i<=54;i++)for(const a of cast(i))all.set(a.archetypeId+'|'+a.name,a);
 assert.equal(all.size,18);
 const paired=['Adam & Chavah','Avraham & Sarah','Yitzchak & Rivkah','Rachel & Leah'];
 for(const a of all.values()){
  const actual=resolveCharacter(catalog,{archetypeId:a.archetypeId,characterId:canonicalAtlasCharacter(a.name),strictEntry:true});
  if(a.archetypeId==='mishkan-vessels'){assert.equal(actual,null);continue;}
  assert.equal(actual?.id,paired.includes(a.name)?a.archetypeId:a.id,a.name);
 }
 for(const q of [{characterId:'unsupported-actor'},{characterId:'The Tevah (Ark)',archetypeId:'noach-tevah'},{characterId:'Yosef (unknown)',archetypeId:'yosef-yehudah'},{characterId:'yosef',archetypeId:'yaakov-esav'},{archetypeId:'mishkan-vessels'}]){
  assert.equal(resolveCharacter(catalog,{...q,strictEntry:true}),null,JSON.stringify(q));
 }
 assert.equal(resolveCharacter(catalog,{archetypeId:'yosef-yehudah',strictEntry:true}).id,'yosef-yehudah');
 assert.equal(resolveCharacter(catalog,{characterId:'yehudah',archetypeId:'yosef-yehudah',strictEntry:true}).id,'yehudah');
});
test('atlas invitation uses the shared modal without mounting inline chat or changing world location',()=>{
 const index=read('public/olam-katan/index.html'),insights=read('public/olam-katan/runtime/character-insights.js'),bridge=read('public/olam-katan/runtime/dialogue-bridge.js');
 assert.match(index,/<button type="button" id="focused-character-chat"/);
 assert(!insights.includes("document.createElement('ok-dialogue')"));
 assert.match(insights,/params.delete\('inline'\)/);
 assert.match(insights,/ok:open-character-dialogue/);
 assert.match(bridge,/openDialogue\(\{\.\.\.detail.params,mode:'character',direct:'1'\},detail.launcher\)/);
 assert.match(bridge,/inertBefore.forEach\(\(\[x,prior\]\)=>\{x.inert=prior;\}\)/);
 assert(!bridge.includes('btn-back-to-story'));
 assert.match(bridge,/if \(e.key === 'Escape' && isOpen\(\)\)/);
});
