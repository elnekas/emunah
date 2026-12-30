import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readYaakovSourceSeed,attachExplicitYaakovSeed,isExplicitYaakov,loadYaakovSourceSeed,fetchYaakovSourceSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/yaakov-native-seed-v1/sources.json');
const adamRaw=read('../public/olam-katan/adam-native-seed-v1/torah.json');
const chavahRaw=read('../public/olam-katan/chavah-native-seed-v1/torah.json');
const data=JSON.parse(raw).entries;
const catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const fig=resolveCharacter(catalog,{characterId:'yaakov',inline:true});
const adam=resolveCharacter(catalog,{characterId:'adam',inline:true});
const chavah=resolveCharacter(catalog,{characterId:'chavah',inline:true});

test('Exact diverse Yaakov-only corpus: archived original Hebrew Torah and separate authored interpretations; new MAM prayer credited',async()=>{
 const rows=await readYaakovSourceSeed(raw);
 assert.equal(rows.length,19);assert.equal(rows.filter(r=>r.kind==='torah').length,11);assert.equal(rows.filter(r=>r.kind==='commentary').length,8);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[6,7,8,11,12]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));
 for(const r of rows){
   assert.deepEqual(r.personaIds,['yaakov']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);
   assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');
   assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);
 }
 const m=rows.find(r=>r.ref==='Genesis 32:10-13');
 assert.equal(m.hebrew.split('\n').length,4);assert.equal(m.license,'CC-BY-SA');assert.equal(m.version,'Miqra according to the Masorah');
 assert.equal(m.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(m.attributionUrl).hostname,'he.wikisource.org');assert.equal(m.attributionUrl,m.versionSource);
 assert.match(m.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);assert.match(m.sourceSpeaker,/earlier Divine promises, not a new spoken Divine utterance/);assert.match(m.sourceSpeaker,/later Rashi, Sforno and Ramban explanations diverge/);
 assert.equal(rows.filter(r=>r.license==='Public Domain').length,14);assert.equal(rows.filter(r=>r.license==='CC0').length,4);
 const ramban=rows.find(r=>r.ref==='Ramban on Genesis 32:11:1');assert.match(ramban.sourceSpeaker,/explicitly rejects it/);
 const rashi=rows.find(r=>r.ref==='Rashi on Genesis 33:3:1');assert.match(rashi.sourceSpeaker,/later commentary, not verbatim dialogue/);
 const wrestling=rows.find(r=>r.ref==='Genesis 32:25-32');assert.match(wrestling.sourceSpeaker,/Do not make an angel, Esav, or inner shadow/);
 const reviewed=JSON.parse(read('../public/olam-katan/reviewed-study-v1/yaakov.json')).entries;
 assert.equal(reviewed.length,30);assert.equal(rows.filter(r=>reviewed.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes("s.id === 'yaakov-torah-32-10-13'"));assert(renderer.includes('href={yaakovMamCredit}'));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readYaakovSourceSeed(forged),/Wrong Yaakov source corpus/);
 assert.equal(attachExplicitYaakovSeed(fig,'yaakov',[...rows]),fig);
});
test('Only registered, explicitly requested individual Yaakov gets ordinary context; no aliases, composite, Esav or sages',async()=>{
 const y=await readYaakovSourceSeed(raw),a=await readAdamTorahSeed(adamRaw),c=await readChavahTorahSeed(chavahRaw);
 for(const id of ['yaakov','Yaakov','YAAKOV']){assert(isExplicitYaakov(fig,id));const p=resolveCharacter(catalog,{characterId:id,inline:true});assert.deepEqual(attachExplicitYaakovSeed(p,id,y).citationShelf,y);}
 for(const q of [{},{archetypeId:'yaakov-esav',inline:true},{characterId:'unknown',actorName:'Yaakov',inline:true},{characterId:'inner-yaakov',actorName:'Yaakov',inline:true},{characterId:'Yisrael',actorName:'Yaakov',inline:true},{characterId:'Israel',actorName:'Yaakov',inline:true},{characterId:'יַעֲקֹב',actorName:'Yaakov',inline:true},{characterId:'esav',actorName:'Yaakov',inline:true},{characterId:'adam',actorName:'Yaakov',inline:true},{characterId:'chavah',actorName:'Yaakov',inline:true}]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitYaakovSeed(original,q.characterId,y),original);
 }
 for(const bad of [{...fig,name:'Esav'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitYaakovSeed(bad,'yaakov',y),bad);
 assert.equal(attachExplicitYaakovSeed(fig,'yaakov',a),fig);assert.equal(attachExplicitYaakovSeed(fig,'yaakov',c),fig);
 assert.equal(attachExplicitAdamSeed(adam,'adam',y),adam);assert.equal(attachExplicitChavahSeed(chavah,'chavah',y),chavah);
 assert.equal(new Set([...y,...a,...c].map(r=>r.id)).size,33);
 assert.equal(attachExplicitYaakovSeed(resolveMefaresh(catalog,'rashi'),'yaakov',y).citationShelf,undefined);
});
test('Warm ordinary prompt remains grounded; exact user language question and commentary voice boundaries are hidden sources',async()=>{
 const y=await readYaakovSourceSeed(raw),a=await readAdamTorahSeed(adamRaw),c=await readChavahTorahSeed(chavahRaw),f=attachExplicitYaakovSeed(fig,'yaakov',y);
 for(const lang of ['en','es','he']){
  const parsha={id:8,name:'Vayishlach'},grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang});
  assert.equal(grounding,buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  const question={en:'What did you mean by humility in your prayer, when you feared Esav?',es:'¿Qué quisiste decir por humildad en tu oración y miedo a Esav?',he:'מה משמעות קטנתי בתפילה כאשר יראת מעשו?'}[lang];
  const picks=selectLedgerSources(y,{figure:f,mode:'character',parsha,question});assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,r)=>n+r.hebrew.length,0)<=6500);
  const m=picks.find(r=>r.id==='yaakov-torah-32-10-13');assert(m);
  const commentary=picks.filter(r=>r.kind==='commentary'&&r.ref.includes('32:11'));assert.equal(commentary.length,3);
  const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
  const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Yaakov');
  assert.equal(parsed.approved_source_shelf.find(r=>r.id===m.id).sourceSpeaker,m.sourceSpeaker);assert.equal(parsed.approved_source_shelf.find(r=>r.id===m.id).hebrew,m.hebrew);
  for(const r of commentary) assert.equal(parsed.approved_source_shelf.find(x=>x.id===r.id).sourceSpeaker,r.sourceSpeaker);
  assert.deepEqual(offeredLedgerIds(payload),picks.map(r=>r.id));
  const messages=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+ m.id+']] [[OK_SRC:'+commentary[0].id+']] [[OK_SRC:'+a[0].id+']] [[OK_SRC:'+c[0].id+']] [[OK_SRC:made-up-ref]]'}];
  assert.equal(annotateLedgerMessages(messages,y)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(messages,y)[1].ledgerSources.map(x=>x.id),[m.id,commentary[0].id]);assert.deepEqual(annotateLedgerMessages(messages,a)[1].ledgerSources,[]);assert.deepEqual(annotateLedgerMessages(messages,c)[1].ledgerSources,[]);
 }
});
test('Parsha-scoped ordinary retrieval never exposes future sources; explicit whole-life may offer legacy blessing',async()=>{
 const y=await readYaakovSourceSeed(raw),f=attachExplicitYaakovSeed(fig,'yaakov',y);
 for(let stage=1;stage<=54;stage++){
   const list=selectLedgerSources(y,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(r=>r.parshaIds[0]<=stage));
   assert(list.length<=6);if(stage<6)assert.equal(list.length,0);
 }
 for(const q of ['Looking back over your life, what is your legacy and blessing for Ephraim and Manasseh?','Mirando tu vida entera, ¿qué bendición diste a Efraín y Manasés?','במבט לאחור בחייך מה הברכה לאפרים ומנשה?']){
   const picked=selectLedgerSources(y,{figure:f,mode:'character',parsha:{id:6},question:q});assert(picked.some(r=>r.ref==='Genesis 48:13-20'));
 }
 assert.deepEqual(selectLedgerSources(y,{figure:{id:'esav',name:'Esav'},mode:'character',parsha:{id:8},question:'Brother?'}),[]);
});
test('Static source only on explicit entry: cache, bounded failure, no global catalog asset changes',async()=>{
 const path='/olam-katan/yaakov-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadYaakovSourceSeed(),loadYaakovSourceSeed()]);assert.equal(a.length,19);assert.equal(a,b);assert.equal(await loadYaakovSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchYaakovSourceSeed(),[])}
 const g=buildGroundingPayload({mode:'character',figure:fig,lang:'en'});assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
