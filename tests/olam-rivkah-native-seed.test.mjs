import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readRivkahSourceSeed,attachExplicitRivkahSeed,isExplicitRivkah,loadRivkahSourceSeed,fetchRivkahSourceSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/rivkah-native-seed-v1/sources.json');
const adamRaw=read('../public/olam-katan/adam-native-seed-v1/torah.json');
const chavahRaw=read('../public/olam-katan/chavah-native-seed-v1/torah.json');
const yaakovRaw=read('../public/olam-katan/yaakov-native-seed-v1/sources.json');
const sarahRaw=read('../public/olam-katan/sarah-native-seed-v1/sources.json');
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('rivkah');
const getOther=()=>Promise.all([readAdamTorahSeed(adamRaw),readChavahTorahSeed(chavahRaw),readYaakovSourceSeed(yaakovRaw),readSarahSourceSeed(sarahRaw)]);

test('Rivkah exact 20 sources: 9 Torah, 11 attributed readings, 2 credited MAM, no optional overlap',async()=>{
 const rows=await readRivkahSourceSeed(raw);assert.equal(rows.length,20);assert.equal(rows.filter(r=>r.kind==='torah').length,9);assert.equal(rows.filter(r=>r.kind==='commentary').length,11);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[5,6]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,11);assert.equal(rows.filter(r=>r.license==='CC0').length,7);
 for(const r of rows){assert.deepEqual(r.personaIds,['rivkah']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 26:6-11','Genesis 27:14-17']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[6,4]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 assert.match(m[0].sourceSpeaker,/not recorded making the sister claim/);assert.match(m[1].sourceSpeaker,/not a verbatim explanation of private motives/);
 assert.match(rows.find(r=>r.ref==='Genesis 24:17-22').sourceSpeaker,/takes jewelry.*placing it on her is recounted explicitly later/);
 assert.match(rows.find(r=>r.ref==='Or HaChaim on Genesis 24:18:1').sourceSpeaker,/lower the jug to her hand/);
 assert.match(rows.find(r=>r.ref==='Genesis 25:20-23').sourceSpeaker,/not medical advice|medical advice/);
 assert.match(rows.find(r=>r.ref==='Ramban on Genesis 25:22:1').sourceSpeaker,/quotes Rashi.*rejects it/);
 assert.match(rows.find(r=>r.ref==='Sforno on Genesis 25:22:1').sourceSpeaker,/later commentator’s interpretation.*not independently recorded diagnosis/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/rivkah.json')).entries;assert.equal(optional.length,21);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes("['rivkah-torah-26-6-11','rivkah-torah-27-14-17']"));assert(renderer.includes('href={rivkahMamCredit}'));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readRivkahSourceSeed(forged),/Wrong Rivkah source corpus/);assert.equal(attachExplicitRivkahSeed(fig,'rivkah',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Rivkah gets historical correction or source; Yitzchak/composite/aliases/fallback and previous four roles isolated',async()=>{
 const r=await readRivkahSourceSeed(raw),[a,c,y,s]=await getOther();
 for(const id of ['rivkah','Rivkah','RIVKAH']){assert(isExplicitRivkah(fig,id));assert.deepEqual(attachExplicitRivkahSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'yitzchak-rivkah',inline:true},{characterId:'unknown',actorName:'Rivkah',inline:true},{characterId:'inner-rivkah',actorName:'Rivkah',inline:true},{characterId:'Rebecca',actorName:'Rivkah',inline:true},{characterId:'רִבְקָה',actorName:'Rivkah',inline:true},{characterId:'yitzchak',actorName:'Rivkah',inline:true},{characterId:'adam',actorName:'Rivkah',inline:true},{characterId:'chavah',actorName:'Rivkah',inline:true},{characterId:'yaakov',actorName:'Rivkah',inline:true},{characterId:'sarah',actorName:'Rivkah',inline:true}]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitRivkahSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Yitzchak'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitRivkahSeed(bad,'rivkah',r),bad);
 for(const other of [a,c,y,s])assert.equal(attachExplicitRivkahSeed(fig,'rivkah',other).citationShelf,fig.citationShelf);
 assert.equal(attachExplicitAdamSeed(figure('adam'),'adam',r).citationShelf,undefined);assert.equal(attachExplicitChavahSeed(figure('chavah'),'chavah',r).citationShelf,undefined);assert.equal(attachExplicitYaakovSeed(figure('yaakov'),'yaakov',r).citationShelf,undefined);assert.equal(attachExplicitSarahSeed(figure('sarah'),'sarah',r).citationShelf,undefined);
 assert.equal(new Set([...r,...a,...c,...y,...s].map(x=>x.id)).size,73);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitRivkahSeed(sage,'rivkah',r),sage);
});
test('Correct individual Rivkah historical trajectory, only this arc changes; factual boundaries remain on ordinary fallback',async()=>{
 const r=await readRivkahSourceSeed(raw),f=attachExplicitRivkahSeed(fig,'rivkah',r),fallback=attachExplicitRivkahSeed(fig,'rivkah',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:6,name:'Toldot'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('Mount Moriah')));assert(oldArc.some(x=>x.beat.includes('re-digs clogged wells')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/not an episode in which the Torah records Rivkah participating/);assert.match(arc,/he reopens the earlier wells and his servants dig others/);assert.match(arc,/Yitzchak, not Rivkah, says she is his sister/);assert.match(arc,/without giving a private reason/);assert.match(arc,/not additional recorded personal testimony/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  assert.deepEqual(buildGroundingPayload({mode:'character',figure:figure('yitzchak'),parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitRivkahSeed(figure('yitzchak'),'yitzchak',r),parsha,lang}));
 }
});
test('EN/ES/HE ordinary topical questions retrieve exact Torah evidence and separate commentary notes without withholding warmth',async()=>{
 const r=await readRivkahSourceSeed(raw),others=await getOther(),f=attachExplicitRivkahSeed(fig,'rivkah',r);
 const cases=[
 ['en','Why did you draw water for the camels at the well?','Why did you say I will go when asked?','What does your question why am I mean during pregnancy pain?','Why did you favor Yaakov?','What did you mean by taking your son’s curse?'],
 ['es','¿Por qué diste agua a los camellos en el pozo?','¿Por qué dijiste iré cuando tu familia te preguntó?','¿Qué significó tu pregunta por qué durante el dolor del embarazo?','¿Por qué querías a Yaakov, tu hijo favorito?','¿Qué quisiste decir con asumir la maldición y responsabilidad?'],
 ['he','למה שאבת מים לגמלים בבאר?','מדוע אמרת אלך כאשר שאלו אותך?','מה משמעות למה זה אנכי בכאב ההריון?','למה אהבת את יעקב יותר?','מה משמעות עלי קללתך ואחריות לברכה?']];
 const refs=['Genesis 24:17-22','Genesis 24:54-60','Genesis 25:20-23','Genesis 25:24-34','Genesis 27:5-13'];
 for(const row of cases){
  const [lang,...qs]=row,parsha={id:6,name:'Toldot'},grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang});
  for(let i=0;i<qs.length;i++){
   const question=qs[i],picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);
   const first=picks.find(x=>x.ref===refs[i]);assert(first,lang+': '+refs[i]+': '+picks.map(x=>x.ref).join(','));
   if(i===2)assert(picks.some(x=>x.ref==='Ramban on Genesis 25:22:1'),lang+': Ramban distinction');if(i===4)assert(picks.some(x=>x.ref==='Sforno on Genesis 27:13:1'||x.ref==='Or HaChaim on Genesis 27:13:1'),lang+': distinct curse interpretation');
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Rivkah');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);
   assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
});
test('Timeline and explicit retrospective selected sources do not disclose future scenes during scoped story',async()=>{
 const r=await readRivkahSourceSeed(raw),f=attachExplicitRivkahSeed(fig,'rivkah',r);
 for(let stage=1;stage<=54;stage++){
  const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<5)assert.equal(list.length,0);
 }
 for(const q of ['Looking back on your life, what did you do to prepare the food and disguise Yaakov with garments?','Mirando tu vida entera, ¿cómo preparaste comida, vestidos y pieles para el disfraz?','במבט לאחור בחייך איך הכנת מטעמים ובגדים ועורות ליעקב?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:5},question:q});assert(picks.some(x=>x.ref==='Genesis 27:14-17'),q);
 }
 // Natural Spanish action phrasing was caught independently as a retrieval gap.
 for(const q of ['What did you prepare for Yaakov and who dressed him?','¿Qué preparaste para Yaakov y quién lo vistió?','מה הכנת ליעקב ומי הלביש אותו?']){
   const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:6},question:q});assert(picked.some(x=>x.ref==='Genesis 27:14-17'),q);
 }
 for(const q of ['What did you answer when your son was afraid he would be cursed?','¿Qué respondiste cuando tu hijo temía ser maldecido?','מה ענית כאשר בנך פחד שתבוא עליו קללה?']){
   const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:6},question:q});
   assert(picked.some(x=>x.ref==='Genesis 27:5-13'),q);
   assert(picked.some(x=>x.ref==='Sforno on Genesis 27:13:1'||x.ref==='Or HaChaim on Genesis 27:13:1'),q);
 }
 assert.deepEqual(selectLedgerSources(r,{figure:{id:'yitzchak',name:'Yitzchak'},mode:'character',parsha:{id:6},question:'wife?'}),[]);
});
test('Local static request lazy cache, warm corrected fallback, original five shared catalogue requests',async()=>{
 const path='/olam-katan/rivkah-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadRivkahSourceSeed(),loadRivkahSourceSeed()]);assert.equal(a.length,20);assert.equal(a,b);assert.equal(await loadRivkahSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchRivkahSourceSeed(),[])}
 const corrected=attachExplicitRivkahSeed(fig,'rivkah',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
