import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readAdamTorahSeed,attachExplicitAdamSeed,isExplicitAdam,loadAdamTorahSeed,fetchAdamTorahSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const raw=readFileSync(new URL('../public/olam-katan/adam-native-seed-v1/torah.json',import.meta.url));
const data=JSON.parse(raw).entries;
const fig={id:'adam',name:'Adam',isIndividual:true,archetypeId:'adam-chavah',anchor:'Gen 1–5',tier:'moach',sources:[]};
const catalog={characters:[fig,{id:'chavah',name:'Chavah',archetypeId:'adam-chavah',sources:[]},{id:'yaakov',name:'Yaakov',archetypeId:'yaakov-esav',sources:[]}],archetypes:[{id:'adam-chavah',name:'Adam / Chavah',members:[fig,{id:'chavah'}]}],mefarshim:[{id:'rashi',name:'Rashi'}]};
const sections=['Genesis 2:7-9','Genesis 2:15-17','Genesis 2:19-20','Genesis 2:21-25','Genesis 3:6-13','Genesis 3:16-21','Genesis 4:1-2','Genesis 4:25'];
test('Eight exact Torah narrative ranges; pinned source identity and role-specific speaking context',async()=>{
 const corpus=await readAdamTorahSeed(raw);assert.equal(corpus.length,8);assert.deepEqual(corpus.map(r=>r.ref),sections);
 for(const r of corpus){assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert.equal(r.kind,'torah');assert.equal(r.evidenceRole,'narrative-context');assert.equal(r.version,'Tanach with Text Only');assert.equal(r.license,'Public Domain');assert.deepEqual(r.personaIds,['adam']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert(r.sourceSpeaker.length>10)}
 const forged=new Uint8Array(raw);forged[10]^=1;await assert.rejects(readAdamTorahSeed(forged),/Wrong Adam Torah corpus/);
 assert.equal(attachExplicitAdamSeed(fig,'Adam',[...corpus]),fig);
});
test('Only explicit Adam id/name gets authored Torah context; unknown name, composite, companion, fallback and sage unchanged',async()=>{
 const seed=await readAdamTorahSeed(raw),x=catalog;
 for(const c of ['adam','Adam','ADAM']){assert(isExplicitAdam(fig,c));const actual=attachExplicitAdamSeed(resolveCharacter(x,{characterId:c,inline:true}),c,seed);assert.equal(actual.citationShelf.length,8);assert.deepEqual(actual.citationShelf,seed);}
 for(const q of [{},{characterId:'invalid',actorName:'Adam',inline:true},{characterId:'Adam / Chavah',actorName:'Adam',inline:true},{characterId:'inner-adam',actorName:'Adam',inline:true},{archetypeId:'adam-chavah',inline:true},{characterId:'chavah',actorName:'Adam',inline:true},{characterId:'yaakov',actorName:'Adam',inline:true},{characterId:'אָדָם',actorName:'Adam',inline:true}]){
  assert.deepEqual(attachExplicitAdamSeed(resolveCharacter(x,q),q.characterId,seed),resolveCharacter(catalog,q),JSON.stringify(q));
 }
 assert.deepEqual(resolveMefaresh(x,'rashi'),resolveMefaresh(catalog,'rashi'));assert.equal(attachExplicitAdamSeed({...fig,archetypeId:'wrong'},'adam',seed).citationShelf,undefined);
});
test('Real native ordinary wrapper retains warm instruction and exact source marker; narrator speaker boundary tagged, no citation in unrelated role',async()=>{
 const corpus=await readAdamTorahSeed(raw),native=attachExplicitAdamSeed(resolveCharacter(catalog,{characterId:'adam',inline:true}),'adam',corpus);
 for(const lang of ['en','es','he']){
  const parsha={id:1,name:'Bereshit'},grounding=buildGroundingPayload({mode:'character',figure:native,parsha,lang});
  const base=buildGroundingPayload({mode:'character',figure:resolveCharacter(catalog,{characterId:'adam',inline:true}),parsha,lang});assert.equal(grounding,base);
  const q={en:'What did you feel when Hashem asked where you were?',es:'¿Qué sentiste cuando Hashem te preguntó dónde estabas?',he:'מה הרגשת כשהשם שאל איפה היית?'}[lang],shelf=selectLedgerSources(native.citationShelf,{figure:native,mode:'character',parsha,question:q});
  assert(shelf.length>0&&shelf.length<=6);assert(shelf.reduce((n,r)=>n+r.hebrew.length,0)<=6500);
  const args={grounding,message:q,sources:shelf},payload=wrapLedgerCitationTurn(args);assert(payload.includes(q));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
  assert.deepEqual(offeredLedgerIds(payload),shelf.map(r=>r.id));const wrapper=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(wrapper.character.name,'Adam');
  for(const offered of wrapper.approved_source_shelf){assert.equal(offered.sourceSpeaker,shelf.find(r=>r.id===offered.id).sourceSpeaker);assert.equal(offered.kind,'torah');}
  const valid=shelf[0],outside=corpus.find(r=>!shelf.some(x=>x.id===r.id));
  const messages=[{role:'user',content:payload},{role:'assistant',content:'A warm answer. [[OK_SRC:'+valid.id+']] [[OK_SRC:'+outside.id+']] [[OK_SRC:forged-id]]'}];
  assert.equal(annotateLedgerMessages(messages,corpus)[1].content,'A warm answer.');
  assert.deepEqual(annotateLedgerMessages(messages,corpus)[1].ledgerSources.map(x=>x.id),[valid.id]);
  assert.deepEqual(annotateLedgerMessages(messages,[])[1].ledgerSources,[]);
 }
});
test('Failed or tampered local source load returns old warm path, single static same-origin request only',async()=>{
 const seen=[];globalThis.fetch=async (u,args)=>{seen.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadAdamTorahSeed(),loadAdamTorahSeed()]);assert.equal(a.length,8);assert.equal(a,b);assert.equal(await loadAdamTorahSeed(),a); const none=[];globalThis.fetch=async()=>new Response('missing',{status:404});assert.deepEqual(await fetchAdamTorahSeed(),none);
 globalThis.fetch=async()=>new Response(raw.subarray(0,raw.length-1));assert.deepEqual(await fetchAdamTorahSeed(),none);
 assert.equal(seen.length,1);assert.equal(seen[0],'/olam-katan/adam-native-seed-v1/torah.json');
 const empty=resolveCharacter(catalog,{characterId:'adam',inline:true});const g=buildGroundingPayload({mode:'character',figure:empty,lang:'en'});
 assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);
 assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
});

test('Shared legacy native catalogue has only original five fetches; no Adam seed lookup on load or ordinary former profiles',async()=>{
 const {loadDialogueCatalog}=await import('../src/lib/olam-katan-dialogue.js');
 const seen=[];globalThis.fetch=async path=>{seen.push(path);return new Response(JSON.stringify(path.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}));};
 const c=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),c);
 assert.deepEqual(seen.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
 assert.equal(resolveCharacter(c,{characterId:'adam',inline:true}).citationShelf,undefined);
 assert.equal(seen.length,5);
});
