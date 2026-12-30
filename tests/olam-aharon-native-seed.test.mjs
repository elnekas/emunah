import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readAharonSourceSeed,attachExplicitAharonSeed,isExplicitAharon,loadAharonSourceSeed,fetchAharonSourceSeed} from '../src/lib/olam-reviewed-study/aharon-native-seed.mjs';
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
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/aharon-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json','esav-native-seed-v1/sources.json','miriam-native-seed-v1/sources.json','yehoshua-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed,readEsavSourceSeed,readMiriamSourceSeed,readYehoshuaSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed,attachExplicitEsavSeed,attachExplicitMiriamSeed,attachExplicitYehoshuaSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah','esav','miriam','yehoshua'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('aharon');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));


test('Aharon exact 25 three-book sources; 20 Torah, 5 attributed readings, 11 credited MAM; optional 19 protected/disjoint, oversized Ramban held',async()=>{
 const rows=await readAharonSourceSeed(raw);assert.equal(rows.length,25);assert.equal(rows.filter(r=>r.kind==='torah').length,20);assert.equal(rows.filter(r=>r.kind==='commentary').length,5);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[13,14,16,20,21,25,26,35,36,38,39]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,13);assert.equal(rows.filter(r=>r.license==='CC0').length,1);
 assert.equal(new Set(rows.map(r=>r.ref)).size,25);assert(!rows.some(r=>r.ref==='Ramban on Numbers 8:2:1'));
 for(const r of rows){assert.deepEqual(r.personaIds,['aharon']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.hebrew.length<=3600&&r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Exodus 4:27-31','Exodus 7:1-7','Exodus 17:10-12','Exodus 32:21-24','Leviticus 8:1-13','Leviticus 9:22-24','Leviticus 10:16-20','Numbers 6:22-27','Numbers 8:1-4','Numbers 12:9-15','Numbers 20:22-29']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[5,7,3,4,13,3,5,6,4,7,8]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,2])assert.match(m[i].attribution,/verse separators only/);for(const i of [1,3,4,5,6,7,8,9,10])assert.match(m[i].attribution,/display HTML removed and entities decoded/);
 assert(rows.filter(x=>x.author==='Rashi'&&x.ref.includes('Numbers')).every(x=>x.version.endsWith('corrected vocalization')));assert(rows.filter(x=>x.author==='Rashi'&&!x.ref.includes('Numbers')).every(x=>x.version.endsWith('1929-1934')));
 assert.match(rows.find(r=>r.ref==='Exodus 4:10-16').sourceSpeaker,/not a direct statement by Aharon/);assert.match(rows.find(r=>r.ref==='Rashi on Exodus 32:2:1').sourceSpeaker,/attributed interpretation/);assert.match(m[3].sourceSpeaker,/Aharon’s recorded answer/);
 assert.match(rows.find(r=>r.ref==='Leviticus 10:1-3').sourceSpeaker,/not a stated absence of grief/);assert.match(m[6].sourceSpeaker,/Aharon directly responds/);assert.match(m[7].sourceSpeaker,/prescribed words/);assert.match(m[9].sourceSpeaker,/prayer for healing is Moshe’s/);assert.match(rows.find(r=>r.ref==='Numbers 20:7-13').sourceSpeaker,/recorded striker\/speaker/);assert.match(m[10].sourceSpeaker,/no first-person post-death memory/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/aharon.json')).entries;assert.equal(optional.length,19);assert(!rows.some(r=>optional.some(o=>o.ref===r.ref)));
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={aharonMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readAharonSourceSeed(forged),/Wrong Aharon source corpus/);assert.equal(attachExplicitAharonSeed(fig,'aharon',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Aharon gets corrected history and source; other roles, singleton archetype fallback, aliases and prior thirteen remain isolated',async()=>{
 const r=await readAharonSourceSeed(raw),others=await getOther();
 for(const id of ['aharon','Aharon HaKohen','AHARON HAKOHEN']){assert(isExplicitAharon(fig,id));assert.deepEqual(attachExplicitAharonSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'aharon',inline:true},{characterId:'unknown',actorName:'Aharon HaKohen',inline:true},{characterId:'inner-aharon',actorName:'Aharon HaKohen',inline:true},{characterId:'Aaron',actorName:'Aharon HaKohen',inline:true},{characterId:'אַהֲרֹן',actorName:'Aharon HaKohen',inline:true},{characterId:'moshe',actorName:'Aharon HaKohen'},{characterId:'staff',actorName:'Aharon HaKohen',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Aharon HaKohen',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitAharonSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Aharon'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitAharonSeed(bad,'aharon',r),bad);
 for(const other of others)assert.equal(attachExplicitAharonSeed(fig,'aharon',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,246);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitAharonSeed(sage,'aharon',r),sage);
});

test('Correct explicitly selected narrative and one inherited shadow attribution only; warm existing teaching and source-failure fallback exact',async()=>{
 const r=await readAharonSourceSeed(raw),f=attachExplicitAharonSeed(fig,'aharon',r),fallback=attachExplicitAharonSeed(fig,'aharon',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:26,name:'Shmini'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);
  assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  assert.match(old.character.shadow_katnut,/Golden Calf to buy time/);assert.match(g.character.shadow_katnut,/Rashi’s explanation.*attributed reading/);
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  for(const needle of ['not Aharon’s recorded interior monologue','not an independently recorded private motive','does not prove absence of pain','Aharon later actually responds','prescribed words','Moshe’s prayer','does not specify a separate striking action','first-person post-death memories'])assert((arc+' '+g.character.shadow_katnut).includes(needle),needle);
  assert(g.character.story_arc_trajectory.some(x=>x.parshaId===25&&x.beat.includes('Leviticus 8:1–13')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===38&&x.beat.includes('Numbers 17:9–15')));
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:old.character.story_arc_trajectory,shadow_katnut:old.character.shadow_katnut}},old);
  const group=resolveCharacter(catalog,{archetypeId:'aharon',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitAharonSeed(group,null,r),parsha,lang}));
 }
});

test('75 natural EN/ES/HE questions retrieve intended references, separate commentary, cited local panel markers and no wrong-role markers',async()=>{
 const r=await readAharonSourceSeed(raw),others=await getOther(),f=attachExplicitAharonSeed(fig,'aharon',r);
 const topicCases=[
  [
    13,
    "Exodus 4:10-16",
    [
      "What does Hashem tell Moshe about your speech and your joy on seeing him?",
      "¿Qué le dice Hashem a Moshé acerca de tus palabras y tu alegría al verlo?",
      "מה אומר השם למשה על דיבורך ועל שמחתך כשתראה אותו?"
    ]
  ],
  [
    13,
    "Exodus 4:27-31",
    [
      "What did you do when you met Moshe at the mountain and later spoke to the elders?",
      "¿Qué hiciste al encontrarte con Moshé en el monte y hablar luego ante los ancianos?",
      "מה עשית כשפגשת את משה בהר ואחר כך דיברת אל הזקנים?"
    ]
  ],
  [
    14,
    "Exodus 7:1-7",
    [
      "What role did Hashem assign you to speak before Pharaoh alongside Moshe?",
      "¿Qué papel te asignó Hashem para hablar ante el faraón junto a Moshé?",
      "איזה תפקיד נתן לך השם לדבר לפני פרעה לצד משה?"
    ]
  ],
  [
    14,
    "Exodus 7:8-12",
    [
      "What happened with your staff in Pharaoh’s presence, according to the narrated sign?",
      "¿Qué pasó con tu vara ante el faraón según la señal que se relata?",
      "מה קרה למטך לפני פרעה לפי האות המסופר?"
    ]
  ],
  [
    16,
    "Exodus 17:10-12",
    [
      "What does the narrator say about you and Chur supporting Moshe’s hands?",
      "¿Qué dice el narrador de ti y Jur sosteniendo las manos de Moshé?",
      "מה מספר הכתוב עליך ועל חור שתמכתם בידי משה?"
    ]
  ],
  [
    20,
    "Exodus 28:1-4",
    [
      "What did the instructions to Moshe say about your priestly garments?",
      "¿Qué decían las instrucciones a Moshé acerca de tus vestiduras sacerdotales?",
      "מה נאמר למשה על בגדי הכהונה שלך?"
    ]
  ],
  [
    21,
    "Exodus 32:1-5",
    [
      "What does the text report about the gold ornaments you received and the altar you made?",
      "¿Qué relata el texto acerca de las joyas de oro que recibiste y el altar que construiste?",
      "מה מספר הכתוב על תכשיטי הזהב שקיבלת ועל המזבח שבנית?"
    ]
  ],
  [
    21,
    "Exodus 32:21-24",
    [
      "What did you answer when Moshe asked what the people had done to you?",
      "¿Qué contestaste cuando Moshé te preguntó qué te había hecho el pueblo?",
      "מה ענית כשמשה שאל מה עשה לך העם הזה?"
    ]
  ],
  [
    25,
    "Leviticus 8:1-13",
    [
      "How does the Torah describe Moshe assembling the congregation and dressing you and your sons for the priesthood?",
      "¿Cómo describe la Torá que Moshé reunió a la comunidad y te vistió con tus hijos para el sacerdocio?",
      "איך התורה מתארת את הקהלת העדה והלבשתך ובניך לכהונה על ידי משה?"
    ]
  ],
  [
    26,
    "Leviticus 9:22-24",
    [
      "What is narrated about your blessing the people and then appearing with Moshe as the glory was seen?",
      "¿Qué se relata de tu bendición al pueblo y de tu aparición con Moshé cuando se vio la gloria?",
      "מה מסופר על ברכתך לעם ועל צאתך עם משה כאשר נראה הכבוד?"
    ]
  ],
  [
    26,
    "Leviticus 10:1-3",
    [
      "What does the Torah say about your response after the deaths of Nadav and Avihu?",
      "¿Qué dice la Torá de tu reacción tras la muerte de Nadav y Avihú?",
      "מה מספרת התורה על תגובתך אחרי מות נדב ואביהוא?"
    ]
  ],
  [
    36,
    "Numbers 8:1-4",
    [
      "What did the instruction say about the seven lamps of the menorah?",
      "¿Qué decía la instrucción acerca de las siete lámparas de la menorá?",
      "מה נאמר בציווי על שבעת נרות המנורה?"
    ]
  ],
  [
    36,
    "Numbers 12:1-8",
    [
      "What did you and Miriam say about prophecy, and how did Hashem answer?",
      "¿Qué dijeron tú y Miriam acerca de la profecía y cómo respondió Hashem?",
      "מה אמרתם אתה ומרים על הנבואה ואיך ענה השם?"
    ]
  ],
  [
    36,
    "Numbers 12:9-15",
    [
      "What did you say when you saw Miriam’s condition and Moshe prayed?",
      "¿Qué dijiste cuando viste la condición de Miriam y Moshé rezó?",
      "מה אמרת כשראית את מצבה של מרים ומשה התפלל?"
    ]
  ],
  [
    38,
    "Numbers 17:9-15",
    [
      "What does the ancient narrative say you did when the community faced the plague?",
      "¿Qué relata la historia antigua que hiciste cuando la comunidad sufrió la plaga?",
      "מה מספר הסיפור העתיק שעשית כשהעדה עמדה מול המגפה?"
    ]
  ],
  [
    38,
    "Numbers 17:20-24",
    [
      "What did Moshe find had happened to your staff for the house of Levi?",
      "¿Qué encontró Moshé que había ocurrido con tu vara de la casa de Leví?",
      "מה מצא משה שקרה למטך לבית לוי?"
    ]
  ],
  [
    39,
    "Numbers 20:7-13",
    [
      "What does the text say Hashem instructed concerning the rock, and what was said to the two brothers afterward?",
      "¿Qué dice el texto que mandó Hashem respecto a la roca y qué les dijo después a los dos hermanos?",
      "מה מספר הכתוב שציווה השם לגבי הסלע ומה אמר אחר כך לשני האחים?"
    ]
  ],
  [
    39,
    "Numbers 20:22-29",
    [
      "What does the narrator say about the transfer of your garments to Elazar and mourning at Mount Hor?",
      "¿Qué dice el narrador del traspaso de tus vestiduras a Eleazar y del duelo en el monte Hor?",
      "מה מספר הכתוב על העברת בגדיך לאלעזר ועל האבל בהר ההר?"
    ]
  ],
  [
    35,
    "Numbers 6:22-27",
    [
      "What words were given to you and your sons for blessing the people of Israel?",
      "¿Qué palabras les dieron a ti y a tus hijos para bendecir al pueblo de Israel?",
      "אילו מילים ניתנו לך ולבניך כדי לברך את בני ישראל?"
    ]
  ],
  [
    26,
    "Leviticus 10:16-20",
    [
      "What answer did you give Moshe when he questioned the handling of the offering that day?",
      "¿Qué respuesta diste a Moshé cuando preguntó por el manejo de la ofrenda aquel día?",
      "מה ענית למשה כששאל על מה שנעשה בקרבן באותו יום?"
    ]
  ],
  [
    13,
    "Rashi on Exodus 4:14:3",
    [
      "How does Rashi explain your joy for Moshe and link it to the breastplate over the heart?",
      "¿Cómo explica Rashi tu alegría por Moshé y la relaciona con el pectoral sobre el corazón?",
      "איך מקשר רש״י את שמחתך במשה לחושן שעל הלב?"
    ]
  ],
  [
    13,
    "Ramban on Exodus 4:14:1",
    [
      "How does Ramban understand your willingness to meet and speak for Moshe of your own accord?",
      "¿Cómo entiende Rambán tu disposición de salir al encuentro de Moshé y hablar voluntariamente por él?",
      "איך מפרש הרמב״ן את רצונך לצאת לקראת משה ולדבר בעדו מרצונך?"
    ]
  ],
  [
    21,
    "Rashi on Exodus 32:2:1",
    [
      "What later interpretation does Rashi give about your requesting the jewelry to gain time for Moshe to return?",
      "¿Qué interpretación posterior da Rashi de pedir las joyas para ganar tiempo hasta el regreso de Moshé?",
      "איזה פירוש מביא רש״י לבקשת התכשיטים כדי לעכב עד שיחזור משה?"
    ]
  ],
  [
    26,
    "Rashi on Leviticus 10:3:2",
    [
      "What does Rashi say was the reward for your silence in that moment?",
      "¿Qué dice Rashi que fue la recompensa por tu silencio en aquel momento?",
      "מה אומר רש״י שהיה שכרך על השתיקה באותו רגע?"
    ]
  ],
  [
    36,
    "Rashi on Numbers 8:2:1",
    [
      "How does Rashi connect your feeling at the princes' dedication to the greater share of lighting the lamps?",
      "¿Cómo relaciona Rashi tu sentimiento ante la dedicación de los príncipes con la parte de encender las lámparas?",
      "איך מקשר רש״י את הרגשתך בחנוכת הנשיאים לחלקך בהדלקת הנרות?"
    ]
  ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({13:'Shemot',14:'Vaera',16:'Beshalach',20:'Tetzaveh',21:'Ki Tisa',25:'Tzav',26:'Shmini',35:'Naso',36:'Behaalotcha',38:'Korach',39:'Chukat'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Aharon HaKohen');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
});

test('Current-stage scope and explicitly retrospective questions do not confuse post-death or future story events',async()=>{
 const r=await readAharonSourceSeed(raw),f=attachExplicitAharonSeed(fig,'aharon',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<13)assert.equal(list.length,0);}
 for(const q of ['Looking back over your whole life, what does the narrator tell us about your death at Mount Hor?','Mirando tu vida entera, ¿qué dice el narrador sobre tu muerte en el monte Hor?','במבט לאחור בחייך מה מסופר על מותך בהר ההר?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:13},question:q});assert(picks.some(x=>x.ref==='Numbers 20:22-29'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what does the narrator say of your later death at Mount Hor?','Sin adelantar la historia, en esta parashá, ¿qué dice de tu muerte en el monte Hor?','בלי ספוילרים בשלב הזה בפרשה, מה מסופר על מותך בהר ההר?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:13},question:q});assert(picks.every(x=>x.parshaIds[0]<=13));
 }
 for(const object of [{id:'moshe',name:'Moshe'},{id:'menorah',name:'Menorah'},{id:'miriam',name:'Miriam'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:36},question:'Aharon?'}),[]);
});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/aharon-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadAharonSourceSeed(),loadAharonSourceSeed()]);assert.equal(a.length,25);assert.equal(a,b);assert.equal(await loadAharonSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchAharonSourceSeed(),[])}
 const corrected=attachExplicitAharonSeed(fig,'aharon',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
