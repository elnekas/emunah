import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readChavahTorahSeed,attachExplicitChavahSeed,isExplicitChavah,loadChavahTorahSeed,fetchChavahTorahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const raw=readFileSync(new URL('../public/olam-katan/chavah-native-seed-v1/torah.json',import.meta.url));
const adamRaw=readFileSync(new URL('../public/olam-katan/adam-native-seed-v1/torah.json',import.meta.url));
const data=JSON.parse(raw).entries;const refs=['Genesis 2:21-25','Genesis 3:1-5','Genesis 3:6-13','Genesis 3:16-21','Genesis 4:1-2','Genesis 4:25'];
const fig={id:'chavah',name:'Chavah',isIndividual:true,archetypeId:'adam-chavah',anchor:'Gen 1–5',tier:'moach',sources:[]};
const adam={id:'adam',name:'Adam',isIndividual:true,archetypeId:'adam-chavah',sources:[]};
const catalog={characters:[adam,fig,{id:'yaakov',name:'Yaakov',archetypeId:'yaakov-esav',sources:[]}],archetypes:[{id:'adam-chavah',name:'Adam / Chavah',members:[adam,fig]}],mefarshim:[{id:'rashi',name:'Rashi'}]};
const loc=new URL('../src/components/olam-katan/LedgerSources.jsx',import.meta.url);
test('Chavah six exact Torah sources preserve the five PD editions and separate linked CC BY-SA 4.0 excerpt',async()=>{
 const rows=await readChavahTorahSeed(raw);assert.equal(rows.length,6);assert.deepEqual(rows.map(x=>x.ref),refs);
 const m=rows.find(x=>x.ref==='Genesis 3:1-5');assert.equal(m.hebrew.split('\n').length,5);assert.equal(m.license,'CC-BY-SA');assert.equal(m.version,'Miqra according to the Masorah');assert.equal(m.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(m.attributionUrl).hostname,'he.wikisource.org');assert.equal(m.attributionUrl,m.versionSource);assert.equal(m.url,'https://www.sefaria.org/Genesis.3.1-5');assert.match(m.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);assert.match(m.sourceSpeaker,/directly recorded command to Adam in Genesis 2:16–17/);
 const fixed=rows.filter(x=>x!==m);assert.equal(fixed.length,5);assert(fixed.every(x=>x.license==='Public Domain'&&x.version==='Tanach with Text Only'&&!x.attributionUrl));
 for(const r of rows){assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert.equal(r.kind,'torah');assert.equal(r.evidenceRole,'narrative-context');assert.deepEqual(r.personaIds,['chavah']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert(r.sourceSpeaker.length>10)}
 const forged=new Uint8Array(raw);forged[10]^=1;await assert.rejects(readChavahTorahSeed(forged),/Wrong Chavah Torah corpus/);
 assert.equal(attachExplicitChavahSeed(fig,'Chavah',[...rows]),fig);
 const renderer=readFileSync(loc,'utf8');assert(renderer.includes('trustedURL(s.attributionUrl'));assert(renderer.includes("['he.wikisource.org']"));assert(renderer.includes("s.id === 'chavah-torah-3-1-5'"));assert(renderer.includes('href={mamCredit}'));
});
test('Only real explicit Chavah; same shared verses do not union with Adam or any simulated role',async()=>{
 const c=await readChavahTorahSeed(raw),a=await readAdamTorahSeed(adamRaw);
 for(const id of ['chavah','Chavah','CHAVAH']){assert(isExplicitChavah(fig,id));const picked=resolveCharacter(catalog,{characterId:id,inline:true});assert.deepEqual(attachExplicitChavahSeed(picked,id,c).citationShelf,c)}
 for(const q of [{},{archetypeId:'adam-chavah',inline:true},{characterId:'unknown',actorName:'Chavah',inline:true},{characterId:'inner-adam',actorName:'Chavah',inline:true},{characterId:'Adam / Chavah',actorName:'Chavah',inline:true},{characterId:'חַוָּה',actorName:'Chavah',inline:true},{characterId:'adam',actorName:'Chavah',inline:true},{characterId:'yaakov',actorName:'Chavah',inline:true}]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitChavahSeed(original,q.characterId,c),original);
 }
 assert.equal(attachExplicitChavahSeed(fig,'chavah',a),fig);assert.equal(attachExplicitAdamSeed(adam,'adam',c),adam);
 assert.equal(new Set([...c,...a].map(r=>r.id)).size,14);
 assert.equal(c.filter(r=>a.some(x=>x.ref===r.ref&&x.hebrew===r.hebrew)).length,5);
 assert.deepEqual(resolveMefaresh(catalog,'rashi'),catalog.mefarshim[0]);
});
test('Warm Chavah native prompts remain normal; hidden exact speaker note and per-turn citations display the selected role, not Adam',async()=>{
 const c=await readChavahTorahSeed(raw),a=await readAdamTorahSeed(adamRaw),f=attachExplicitChavahSeed(resolveCharacter(catalog,{characterId:'chavah',inline:true}),'chavah',c);
 for(const lang of ['en','es','he']){
  const parsha={id:1,name:'Bereshit'},grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang});
  assert.equal(grounding,buildGroundingPayload({mode:'character',figure:resolveCharacter(catalog,{characterId:'chavah',inline:true}),parsha,lang}));
  const question={en:'What did the serpent say, and how did you answer?',es:'¿Qué te dijo la serpiente y cómo respondiste?',he:'מה אמר לך הנחש וכיצד השבת?'}[lang];
  const picks=selectLedgerSources(f.citationShelf,{figure:f,mode:'character',parsha,question});assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,r)=>n+r.hebrew.length,0)<=6500);
  let mam=picks.find(r=>r.id==='chavah-torah-3-1-5');assert(mam);
  const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
  const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Chavah');
  assert.equal(parsed.approved_source_shelf.find(r=>r.id===mam.id).sourceSpeaker,mam.sourceSpeaker);assert.equal(parsed.approved_source_shelf.find(r=>r.id===mam.id).hebrew,mam.hebrew);
  assert.deepEqual(offeredLedgerIds(payload),picks.map(r=>r.id));
  const msg=[{role:'user',content:payload},{role:'assistant',content:'A warm answer. [[OK_SRC:'+mam.id+']] [[OK_SRC:'+a[0].id+']] [[OK_SRC:invented-source]]'}];
  assert.equal(annotateLedgerMessages(msg,c)[1].content,'A warm answer.');assert.deepEqual(annotateLedgerMessages(msg,c)[1].ledgerSources.map(x=>x.id),[mam.id]);assert.deepEqual(annotateLedgerMessages(msg,a)[1].ledgerSources,[]);
 }
});
test('One explicitly entered local fetch per current role/tab; failure is old warm fallback; shared catalogue still exact five requests',async()=>{
 const path='/olam-katan/chavah-native-seed-v1/torah.json',seen=[];globalThis.fetch=async (u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadChavahTorahSeed(),loadChavahTorahSeed()]);assert.equal(a.length,6);assert.equal(a,b);assert.equal(await loadChavahTorahSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchChavahTorahSeed(),[])}
 const f=resolveCharacter(catalog,{characterId:'chavah',inline:true}),g=buildGroundingPayload({mode:'character',figure:f,lang:'en'});assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
