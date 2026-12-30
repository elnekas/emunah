import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readNoachSourceSeed,attachExplicitNoachSeed,isExplicitNoach,loadNoachSourceSeed,fetchNoachSourceSeed} from '../src/lib/olam-reviewed-study/noach-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {readRachelSourceSeed,attachExplicitRachelSeed} from '../src/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {readLeahSourceSeed,attachExplicitLeahSeed} from '../src/lib/olam-reviewed-study/leah-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/noach-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('noach');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Noach exact 20 sources: 14 Torah, 6 attributed readings, 7 credited MAM; zero optional overlap',async()=>{
 const rows=await readNoachSourceSeed(raw);assert.equal(rows.length,20);assert.equal(rows.filter(r=>r.kind==='torah').length,14);assert.equal(rows.filter(r=>r.kind==='commentary').length,6);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[1,2]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,11);assert.equal(rows.filter(r=>r.license==='CC0').length,2);
 for(const r of rows){assert.deepEqual(r.personaIds,['noach']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 5:28-32','Genesis 6:5-8','Genesis 6:14-16','Genesis 7:1-5','Genesis 8:1-5','Genesis 9:1-11','Genesis 9:25-29']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[5,4,3,5,5,11,5]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,1,2,3,5,6])assert.match(m[i].attribution,/display HTML removed and entities decoded/);assert.match(m[4].attribution,/verse separators only/);assert(m[2].hebrew.includes('׀')&&m[2].hebrew.includes('\u2009'));assert(m[0].hebrew.includes('{ס}')&&m[1].hebrew.includes('{פ}')&&m[5].hebrew.includes('{ס}')&&m[6].hebrew.includes('{פ}'));
 assert.deepEqual(rows.filter(x=>x.parshaIds[0]===1).map(x=>x.ref),['Genesis 5:28-32','Genesis 6:5-8']);
 assert.match(m[0].sourceSpeaker,/Lemech, not Noach/);assert.match(m[2].sourceSpeaker,/never a human speaking persona/);assert.match(m[5].sourceSpeaker,/not a complete code/);assert.match(m[6].sourceSpeaker,/curse to Canaan, not all of Cham’s children/);
 assert.match(rows.find(r=>r.ref==='Rashi on Genesis 6:9:2').sourceSpeaker,/two later rabbinic readings/);assert.match(rows.find(r=>r.ref==='Sforno on Genesis 6:9:5').sourceSpeaker,/not an independently recorded public address/);assert.match(rows.find(r=>r.ref==='Ramban on Genesis 6:9:3').sourceSpeaker,/preferred plain meaning/);
 assert.match(rows.find(r=>r.ref==='Genesis 9:20-24').sourceSpeaker,/exact action is not specified/);assert.match(rows.find(r=>r.ref==='Genesis 9:12-17').sourceSpeaker,/not a guarantee against every storm/);
 assert(rows.find(r=>r.ref==='Genesis 8:15-22').hebrew.includes('הטהורה ומכל העוף הטהר'));
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/noach.json')).entries;assert.equal(optional.length,21);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={noachMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readNoachSourceSeed(forged),/Wrong Noach source corpus/);assert.equal(attachExplicitNoachSeed(fig,'noach',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Noach gets corrected history and source; Tevah, composites, aliases and prior eight remain isolated',async()=>{
 const r=await readNoachSourceSeed(raw),others=await getOther();
 for(const id of ['noach','Noach','NOACH']){assert(isExplicitNoach(fig,id));assert.deepEqual(attachExplicitNoachSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'noach-tevah',inline:true},{characterId:'unknown',actorName:'Noach',inline:true},{characterId:'inner-noach',actorName:'Noach',inline:true},{characterId:'Noah',actorName:'Noach',inline:true},{characterId:'נֹחַ',actorName:'Noach',inline:true},{characterId:'tevah',actorName:'Noach'},{characterId:'ark',actorName:'Noach',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Noach',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitNoachSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Tevah'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitNoachSeed(bad,'noach',r),bad);
 for(const other of others)assert.equal(attachExplicitNoachSeed(fig,'noach',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,147);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitNoachSeed(sage,'noach',r),sage);
});
test('Correct individual Noach narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readNoachSourceSeed(raw),f=attachExplicitNoachSeed(fig,'noach',r),fallback=attachExplicitNoachSeed(fig,'noach',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:2,name:'Noach'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('thought, speech, action')));assert(oldArc.some(x=>x.beat.includes('numbness')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/not Noach’s own birth recollection/);assert.match(arc,/Sforno describes benefiting others/);assert.match(arc,/The ark is an object/);assert.match(arc,/not narrated literal motives/);
  assert.match(arc,/Noach enters|enters with his family/);assert.match(arc,/not a recorded confession/);assert.match(arc,/not independently recorded Noach speech/);assert.match(arc,/Do not make an individual safety guarantee/);
  assert.match(arc,/no precise additional act recorded/);assert.match(arc,/curse Canaan, not all descendants of Cham/);assert.match(arc,/not a firsthand post-death memory/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  const group=resolveCharacter(catalog,{archetypeId:'noach-tevah',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitNoachSeed(group,null,r),parsha,lang}));
 }
});
test('Forty-two natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readNoachSourceSeed(raw),others=await getOther(),f=attachExplicitNoachSeed(fig,'noach',r);
 const topicCases=[
 [
  1,
  "Genesis 5:28-32",
  [
   "Who gave you your name and what hope did he express then?",
   "¿Quién te puso nombre y qué esperanza expresó entonces?",
   "מי נתן לך את שמך ואיזו תקווה הביע אז?"
  ]
 ],
 [
  1,
  "Genesis 6:5-8",
  [
   "Before the flood, what does the Torah say about finding favor in Hashem’s eyes?",
   "Antes del diluvio, ¿qué dice la Torá sobre hallar gracia ante Hashem?",
   "לפני המבול מה אומרת התורה על מציאת חן בעיני השם?"
  ]
 ],
 [
  2,
  "Genesis 6:9-13",
  [
   "How does the Torah describe your character compared with the corrupt generation?",
   "¿Cómo describe la Torá tu carácter frente a aquella generación corrupta?",
   "איך מתארת התורה את צדקותך מול הדור המושחת?"
  ]
 ],
 [
  2,
  "Genesis 6:14-16",
  [
   "What were the dimensions and floors of the ark you were told to build?",
   "¿Qué dimensiones y pisos debía tener el arca que te mandaron construir?",
   "מה היו המידות והקומות של התיבה שנצטווית לבנות?"
  ]
 ],
 [
  2,
  "Genesis 6:17-22",
  [
   "What supplies were you told to gather so everyone could eat in the ark?",
   "¿Qué provisiones tenías que reunir para que todos comieran en el arca?",
   "איזה מזון הצטווית לאסוף כדי שיהיה לכולם מה לאכול בתיבה?"
  ]
 ],
 [
  2,
  "Genesis 7:1-5",
  [
   "Why does the instruction distinguish seven pairs of clean animals from the others?",
   "¿Por qué la instrucción distingue siete parejas de los animales puros de los otros?",
   "למה הציווי מבחין בין שבעה זוגות של בהמות טהורות לבין האחרות?"
  ]
 ],
 [
  2,
  "Genesis 7:7-10",
  [
   "What happened when you and your family went inside because of the floodwaters?",
   "¿Qué pasó cuando entraste con tu familia por las aguas del diluvio?",
   "מה קרה כשנכנסת עם משפחתך מפני מי המבול?"
  ]
 ],
 [
  2,
  "Genesis 8:1-5",
  [
   "Where did the ark come to rest as the waters went down?",
   "¿Dónde se posó el arca cuando empezaron a bajar las aguas?",
   "היכן נחה התיבה כשהמים ירדו?"
  ]
 ],
 [
  2,
  "Genesis 8:6-12",
  [
   "How did you know that the waters had gone down when the dove came back?",
   "¿Cómo supiste que habían bajado las aguas cuando volvió la paloma?",
   "איך ידעת שקלו המים כשחזרה היונה?"
  ]
 ],
 [
  2,
  "Genesis 8:15-22",
  [
   "Who instructed you to leave and what did you do immediately afterward?",
   "¿Quién te ordenó salir y qué hiciste justo después?",
   "מי ציווה לך לצאת ומה עשית מיד לאחר מכן?"
  ]
 ],
 [
  2,
  "Genesis 9:1-11",
  [
   "What did Hashem command you concerning blood and the shedding of human blood?",
   "¿Qué te mandó Hashem acerca de la sangre y de derramar sangre humana?",
   "מה ציווה אותך השם על הדם ועל שפיכת דם האדם?"
  ]
 ],
 [
  2,
  "Genesis 9:12-17",
  [
   "What does the rainbow signify in Hashem's covenant with the earth?",
   "¿Qué representa el arcoíris en el pacto de Hashem con la tierra?",
   "מה מסמלת הקשת בברית של השם עם הארץ?"
  ]
 ],
 [
  2,
  "Genesis 9:20-24",
  [
   "What happened when you drank wine and your sons found you?",
   "¿Qué sucedió cuando bebiste vino y tus hijos te encontraron?",
   "מה קרה כששתית יין ובניך מצאו אותך?"
  ]
 ],
 [
  2,
  "Genesis 9:25-29",
  [
   "Whom did you curse and whom did you bless after the wine incident?",
   "¿A quién maldijiste y a quién bendijiste después del episodio del vino?",
   "את מי קיללת ואת מי בירכת אחרי המקרה של היין?"
  ]
 ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:stage===1?'Bereshit':'Noach'};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Noach');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [
  2,
  "Rashi on Genesis 6:9:2",
  [
   "Why do the sages disagree about the words 'in your generations'?",
   "¿Por qué los sabios interpretan de manera distinta la expresión 'en sus generaciones'?",
   "למה חז״ל נחלקו בפירוש המילה בדורותיו?"
  ]
 ],
 [
  2,
  "Rashi on Genesis 6:9:3",
  [
   "What is Rashi's distinction between walking with Hashem and Avraham walking before Him?",
   "¿Qué distingue Rashi entre caminar con Hashem y Avraham caminando delante de Él?",
   "מה ההבדל לפי רש״י בין להתהלך עם השם ובין אברהם שהתהלך לפניו?"
  ]
 ],
 [
  2,
  "Sforno on Genesis 6:9:5",
  [
   "According to Sforno, did you seek the good of others and rebuke your contemporaries?",
   "Según Sforno, ¿buscaste el bien de otros y reprendiste a tus contemporáneos?",
   "לפי ספורנו האם היטבת לזולת והוכחת את בני דורך?"
  ]
 ],
 [
  2,
  "Ramban on Genesis 6:9:3",
  [
   "How does Ramban explain the plain meaning of being righteous in those generations?",
   "¿Cómo explica Rambán el sentido simple de ser justo en aquellas generaciones?",
   "איך מסביר הרמב״ן את הפשט של צדיק בדורותיו?"
  ]
 ],
 [
  2,
  "Rashi on Genesis 7:7:2",
  [
   "What does Rashi mean when he calls you one of those with little faith?",
   "¿Qué quiere decir Rashi al incluirte entre los de poca fe?",
   "מה פירוש דברי רש״י שאף נח מקטני אמנה היה?"
  ]
 ],
 [
  2,
  "Rashi on Genesis 8:20:1",
  [
   "How does Rashi explain the extra clean animals in relation to your offering?",
   "¿Cómo explica Rashi los animales puros adicionales en relación con tu sacrificio?",
   "איך מסביר רש״י את ריבוי הבהמות הטהורות ביחס לקרבן שהקרבת?"
  ]
 ]
]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep later events out at Bereshit; explicit lifetime retrospection can include flood and dove',async()=>{
 const r=await readNoachSourceSeed(raw),f=attachExplicitNoachSeed(fig,'noach',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage===1)assert(list.length<=2);}
 for(const q of ['Looking back over your life, what happened when the dove returned with an olive leaf?','Mirando tu vida entera, ¿qué ocurrió cuando la paloma volvió con la hoja de olivo?','במבט לאחור בחייך מה קרה כשהיונה חזרה עם עלה זית?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:1},question:q});assert(picks.some(x=>x.ref==='Genesis 8:6-12'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what did you say about Canaan?','Sin adelantar la historia, en esta parashá, ¿a quién maldijiste?','בלי ספוילרים בשלב הזה בפרשה, מה אמרת על כנען?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:1},question:q});assert(picks.every(x=>x.parshaIds[0]===1));
 }
 for(const object of [{id:'tevah',name:'Tevah'},{id:'ark',name:'Ark'},{id:'noach-tevah',name:'Noach / Tevah'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:2},question:'ark?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/noach-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadNoachSourceSeed(),loadNoachSourceSeed()]);assert.equal(a.length,20);assert.equal(a,b);assert.equal(await loadNoachSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchNoachSourceSeed(),[])}
 const corrected=attachExplicitNoachSeed(fig,'noach',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
