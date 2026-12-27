import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readRachelSourceSeed,attachExplicitRachelSeed,isExplicitRachel,loadRachelSourceSeed,fetchRachelSourceSeed} from '../src/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/rachel-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('rachel');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Rachel exact 19 sources: 10 Torah, 9 attributed readings, 3 credited MAM; zero optional overlap',async()=>{
 const rows=await readRachelSourceSeed(raw);assert.equal(rows.length,19);assert.equal(rows.filter(r=>r.kind==='torah').length,10);assert.equal(rows.filter(r=>r.kind==='commentary').length,9);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[7,8]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,11);assert.equal(rows.filter(r=>r.license==='CC0').length,5);
 for(const r of rows){assert.deepEqual(r.personaIds,['rachel']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 29:15-20','Genesis 30:1-8','Genesis 31:19-21']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[6,8,3]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 assert.match(m[1].attribution,/display HTML removed and entities decoded/);assert(m[1].hebrew.includes('׀')&&m[1].hebrew.includes('\u2009'));for(const i of [0,2])assert.match(m[i].attribution,/verse separators only/);
 assert.match(m[0].sourceSpeaker,/not independently spoken/);assert.match(m[1].sourceSpeaker,/not personal advice of self-harm/);assert.match(m[2].sourceSpeaker,/does not state Rachel’s private reason/);
 assert.match(rows.find(r=>r.ref==='Genesis 31:14-18').sourceSpeaker,/jointly to both sisters/);assert.match(rows.find(r=>r.ref==='Genesis 31:32-35').sourceSpeaker,/declaration is proven to cause/);
 assert.match(rows.find(r=>r.ref==='Ramban on Genesis 30:1:1').sourceSpeaker,/Respond compassionately/);assert.match(rows.find(r=>r.ref==='Rashi on Genesis 30:22:1').sourceSpeaker,/later attributed readings/);
 assert.match(rows.find(r=>r.ref==='Ramban on Genesis 35:18:1').sourceSpeaker,/raises objections and prefers a distinct interpretation/);assert.match(rows.find(r=>r.ref==='Genesis 35:16-20').sourceSpeaker,/Yaakov gives the name Binyamin/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/rachel.json')).entries;assert.equal(optional.length,21);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={rachelMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readRachelSourceSeed(forged),/Wrong Rachel source corpus/);assert.equal(attachExplicitRachelSeed(fig,'rachel',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Rachel gets corrected history and source; Leah, composites, aliases and prior six remain isolated',async()=>{
 const r=await readRachelSourceSeed(raw),others=await getOther();
 for(const id of ['rachel','Rachel','RACHEL']){assert(isExplicitRachel(fig,id));assert.deepEqual(attachExplicitRachelSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'rachel-leah',inline:true},{characterId:'unknown',actorName:'Rachel',inline:true},{characterId:'inner-rachel',actorName:'Rachel',inline:true},{characterId:'Rahel',actorName:'Rachel',inline:true},{characterId:'רָחֵל',actorName:'Rachel',inline:true},{characterId:'leah',actorName:'Rachel',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Rachel',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitRachelSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Leah'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitRachelSeed(bad,'rachel',r),bad);
 for(const other of others)assert.equal(attachExplicitRachelSeed(fig,'rachel',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,111);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitRachelSeed(sage,'rachel',r),sage);
});
test('Correct individual Rachel narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readRachelSourceSeed(raw),f=attachExplicitRachelSeed(fig,'rachel',r),fallback=attachExplicitRachelSeed(fig,'rachel',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:7,name:'Vayetzei'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('Leah transforms')));assert(oldArc.some(x=>x.beat.includes('exiled soul')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/Yaakov rolls the stone/);assert.match(arc,/Do not invent Rachel’s private feelings/);assert.match(arc,/Leah’s own childbirth gratitude is Leah’s speech/);assert.match(arc,/not an example of harm or judgment/);
  assert.match(arc,/Rachel and Leah answer Yaakov jointly/);assert.match(arc,/does not know what she took/);assert.match(arc,/not Rachel’s personal recollections of burial or events after death/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  assert.deepEqual(buildGroundingPayload({mode:'character',figure:figure('leah'),parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitRachelSeed(figure('leah'),'leah',r),parsha,lang}));
 }
});
test('Thirty independent natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readRachelSourceSeed(raw),others=await getOther(),f=attachExplicitRachelSeed(fig,'rachel',r);
 const topicCases=[
 [7,'Genesis 29:9-12',['What happened when you met Yaakov while tending the flock?','¿Qué pasó cuando conociste a Yaakov mientras cuidabas el rebaño?','מה קרה כשפגשת את יעקב כשרעית את הצאן?']],
 [7,'Genesis 29:15-20',['Who agreed to work for seven years to marry you?','¿Quién prometió trabajar siete años para poder casarse contigo?','מי הסכים לעבוד שבע שנים כדי לשאת אותך?']],
 [7,'Genesis 29:23-30',['What happened when your father gave your sister in marriage first?','¿Qué ocurrió cuando tu padre casó primero a tu hermana con Yaakov?','מה קרה כשאביך השיא את אחותך ליעקב לפנייך?']],
 [7,'Genesis 30:1-8',['When you could not have children, what did you ask of your husband?','Cuando no lograbas tener hijos, ¿qué le pediste a tu marido?','כשלא היו לך ילדים מה ביקשת מבעלך?']],
 [7,'Genesis 30:14-17',['What did you ask Leah for when Reuven came home from the fields?','¿Qué le pediste a Leá cuando Reuvén volvió del campo?','מה ביקשת מלאה כשראובן חזר מן השדה?']],
 [7,'Genesis 30:22-24',['What hope did you express when you named Yosef?','¿Qué esperanza expresaste al ponerle nombre a Yosef?','איזו תקווה הבעת כשקראת לבנך יוסף?']],
 [7,'Genesis 31:14-18',["What did you and your sister say about leaving your father's house?",'¿Qué dijeron tú y tu hermana sobre salir de la casa de su padre?','מה אמרתן את ואחותך על העזיבה של בית אביכן?']],
 [7,'Genesis 31:19-21',['Who took Lavan’s household gods while he was shearing his sheep?','¿Quién se llevó los ídolos de Laván mientras esquilaba sus ovejas?','מי לקח את התרפים בזמן שלבן הלך לגזוז את צאנו?']],
 [7,'Genesis 31:32-35',['When your father searched the tent, did Yaakov know where the idols were?','Cuando tu padre registró la tienda, ¿sabía Yaakov dónde estaban los ídolos?','כשאביך חיפש באוהל האם יעקב ידע היכן התרפים?']],
 [8,'Genesis 35:16-20',['What name did you give your last child, and who named him Binyamin?','¿Qué nombre le diste a tu último hijo y quién lo llamó Binyamín?','איך קראת לבנך האחרון ומי קרא לו בנימין?']]];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:stage===7?'Vayetzei':'Vayishlach'};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Rachel');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Independent attributed-commentary probes preserve the intended canonical readings in all languages.
 for(const [stage,ref,qs] of [[7, "Rashi on Genesis 30:22:1", ["Why do the sages speak of the secret signs you gave your sister?", "¿Por qué hablan los sabios de las señales secretas que le diste a tu hermana?", "למה חכמים מזכירים את הסימנים שמסרת לאחותך?"]], [7, "Sforno on Genesis 30:22:2", ["How does Sforno understand your prayer after both efforts?", "¿Cómo entiende Sforno tu oración después de tus dos esfuerzos?", "איך מפרש ספורנו את התפילה שלך אחרי שתי ההשתדלויות?"]], [8, "Ramban on Genesis 35:18:1", ["How does Ramban connect Ben-Oni with the strength of the right hand?", "¿Cómo relaciona Rambán Ben-Oní con la fuerza de la mano derecha?", "כיצד מקשר הרמב״ן את בן אוני לכוח של יד ימין?"]]]){
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
 for(const q of ['Why were the signs you gave to your sister remembered?','¿Por qué fueron recordadas las señales que diste a tu hermana?','למה נזכרו הסימנים שמסרת לאחותך?']){
   const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:7},question:q});assert(picked.some(x=>x.ref==='Rashi on Genesis 30:22:1'),q);
 }
 for(const q of ['What does Ben Oni, son of sorrow, mean compared with Binyamin, strength?','¿Qué significa Ben Oni, hijo de dolor, frente a Binyamín, fuerza?','מה ההבדל בין בן אוני בן צערי לבין בנימין של כוח?']){
   const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:8},question:q});assert(picked.some(x=>x.ref==='Ramban on Genesis 35:18:1'),q);
 }
});
test('Stage-scoped source offers keep future narrated death out; explicit lifetime retrospective can include name/burial',async()=>{
 const r=await readRachelSourceSeed(raw),f=attachExplicitRachelSeed(fig,'rachel',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<7)assert.equal(list.length,0);}
 for(const q of ['Looking back over your life, what did you call your last son before you died?','Mirando tu vida entera, ¿qué nombre le diste a tu último hijo antes de tu muerte?','במבט לאחור בחייך מה קראת לבנך האחרון כשמתת?', "Looking back over your whole life, what happened at Binyamin's birth near Efrat?",'Mirando tu vida entera, ¿qué ocurrió en el nacimiento de Binyamín cerca de Efrata?','במבט לאחור בחייך מה קרה בלידת בנימין ליד אפרתה?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:7},question:q});assert(picks.some(x=>x.ref==='Genesis 35:16-20'),q);
 }
 assert.deepEqual(selectLedgerSources(r,{figure:{id:'leah',name:'Leah'},mode:'character',parsha:{id:7},question:'sister?'}),[]);
});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/rachel-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadRachelSourceSeed(),loadRachelSourceSeed()]);assert.equal(a.length,19);assert.equal(a,b);assert.equal(await loadRachelSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchRachelSourceSeed(),[])}
 const corrected=attachExplicitRachelSeed(fig,'rachel',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
