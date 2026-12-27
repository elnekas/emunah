import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readSarahSourceSeed,attachExplicitSarahSeed,isExplicitSarah,loadSarahSourceSeed,fetchSarahSourceSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/sarah-native-seed-v1/sources.json');
const adamRaw=read('../public/olam-katan/adam-native-seed-v1/torah.json');
const chavahRaw=read('../public/olam-katan/chavah-native-seed-v1/torah.json');
const yaakovRaw=read('../public/olam-katan/yaakov-native-seed-v1/sources.json');
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const figure=id=>resolveCharacter(catalog,{characterId:id,inline:true});
const fig=figure('sarah');

test('Sarah exact 20 sources: 9 Torah, 11 authored interpretations, 2 distinct credited MAM excerpts, no optional overlap',async()=>{
 const rows=await readSarahSourceSeed(raw);assert.equal(rows.length,20);assert.equal(rows.filter(r=>r.kind==='torah').length,9);assert.equal(rows.filter(r=>r.kind==='commentary').length,11);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[3,4,5]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));
 assert.equal(rows.filter(r=>r.license==='Public Domain').length,12);assert.equal(rows.filter(r=>r.license==='CC0').length,6);
 for(const r of rows){assert.deepEqual(r.personaIds,['sarah']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 18:6-8','Genesis 23:1']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[3,1]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 assert.match(m[0].sourceSpeaker,/not separately her completed action or her running/);assert.match(m[1].sourceSpeaker,/not a spoken recollection by Sarah after death/);
 assert.match(rows.find(r=>r.ref==='Genesis 18:9-15').sourceSpeaker,/unnamed masculine speaker/);
 assert.match(rows.find(r=>r.ref==='Genesis 23:2-4').sourceSpeaker,/Do not claim that she herself negotiated/);
 const ramban=rows.find(r=>r.ref==='Ramban on Genesis 16:6:1');assert.match(ramban.hebrew,/חָטְאָה/);assert.match(ramban.sourceSpeaker,/not a recorded confession, regret, or foresight/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/sarah.json')).entries;assert.equal(optional.length,23);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes("['sarah-torah-18-6-8','sarah-torah-23-1']"));assert(renderer.includes('href={sarahMamCredit}'));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readSarahSourceSeed(forged),/Wrong Sarah source corpus/);
 assert.equal(attachExplicitSarahSeed(fig,'sarah',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit registered individual Sarah gets source and corrected story arc; Avraham/group, aliases and fallback unchanged',async()=>{
 const s=await readSarahSourceSeed(raw),a=await readAdamTorahSeed(adamRaw),c=await readChavahTorahSeed(chavahRaw),y=await readYaakovSourceSeed(yaakovRaw);
 for(const id of ['sarah','Sarah','SARAH']){assert(isExplicitSarah(fig,id));const p=figure(id);assert.deepEqual(attachExplicitSarahSeed(p,id,s).citationShelf,s);}
 for(const q of [{},{archetypeId:'avraham-sarah',inline:true},{characterId:'unknown',actorName:'Sarah',inline:true},{characterId:'inner-sarah',actorName:'Sarah',inline:true},{characterId:'Sarai',actorName:'Sarah',inline:true},{characterId:'שָׂרָה',actorName:'Sarah',inline:true},{characterId:'avraham',actorName:'Sarah',inline:true},{characterId:'adam',actorName:'Sarah',inline:true},{characterId:'chavah',actorName:'Sarah',inline:true},{characterId:'yaakov',actorName:'Sarah',inline:true}]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitSarahSeed(original,q.characterId,s),original);
 }
 for(const bad of [{...fig,name:'Avraham'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitSarahSeed(bad,'sarah',s),bad);
 for(const other of [a,c,y])assert.equal(attachExplicitSarahSeed(fig,'sarah',other).citationShelf,fig.citationShelf);
 assert.equal(attachExplicitAdamSeed(figure('adam'),'adam',s).citationShelf,undefined);assert.equal(attachExplicitChavahSeed(figure('chavah'),'chavah',s).citationShelf,undefined);assert.equal(attachExplicitYaakovSeed(figure('yaakov'),'yaakov',s).citationShelf,undefined);
 assert.equal(new Set([...s,...a,...c,...y].map(r=>r.id)).size,53);
 const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitSarahSeed(sage,'sarah',s),sage);
});
test('Individual Sarah warm prompt correction changes only historical arc, even if source unavailable; no group mutation',async()=>{
 const s=await readSarahSourceSeed(raw),f=attachExplicitSarahSeed(fig,'sarah',s),fallback=attachExplicitSarahSeed(fig,'sarah',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:4,name:'Vayera'};const ground=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),ground);
  assert.notDeepEqual(ground.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('argues boldly for justice at Sodom')));
  const arc=ground.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/Avraham, not Sarah, laughs/);assert.match(arc,/Sodom intercession belongs to Avraham/);assert.match(arc,/Akeidah scene does not record Sarah participating/);assert.match(arc,/Do not invent post-death speech/);assert.match(arc,/later treats her harshly/);assert.match(arc,/Avraham who runs and serves/);
  assert.deepEqual({...ground,character:{...ground.character,story_arc_trajectory:oldArc}},old);
  assert.deepEqual(buildGroundingPayload({mode:'character',figure:figure('avraham'),parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitSarahSeed(figure('avraham'),'avraham',s),parsha,lang}));
 }
});
test('EN/ES/HE ordinary laughter and Hagar questions remain warm and select true words vs interpretation',async()=>{
 const s=await readSarahSourceSeed(raw),a=await readAdamTorahSeed(adamRaw),c=await readChavahTorahSeed(chavahRaw),y=await readYaakovSourceSeed(yaakovRaw),f=attachExplicitSarahSeed(fig,'sarah',s);
 const cases=[
 ['en','Why did you laugh at the promise? Was your laughter disbelief or joy?','How did you treat Hagar, and what do I learn about responsibility or regret?'],
 ['es','¿Por qué reíste ante la promesa? ¿Fue tu risa duda o alegría?','¿Cómo trataste a Agar, y qué puedo aprender sobre maltrato y responsabilidad?'],
 ['he','מדוע צחקה שרה בהבטחה ומה פשר הצחוק והשמחה?','מה קרה עם הגר, עינוי ואחריות על חטא?']];
 for(const [lang,laugh,hagar] of cases){
  const parsha={id:4,name:'Vayera'},grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang});
  for(const [question,ref,need] of [[laugh,'Genesis 18:9-15','Genesis 21:1-7'],[hagar,'Genesis 16:1-6','Ramban on Genesis 16:6:1']]){
   const picks=selectLedgerSources(s,{figure:f,mode:'character',parsha,question});assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,r)=>n+r.hebrew.length,0)<=6500);
   const first=picks.find(r=>r.ref===ref),second=picks.find(r=>r.ref===need);assert(first,lang+': '+ref);assert(second,lang+': '+need);
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Sarah');assert.equal(parsed.approved_source_shelf.find(r=>r.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.equal(parsed.approved_source_shelf.find(r=>r.id===second.id).sourceSpeaker,second.sourceSpeaker);
   assert.deepEqual(offeredLedgerIds(payload),picks.map(r=>r.id));
   const messages=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] [[OK_SRC:'+second.id+']] [[OK_SRC:'+a[0].id+']] [[OK_SRC:'+c[0].id+']] [[OK_SRC:'+y[0].id+']] [[OK_SRC:made-up-ref]]'}];
   assert.equal(annotateLedgerMessages(messages,s)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(messages,s)[1].ledgerSources.map(x=>x.id),[first.id,second.id]);for(const wrong of [a,c,y])assert.deepEqual(annotateLedgerMessages(messages,wrong)[1].ledgerSources,[]);
  }
 }
});
test('Ordinary Sarah timeline scope checks, retrospective includes narrated death but no hypothetical memories',async()=>{
 const s=await readSarahSourceSeed(raw),f=attachExplicitSarahSeed(fig,'sarah',s);
 for(let stage=1;stage<=54;stage++){
  const list=selectLedgerSources(s,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(r=>r.parshaIds[0]<=stage));assert(list.length<=6);if(stage<3)assert.equal(list.length,0);
 }
 for(const q of ['Looking back over your life, what was your age and legacy when you died?','Mirando tu vida entera, ¿qué edad y legado tuviste?','במבט לאחור בחייך מה גילך וחיי שרה ומורשת?']){
  const picks=selectLedgerSources(s,{figure:f,mode:'character',parsha:{id:3},question:q});assert(picks.some(r=>r.ref==='Genesis 23:1'),q);
 }
 // Reviewer caught a natural birth question selecting only unrelated earlier events.
 for(const q of ['Looking back over your whole life, what did you say when Yitzchak was born?','Mirando tu vida entera, ¿qué dijiste cuando nació Yitzchak?','במבט לאחור בחייך מה אמרת כשנולד יצחק?']){
  const picks=selectLedgerSources(s,{figure:f,mode:'character',parsha:{id:3},question:q});assert(picks.some(r=>r.ref==='Genesis 21:1-7'),q);
 }
 assert.deepEqual(selectLedgerSources(s,{figure:{id:'avraham',name:'Avraham'},mode:'character',parsha:{id:4},question:'wife?'}),[]);
});
test('Explicit local static source lazy cache; fallback warm corrected story; unchanged original five shared requests',async()=>{
 const path='/olam-katan/sarah-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadSarahSourceSeed(),loadSarahSourceSeed()]);assert.equal(a.length,20);assert.equal(a,b);assert.equal(await loadSarahSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchSarahSourceSeed(),[])}
 const corrected=attachExplicitSarahSeed(fig,'sarah',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
