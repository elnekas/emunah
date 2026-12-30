import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readBilamSourceSeed,attachExplicitBilamSeed,isExplicitBilam,loadBilamSourceSeed,fetchBilamSourceSeed} from '../src/lib/olam-reviewed-study/bilam-native-seed.mjs';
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
import {readMiriamSourceSeed,attachExplicitMiriamSeed} from '../src/lib/olam-reviewed-study/miriam-native-seed.mjs';
import {readYehoshuaSourceSeed,attachExplicitYehoshuaSeed} from '../src/lib/olam-reviewed-study/yehoshua-native-seed.mjs';
import {readAharonSourceSeed,attachExplicitAharonSeed} from '../src/lib/olam-reviewed-study/aharon-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/bilam-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json','esav-native-seed-v1/sources.json','miriam-native-seed-v1/sources.json','yehoshua-native-seed-v1/sources.json','aharon-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed,readEsavSourceSeed,readMiriamSourceSeed,readYehoshuaSourceSeed,readAharonSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed,attachExplicitEsavSeed,attachExplicitMiriamSeed,attachExplicitYehoshuaSeed,attachExplicitAharonSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah','esav','miriam','yehoshua','aharon'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('bilam');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));



test('Bilam exact 22 two-book sources: 15 Torah,7 attributed commentaries,11 licensed MAM; no unlicensed Avot or optional activation',async()=>{
 const rows=await readBilamSourceSeed(raw);assert.equal(rows.length,22);assert.equal(rows.filter(r=>r.kind==='torah').length,15);assert.equal(rows.filter(r=>r.kind==='commentary').length,7);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[40,42,49]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,10);assert.equal(rows.filter(r=>r.license==='CC0').length,1);
 assert.equal(new Set(rows.map(r=>r.ref)).size,22);assert(!rows.some(r=>r.ref.includes('Avot')));
 for(const r of rows){assert.deepEqual(r.personaIds,['bilam']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.hebrew.length<=3600&&r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Numbers 22:2-7','Numbers 22:15-21','Numbers 22:36-41','Numbers 23:13-26','Numbers 24:10-14','Numbers 24:15-19','Numbers 24:25','Numbers 25:1-3','Numbers 31:8','Numbers 31:15-16','Deuteronomy 23:4-6']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[6,7,6,14,5,5,1,3,1,2,3]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,2,4,5,7,8,9,10])assert.match(m[i].attribution,/verse separators only/);for(const i of [1,3,6])assert.match(m[i].attribution,/display HTML removed and entities decoded/);
 assert(rows.filter(x=>x.author==='Rashi').every(x=>x.version.endsWith('corrected vocalization')));assert.equal(rows.find(x=>x.author==='Sforno').version,'Sefaria Vocalized Edition');
 for(const [ref,needle] of [['Numbers 22:2-7','Balak’s request'],['Numbers 22:22-35','not a literal account'],['Rashi on Numbers 22:12:1','not additional directly recorded Torah words'],['Sforno on Numbers 22:12:1','not directly quoted Divine speech'],['Rashi on Numbers 22:18:1','not direct proof'],['Rashi on Numbers 24:2:2','not the plain verse'],['Numbers 25:1-3','Neither Bilam’s name nor an action or speech by him appears'],['Numbers 31:8','not an event that Bilam can report as firsthand post-death memory'],['Numbers 31:15-16','Moshe’s recorded later attribution'],['Deuteronomy 23:4-6','not apply ancient legal categories to present ethnicity']])assert(rows.find(r=>r.ref===ref).sourceSpeaker.includes(needle),ref);
 assert.equal(rows.find(r=>r.ref==='Numbers 25:1-3').parshaIds[0],40);assert.equal(rows.find(r=>r.ref==='Numbers 31:8').parshaIds[0],42);assert.equal(rows.find(r=>r.ref==='Deuteronomy 23:4-6').parshaIds[0],49);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={bilamMamCredit}'));for(const x of m)assert(renderer.includes(x.id));assert.throws(()=>read('../public/olam-katan/reviewed-study-v1/bilam.json'),{code:'ENOENT'});
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readBilamSourceSeed(forged),/Wrong Bilam source corpus/);assert.equal(attachExplicitBilamSeed(fig,'bilam',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Bilam gets corrected history and source; other roles, singleton archetype fallback, aliases and prior fourteen remain isolated',async()=>{
 const r=await readBilamSourceSeed(raw),others=await getOther();
 for(const id of ['bilam','Bilam','BILAM']){assert(isExplicitBilam(fig,id));assert.deepEqual(attachExplicitBilamSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'bilam-balak',inline:true},{characterId:'unknown',actorName:'Bilam',inline:true},{characterId:'inner-bilam',actorName:'Bilam',inline:true},{characterId:'Balaam',actorName:'Bilam',inline:true},{characterId:'balak',actorName:'Bilam',inline:true},{characterId:'bilam-balak',actorName:'Bilam',inline:true},{characterId:'בִּלְעָם',actorName:'Bilam',inline:true},{characterId:'moshe',actorName:'Bilam'},{characterId:'staff',actorName:'Bilam',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Bilam',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitBilamSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Balak'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitBilamSeed(bad,'bilam',r),bad);
 for(const other of others)assert.equal(attachExplicitBilamSeed(fig,'bilam',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,268);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitBilamSeed(sage,'bilam',r),sage);
});


test('Correct explicit Bilam chronology and recorded speaker only, retain all other inner teaching and warm failure behavior',async()=>{
 const r=await readBilamSourceSeed(raw),f=attachExplicitBilamSeed(fig,'bilam',r),fallback=attachExplicitBilamSeed(fig,'bilam',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:40,name:'Balak'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  for(const needle of ['Distinct','conditional','No justification of animal cruelty','actual recorded wish','later commentary','Neither Bilam’s name nor an action or statement by him appears here','not an actual individually recorded Bilam plan','not Bilam’s first-person post-death explanation'])assert(arc.toLowerCase().includes(needle.toLowerCase()),needle);
  assert(g.character.story_arc_trajectory.some(x=>x.parshaId===42&&x.beat.includes('Numbers 31:8')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===49&&x.beat.includes('Deuteronomy 23:4–6')));
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:old.character.story_arc_trajectory}},old);
  const group=resolveCharacter(catalog,{archetypeId:'bilam-balak',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitBilamSeed(group,null,r),parsha,lang}));
 }
});
test('66 natural EN/ES/HE questions retrieve intended references, separate commentary, cited local panel markers and no wrong-role markers',async()=>{
 const r=await readBilamSourceSeed(raw),others=await getOther(),f=attachExplicitBilamSeed(fig,'bilam',r);
 const topicCases=[
  [
    40,
    "Numbers 22:2-7",
    [
      "Why does the Torah say Balak sent messengers to you?",
      "¿Por qué dice la Torá que Balac te envió mensajeros?",
      "למה מספרת התורה שבלק שלח אליך שליחים?"
    ]
  ],
  [
    40,
    "Numbers 22:8-14",
    [
      "What was the first answer Hashem gave concerning whether you could go with the visitors?",
      "¿Cuál fue la primera respuesta de Hashem respecto a si podías ir con los visitantes?",
      "מה הייתה התשובה הראשונה של השם לגבי ההליכה עם האנשים?"
    ]
  ],
  [
    40,
    "Numbers 22:15-21",
    [
      "What did you answer the more distinguished emissaries, and what condition was given for going?",
      "¿Qué respondiste a los enviados más distinguidos y qué condición se dio para poder ir?",
      "מה ענית לשרים החשובים יותר ומה היה התנאי להליכה עמם?"
    ]
  ],
  [
    40,
    "Numbers 22:22-35",
    [
      "What does the narrator say the donkey saw before you saw the angel?",
      "¿Qué dice el narrador que vio la asna antes de que tú vieras al ángel?",
      "מה מספר הכתוב שהאתון ראתה לפני שראית את המלאך?"
    ]
  ],
  [
    40,
    "Numbers 22:36-41",
    [
      "What did you say to Balak when he came out to meet you and asked why you had delayed?",
      "¿Qué le dijiste a Balac cuando salió a recibirte y preguntó por qué tardaste?",
      "מה אמרת לבלק כשיצא לקראתך ושאל למה התעכבת?"
    ]
  ],
  [
    40,
    "Numbers 23:7-12",
    [
      "What is the first oracle’s description of the people dwelling apart, and how did Balak respond?",
      "¿Qué dice el primer oráculo del pueblo que habita apartado y cómo respondió Balac?",
      "מה נאמר במשל הראשון על עם לבדד ישכון ואיך הגיב בלק?"
    ]
  ],
  [
    40,
    "Numbers 23:13-26",
    [
      "What did you say in the second oracle about Hashem not being a man who lies or changes His mind?",
      "¿Qué dijiste en el segundo oráculo acerca de que Hashem no es un hombre que miente o cambia de parecer?",
      "מה אמרת במשל השני על כך שהשם אינו איש שיכזב או ישנה דעתו?"
    ]
  ],
  [
    40,
    "Numbers 24:1-9",
    [
      "What happened in the narrative when you saw Israel dwelling by the tribes and spoke about the tents?",
      "¿Qué sucedió cuando viste a Israel acampado según sus tribus y hablaste de sus tiendas?",
      "מה קרה כשראית את ישראל שוכן לשבטיו ודיברת על אוהליו?"
    ]
  ],
  [
    40,
    "Numbers 24:10-14",
    [
      "What did Balak say in anger about the three blessings, and how did you answer?",
      "¿Qué dijo Balac enfadado acerca de las tres bendiciones y cómo respondiste?",
      "מה אמר בלק בכעס על שלוש הברכות ואיך ענית?"
    ]
  ],
  [
    40,
    "Numbers 24:15-19",
    [
      "What words about a star and a scepter appear in the later ancient oracle?",
      "¿Qué palabras acerca de una estrella y un cetro aparecen en el oráculo antiguo posterior?",
      "אילו מילים על כוכב ושבט מופיעות במשל העתיק המאוחר יותר?"
    ]
  ],
  [
    40,
    "Numbers 24:25",
    [
      "What does the narrator report about your departure and Balak going his own way?",
      "¿Qué dice el narrador acerca de tu partida y de que Balac se fuera por su camino?",
      "מה מסופר על עזיבתך ועל בלק שהלך לדרכו?"
    ]
  ],
  [
    40,
    "Numbers 25:1-3",
    [
      "What does the narrative say happened at Shittim and Peor, and are you named in those verses?",
      "¿Qué relata el texto que ocurrió en Sitim y Peor, y te nombra en esos versículos?",
      "מה מסופר בשיטים ובבעל פעור והאם אתה מוזכר בפסוקים הללו?"
    ]
  ],
  [
    42,
    "Numbers 31:8",
    [
      "What does the later narrator say about your death in the Midian account?",
      "¿Qué dice el narrador posterior de tu muerte en el relato de Madián?",
      "מה מספר הכתוב המאוחר על מותך בסיפור מדין?"
    ]
  ],
  [
    42,
    "Numbers 31:15-16",
    [
      "What did Moshe later say about the advice attributed to you and the episode of Peor?",
      "¿Qué dijo Moshé posteriormente acerca del consejo que te atribuyó y el episodio de Peor?",
      "מה אמר משה אחר כך על העצה שייחס לך בעניין פעור?"
    ]
  ],
  [
    49,
    "Deuteronomy 23:4-6",
    [
      "What does Moshe’s much later address say about your being hired and Hashem transforming the curse to a blessing?",
      "¿Qué dice la alocución mucho más tardía de Moshé sobre tu contratación y que Hashem transformó la maldición en bendición?",
      "מה אומר נאומו המאוחר של משה על ששכרו אותך ועל הפיכת הקללה לברכה?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 22:12:1",
    [
      "How does Rashi distinguish the refusal to go, the refusal to curse, and the analogy of the insect?",
      "¿Cómo distingue Rashi entre no ir, no maldecir y la comparación del insecto?",
      "איך מבחין רש״י בין איסור ההליכה לאיסור הקללה ולמשל הצרעה?"
    ]
  ],
  [
    40,
    "Sforno on Numbers 22:12:1",
    [
      "How does Sforno understand the restriction of going even without speaking a curse?",
      "¿Cómo entiende Sforno la restricción de ir aun sin pronunciar una maldición?",
      "איך ספורנו מפרש את איסור ההליכה גם בלי קללה בפה?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 22:18:1",
    [
      "What character trait does Rashi infer from the words about a house full of silver and gold?",
      "¿Qué rasgo de carácter infiere Rashi de las palabras sobre una casa llena de plata y oro?",
      "איזו מידה מסיק רש״י מן הדברים על בית מלא כסף וזהב?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 22:18:2",
    [
      "How does Rashi explain your statement that you could not exceed Hashem’s words?",
      "¿Cómo explica Rashi tu afirmación de no poder sobrepasar las palabras de Hashem?",
      "איך רש״י מפרש את דבריך שלא תוכל לעבור את פי השם?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 24:2:1",
    [
      "What three traits does Rashi identify in the commentary about lifting up your eyes?",
      "¿Qué tres rasgos identifica Rashi al comentar el alzar de tus ojos?",
      "אילו שלוש מידות מזהה רש״י בפירוש על נשיאת עיניך?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 24:2:2",
    [
      "How does Rashi describe the positions of the tent entrances and respect for one another’s privacy?",
      "¿Cómo describe Rashi la disposición de las entradas de las tiendas y el respeto a la intimidad ajena?",
      "איך רש״י מתאר את מיקום פתחי האוהלים ואת שמירת פרטיות האחר?"
    ]
  ],
  [
    40,
    "Rashi on Numbers 24:2:3",
    [
      "According to Rashi, what change does he interpret in your heart when the spirit came upon you?",
      "Según Rashi, ¿qué cambio interpreta en tu corazón al venir sobre ti el espíritu?",
      "לפי רש״י איזה שינוי הוא מפרש בלבך כששרתה עליך הרוח?"
    ]
  ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({40:'Balak',42:'Matot',49:'Ki Teitzei'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Bilam');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
});


test('Scoped current vs retrospective sources distinguish actual ancient narrative, later death/attribution and later legal-historical address',async()=>{
 const r=await readBilamSourceSeed(raw),f=attachExplicitBilamSeed(fig,'bilam',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<40)assert.equal(list.length,0);}
 const topics=[["en", "Looking back over your whole life, what does the later narrator report about your death in Midian?", "Without spoilers, at this stage, what did Balak ask you to do when he sent messengers?"], ["es", "Mirando tu vida entera, ¿qué cuenta el narrador posterior acerca de tu muerte en Madián?", "Hasta ahora sin adelantar la historia, ¿qué te pidió Balac al enviar mensajeros?"], ["he", "במבט לאחור בחייך, מה מסופר על מותך במדין?", "בלי ספוילרים בשלב הזה, מה ביקש ממך בלק כששלח שליחים?"]];
 for(const [lang,retrospective,current] of topics){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:40},question:retrospective});assert(picks.some(x=>x.ref==='Numbers 31:8'),lang+': '+retrospective);
  const now=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:40},question:current});assert(now.every(x=>x.parshaIds[0]<=40));assert(now.some(x=>x.ref==='Numbers 22:2-7'),current);
 }
 for(const object of [{id:'balak',name:'Balak'},{id:'donkey',name:'Donkey'},{id:'moshe',name:'Moshe'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:40},question:'Bilam?'}),[]);
});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/bilam-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadBilamSourceSeed(),loadBilamSourceSeed()]);assert.equal(a.length,22);assert.equal(a,b);assert.equal(await loadBilamSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchBilamSourceSeed(),[])}
 const corrected=attachExplicitBilamSeed(fig,'bilam',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
