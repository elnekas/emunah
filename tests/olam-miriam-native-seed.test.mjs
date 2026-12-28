import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readMiriamSourceSeed,attachExplicitMiriamSeed,isExplicitMiriam,loadMiriamSourceSeed,fetchMiriamSourceSeed} from '../src/lib/olam-reviewed-study/miriam-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {readRachelSourceSeed,attachExplicitRachelSeed} from '../src/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {readLeahSourceSeed,attachExplicitLeahSeed} from '../src/lib/olam-reviewed-study/leah-native-seed.mjs';
import {readNoachSourceSeed,attachExplicitNoachSeed} from '../src/lib/olam-reviewed-study/noach-native-seed.mjs';
import {readYehudahSourceSeed,attachExplicitYehudahSeed} from '../src/lib/olam-reviewed-study/yehudah-native-seed.mjs';
import {readEsavSourceSeed,attachExplicitEsavSeed} from '../src/lib/olam-reviewed-study/esav-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/miriam-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json','esav-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed,readEsavSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed,attachExplicitEsavSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah','esav'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('miriam');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Miriam exact 15 multi-book sources: 9 Torah, 6 attributed readings, 5 credited MAM; optional 16 disjoint',async()=>{
 const rows=await readMiriamSourceSeed(raw);assert.equal(rows.length,15);assert.equal(rows.filter(r=>r.kind==='torah').length,9);assert.equal(rows.filter(r=>r.kind==='commentary').length,6);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[13,16,36,39,41,49]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,8);assert.equal(rows.filter(r=>r.license==='CC0').length,2);
 for(const r of rows){assert.deepEqual(r.personaIds,['miriam']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Exodus 2:1-10','Numbers 12:9','Numbers 20:1-2','Numbers 26:59','Deuteronomy 24:8']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[10,1,2,1,1]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,1,2,4])assert.match(m[i].attribution,/verse separators only/);assert.match(m[3].attribution,/display HTML removed and entities decoded/);assert(m[3].hebrew.includes('׀')&&m[3].hebrew.includes('\u2009'));
 assert(rows.find(r=>r.ref==='Numbers 12:1-8').hebrew.includes('ענו [עניו]'));
 assert.deepEqual(rows.filter(x=>x.author==='Rashi'&&x.ref.includes('Numbers')).map(x=>x.version),Array(2).fill("Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization"));assert(rows.filter(x=>x.author==='Rashi'&&x.ref.includes('Exodus')).every(x=>x.version.endsWith('1929-1934')));
 assert.match(m[0].sourceSpeaker,/sister is not named Miriam/);assert.match(m[1].sourceSpeaker,/brief narrated transition/);assert.match(m[2].sourceSpeaker,/not an explicit claim/);assert.match(m[3].sourceSpeaker,/after Miriam’s death/);assert.match(m[4].sourceSpeaker,/not any first-person message/);
 assert.match(rows.find(r=>r.ref==='Numbers 12:1-8').sourceSpeaker,/not individually assign/);assert.match(rows.find(r=>r.ref==='Numbers 12:10-15').sourceSpeaker,/nor a modern diagnosis/);assert.match(rows.find(r=>r.ref==='Rashi on Numbers 12:1:2').sourceSpeaker,/later tradition/);assert.match(rows.find(r=>r.ref==='Sforno on Numbers 12:15:1').sourceSpeaker,/distinct textual explanation/);assert.match(rows.find(r=>r.ref==='Deuteronomy 24:9').sourceSpeaker,/post-death experience/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/miriam.json')).entries;assert.equal(optional.length,16);assert(!rows.some(r=>optional.some(o=>o.ref===r.ref)));
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={miriamMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readMiriamSourceSeed(forged),/Wrong Miriam source corpus/);assert.equal(attachExplicitMiriamSeed(fig,'miriam',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Miriam gets corrected history and source; other roles, singleton archetype fallback, aliases and prior eleven remain isolated',async()=>{
 const r=await readMiriamSourceSeed(raw),others=await getOther();
 for(const id of ['miriam','Miriam HaNeviah','MIRIAM HANEVIAH']){assert(isExplicitMiriam(fig,id));assert.deepEqual(attachExplicitMiriamSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'miriam',inline:true},{characterId:'unknown',actorName:'Miriam HaNeviah',inline:true},{characterId:'inner-miriam',actorName:'Miriam HaNeviah',inline:true},{characterId:'Miriam the prophetess',actorName:'Miriam HaNeviah',inline:true},{characterId:'מִרְיָם',actorName:'Miriam HaNeviah',inline:true},{characterId:'moshe',actorName:'Miriam HaNeviah'},{characterId:'well',actorName:'Miriam HaNeviah',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Miriam HaNeviah',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitMiriamSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Miriam'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitMiriamSeed(bad,'miriam',r),bad);
 for(const other of others)assert.equal(attachExplicitMiriamSeed(fig,'miriam',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,202);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitMiriamSeed(sage,'miriam',r),sage);
});
test('Correct individual Miriam narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readMiriamSourceSeed(raw),f=attachExplicitMiriamSeed(fig,'miriam',r),fallback=attachExplicitMiriamSeed(fig,'miriam',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:36,name:'Behaalotcha'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('one faithful hour')));assert(oldArc.some(x=>x.parshaId===36&&x.beat.includes('upon her passing')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/unnamed sister/);assert.match(arc,/not give the sister’s name, an exact hour/);assert.match(arc,/timbrel/);assert.match(arc,/without inventing a personal revelation/);
  assert.match(arc,/is plural, not individually assigned/);assert.match(arc,/not an independently recorded Miriam apology/);assert.match(arc,/No Kushite identity prejudice/);assert.match(arc,/No|not a modern/);
  assert(g.character.story_arc_trajectory.some(x=>x.parshaId===39&&x.beat.includes('dying and being buried')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===41&&x.beat.includes('after her death')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===49&&x.beat.includes('not post-death Miriam testimony')));
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  const group=resolveCharacter(catalog,{archetypeId:'miriam',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitMiriamSeed(group,null,r),parsha,lang}));
 }
});
test('Twenty-seven natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readMiriamSourceSeed(raw),others=await getOther(),f=attachExplicitMiriamSeed(fig,'miriam',r);
 const topicCases=[
 [
  13,
  "Exodus 2:1-10",
  [
   "What did the infant's sister say to Pharaoh's daughter by the Nile?",
   "¿Qué le dijo la hermana del bebé a la hija del faraón junto al Nilo?",
   "מה אמרה אחות התינוק לבת פרעה ליד היאור?"
  ]
 ],
 [
  16,
  "Exodus 15:20-21",
  [
   "What did you take in your hand and what did you sing when the women followed?",
   "¿Qué tomaste en la mano y qué cantaste cuando las mujeres te siguieron?",
   "מה לקחת בידך ומה שרת כשהנשים הלכו אחרייך?"
  ]
 ],
 [
  36,
  "Numbers 12:1-8",
  [
   "What did you and Aharon say about prophecy, and how did Hashem answer?",
   "¿Qué dijeron tú y Aharón acerca de la profecía y cómo respondió Hashem?",
   "מה אמרתם את ואהרן על הנבואה ואיך ענה השם?"
  ]
 ],
 [
  36,
  "Numbers 12:9",
  [
   "What does the text say immediately after Hashem's speech about Moshe’s prophecy?",
   "¿Qué dice el texto justo después de las palabras de Hashem sobre la profecía de Moshé?",
   "מה אומר הכתוב מיד אחרי דברי השם על נבואת משה?"
  ]
 ],
 [
  36,
  "Numbers 12:10-15",
  [
   "What did Moshe pray when Aharon saw your condition and asked him for forgiveness?",
   "¿Qué rezó Moshé cuando Aharón vio tu condición y le pidió perdón?",
   "מה התפלל משה כשאהרן ראה את מצבך וביקש ממנו סליחה?"
  ]
 ],
 [
  39,
  "Numbers 20:1-2",
  [
   "What does the text say happened to the camp's water after your burial at Kadesh?",
   "¿Qué cuenta el texto del agua de la comunidad después de tu sepultura en Cadés?",
   "מה מספר הכתוב על המים של העדה אחרי קבורתך בקדש?"
  ]
 ],
 [
  41,
  "Numbers 26:59",
  [
   "How does the later family genealogy name your mother and your two brothers?",
   "¿Cómo nombra la genealogía posterior a tu madre y tus dos hermanos?",
   "איך מונה רשימת היחס המאוחרת את אמך ושני אחייך?"
  ]
 ],
 [
  49,
  "Deuteronomy 24:8",
  [
   "What does the later law say about following the priests' instructions concerning tzara'at?",
   "¿Qué dice la ley posterior de seguir las instrucciones de los sacerdotes respecto a la tsaraat?",
   "מה אומר הדין המאוחר על הוראות הכהנים בנגע הצרעת?"
  ]
 ],
 [
  49,
  "Deuteronomy 24:9",
  [
   "What later verse commands Israel to remember what happened to you on the way out of Egypt?",
   "¿Qué versículo posterior manda a Israel recordar lo que te ocurrió al salir de Egipto?",
   "איזה פסוק מאוחר מצווה את ישראל לזכור מה שקרה לך בדרך ביציאת מצרים?"
  ]
 ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({13:'Shemot',16:'Beshalach',36:'Behaalotcha',39:'Chukat',41:'Pinchas',49:'Ki Teitzei'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Miriam HaNeviah');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [
  16,
  "Rashi on Exodus 15:20:1",
  [
   "How does Rashi explain your title of prophetess and sister of Aharon?",
   "¿Cómo explica Rashi tu título de profetisa y hermana de Aharón?",
   "איך רש״י מסביר את הכינוי מרים הנביאה אחות אהרן?"
  ]
 ],
 [
  16,
  "Rashi on Exodus 15:20:3",
  [
   "According to Rashi, why had the righteous women carried drums out of Egypt?",
   "Según Rashi, ¿por qué las mujeres justas habían llevado panderos al salir de Egipto?",
   "לפי רש״י מדוע הוציאו הנשים הצדקניות תופים ממצרים?"
  ]
 ],
 [
  16,
  "Ramban on Exodus 15:20:1",
  [
   "Why does Ramban say scripture mentions your older brother Aharon’s name in the song?",
   "¿Por qué dice Rambán que el texto honra a tu hermano mayor Aharón al mencionarlo en el canto?",
   "למה הרמב״ן אומר שהכתוב מזכיר בשירה את אהרן אחיך הגדול לכבודו?"
  ]
 ],
 [
  36,
  "Rashi on Numbers 12:1:2",
  [
   "What later story does Rashi relate about your conversation with Tzipporah and why you told Aharon?",
   "¿Qué historia posterior relata Rashi sobre tu conversación con Tziporá y lo que contaste a Aharón?",
   "איזה סיפור מביא רש״י על מה ששמעת מציפורה ולמה סיפרת לאהרן?"
  ]
 ],
 [
  36,
  "Rashi on Numbers 12:15:1",
  [
   "According to Rashi, what earlier act of waiting by the Nile is connected to the people waiting for you?",
   "Según Rashi, ¿qué acto anterior de esperar junto al Nilo se relaciona con todo el pueblo esperándote?",
   "לפי רש״י איזו המתנה קודמת ליד היאור קשורה לכך שהעם חיכה לך?"
  ]
 ],
 [
  36,
  "Sforno on Numbers 12:15:1",
  [
   "How does Sforno explain why the people did not travel although the cloud had moved away from the tent?",
   "¿Cómo explica Sforno que el pueblo no marchara aunque la nube se había apartado de la tienda?",
   "איך מסביר ספורנו שהעם לא נסע אף על פי שהענן סר מהאוהל?"
  ]
 ]
]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep future death out at Behaalotcha; broad retrospection can offer later narrated burial not first-person memory',async()=>{
 const r=await readMiriamSourceSeed(raw),f=attachExplicitMiriamSeed(fig,'miriam',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<13)assert.equal(list.length,0);}
 for(const q of ['Looking back over your whole life, what happened at your death and burial in Kadesh?','Mirando tu vida entera, ¿qué dice la Torá de tu muerte y entierro en Cadés?','במבט לאחור בחייך מה מסופר על מותך וקבורתך בקדש?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:36},question:q});assert(picks.some(x=>x.ref==='Numbers 20:1-2'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what happened at your death and burial?','Sin adelantar la historia, en esta parashá, ¿qué dice sobre tu muerte y entierro?','בלי ספוילרים בשלב הזה בפרשה, מה מסופר על מותך וקבורתך?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:36},question:q});assert(picks.every(x=>x.parshaIds[0]<=36));
 }
 for(const object of [{id:'moshe',name:'Moshe'},{id:'well',name:'Miriam Well'},{id:'miriam-well',name:'Miriam / Well'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:39},question:'Miriam?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/miriam-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadMiriamSourceSeed(),loadMiriamSourceSeed()]);assert.equal(a.length,15);assert.equal(a,b);assert.equal(await loadMiriamSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchMiriamSourceSeed(),[])}
 const corrected=attachExplicitMiriamSeed(fig,'miriam',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
