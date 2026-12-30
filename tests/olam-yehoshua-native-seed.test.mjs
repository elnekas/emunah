import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readYehoshuaSourceSeed,attachExplicitYehoshuaSeed,isExplicitYehoshua,loadYehoshuaSourceSeed,fetchYehoshuaSourceSeed} from '../src/lib/olam-reviewed-study/yehoshua-native-seed.mjs';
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
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/yehoshua-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json','esav-native-seed-v1/sources.json','miriam-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed,readEsavSourceSeed,readMiriamSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed,attachExplicitEsavSeed,attachExplicitMiriamSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah','esav','miriam'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('yehoshua');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Yehoshua exact 19 multi-book sources: 14 Torah, 5 attributed readings, 9 credited MAM; optional11 disjoint',async()=>{
 const rows=await readYehoshuaSourceSeed(raw);assert.equal(rows.length,19);assert.equal(rows.filter(r=>r.kind==='torah').length,14);assert.equal(rows.filter(r=>r.kind==='commentary').length,5);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[16,18,21,36,37,41,44,52,54]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,8);assert.equal(rows.filter(r=>r.license==='CC0').length,2);
 for(const r of rows){assert.deepEqual(r.personaIds,['yehoshua']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Exodus 24:12-14','Exodus 32:15-18','Numbers 11:26-29','Numbers 13:8','Numbers 13:16','Numbers 14:36-38','Deuteronomy 3:21-22','Deuteronomy 31:23','Deuteronomy 34:9']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[3,4,4,1,1,3,2,1,1]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,1,3,4,7,8])assert.match(m[i].attribution,/verse separators only/);for(const i of [2,5,6])assert.match(m[i].attribution,/display HTML removed and entities decoded/);assert(m[2].hebrew.includes('׀')&&m[2].hebrew.includes('\u2009'));assert(m[5].hebrew.includes('(וילונו) [וַיַּלִּ֤ינוּ]'));assert(m[6].hebrew.includes('{ס}'));
 assert.deepEqual(rows.filter(x=>x.author==='Rashi'&&x.ref.includes('Numbers')).map(x=>x.version),Array(2).fill("Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann -- corrected vocalization"));assert(rows.filter(x=>x.author==='Rashi'&&x.ref.includes('Deuteronomy')).every(x=>x.version.endsWith('1929-1934')));
 assert.equal(rows.find(x=>x.ref==='Exodus 24:12-14').parshaIds[0],18);
 assert.match(m[0].sourceSpeaker,/Moshe ascends/);assert.match(m[1].sourceSpeaker,/Moshe directly replies/);assert.match(m[2].sourceSpeaker,/not supply independent knowledge/);assert.match(m[4].sourceSpeaker,/later attributed readings/);assert.match(m[5].sourceSpeaker,/particular ancient narrative/);assert.match(m[7].sourceSpeaker,/not a guarantee/);assert.match(m[8].sourceSpeaker,/does not document later achievements/);
 assert.match(rows.find(r=>r.ref==='Exodus 17:9-14').sourceSpeaker,/map ancient Amalek to modern/);assert.match(rows.find(r=>r.ref==='Exodus 33:11').sourceSpeaker,/Divine encounter is Moshe’s/);assert.match(rows.find(r=>r.ref==='Numbers 14:6-9').sourceSpeaker,/whole plural speech jointly attributed/);assert.match(rows.find(r=>r.ref==='Numbers 27:15-23').sourceSpeaker,/Distinguish Moshe’s request/);assert.match(rows.find(r=>r.ref==='Rashi on Deuteronomy 31:7:1').sourceSpeaker,/not an instruction for modern physical force/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/yehoshua.json')).entries;assert.equal(optional.length,11);assert(!rows.some(r=>optional.some(o=>o.ref===r.ref)));
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={yehoshuaMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readYehoshuaSourceSeed(forged),/Wrong Yehoshua source corpus/);assert.equal(attachExplicitYehoshuaSeed(fig,'yehoshua',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Yehoshua gets corrected history and source; other roles, singleton archetype fallback, aliases and prior twelve remain isolated',async()=>{
 const r=await readYehoshuaSourceSeed(raw),others=await getOther();
 for(const id of ['yehoshua','Yehoshua bin Nun','YEHOSHUA BIN NUN']){assert(isExplicitYehoshua(fig,id));assert.deepEqual(attachExplicitYehoshuaSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'yehoshua',inline:true},{characterId:'unknown',actorName:'Yehoshua bin Nun',inline:true},{characterId:'inner-yehoshua',actorName:'Yehoshua bin Nun',inline:true},{characterId:'Joshua',actorName:'Yehoshua bin Nun',inline:true},{characterId:'יְהוֹשֻׁעַ',actorName:'Yehoshua bin Nun',inline:true},{characterId:'moshe',actorName:'Yehoshua bin Nun'},{characterId:'staff',actorName:'Yehoshua bin Nun',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Yehoshua bin Nun',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitYehoshuaSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Yehoshua'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitYehoshuaSeed(bad,'yehoshua',r),bad);
 for(const other of others)assert.equal(attachExplicitYehoshuaSeed(fig,'yehoshua',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,221);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitYehoshuaSeed(sage,'yehoshua',r),sage);
});
test('Correct individual Yehoshua narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readYehoshuaSourceSeed(raw),f=attachExplicitYehoshuaSeed(fig,'yehoshua',r),fallback=attachExplicitYehoshuaSeed(fig,'yehoshua',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:41,name:'Pinchas'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.parshaId===21&&x.beat.includes('spies')));assert(oldArc.some(x=>x.beat.includes('Chazak')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/not tactics/);assert.match(arc,/Divine speech are not Yehoshua’s words/);assert.match(arc,/The prophetic speech is Moshe’s/);assert.match(arc,/not proof of private jealousy/);
  assert.match(arc,/not an actual recorded prayer/);assert.match(arc,/plural speech not individually assigned/);assert.match(arc,/not Yehoshua’s actual reply or a guarantee for any present plan/);assert.match(arc,/not modern advice for violence/);
  assert(g.character.story_arc_trajectory.some(x=>x.parshaId===18&&x.beat.includes('Exodus 24:12–14')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===37&&x.beat.includes('Numbers 13:8,16')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===54&&x.beat.includes('not direct Yehoshua speech')));
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  const group=resolveCharacter(catalog,{archetypeId:'yehoshua',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitYehoshuaSeed(group,null,r),parsha,lang}));
 }
});
test('Forty-two natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readYehoshuaSourceSeed(raw),others=await getOther(),f=attachExplicitYehoshuaSeed(fig,'yehoshua',r);
 const topicCases=[
 [
  16,
  "Exodus 17:9-14",
  [
   "What does the Torah record about your role and Moshe’s hands during the confrontation with Amalek?",
   "¿Qué registra la Torá sobre tu papel y las manos de Moshé durante el episodio de Amalec?",
   "מה מתארת התורה על חלקך ועל ידי משה בפרשת עמלק?"
  ]
 ],
 [
  18,
  "Exodus 24:12-14",
  [
   "What happened when Moshe rose and went toward the mountain with his attendant?",
   "¿Qué pasó cuando Moshé se levantó y subió hacia el monte con su asistente?",
   "מה קרה כשמשה קם ועלה אל ההר עם משרתו?"
  ]
 ],
 [
  21,
  "Exodus 32:15-18",
  [
   "What did you say when you heard the sound coming from the camp as Moshe descended?",
   "¿Qué dijiste al oír el ruido que venía del campamento mientras bajaba Moshé?",
   "מה אמרת כששמעת את קול העם במחנה בירידת משה?"
  ]
 ],
 [
  21,
  "Exodus 33:11",
  [
   "Who was described as remaining inside the tent when Moshe returned to the camp?",
   "¿Quién permanecía dentro de la tienda cuando Moshé volvía al campamento?",
   "מי נשאר בתוך האוהל כשמשה שב אל המחנה?"
  ]
 ],
 [
  36,
  "Numbers 11:26-29",
  [
   "What did you ask Moshe to do about Eldad and Medad, and what was his answer?",
   "¿Qué le pediste a Moshé respecto a Eldad y Medad y qué respondió él?",
   "מה ביקשת ממשה בנוגע לאלדד ומידד ומה ענה לך?"
  ]
 ],
 [
  37,
  "Numbers 13:8",
  [
   "What original name and tribe does the list of the scouts record for you?",
   "¿Qué nombre original y tribu registra para ti la lista de exploradores?",
   "מה השם המקורי ולאיזה שבט השתייכת ברשימת התרים?"
  ]
 ],
 [
  37,
  "Numbers 13:16",
  [
   "What change of name does the Torah say Moshe made from Hoshea son of Nun?",
   "¿Qué cambio de nombre dice la Torá que hizo Moshé a Hoshea hijo de Nun?",
   "איזה שינוי בשם הושע בן נון מספרת התורה שעשה משה?"
  ]
 ],
 [
  37,
  "Numbers 14:6-9",
  [
   "What did you and Kalev say about the land after tearing your clothes?",
   "¿Qué dijeron tú y Caleb acerca de la tierra después de rasgar sus vestiduras?",
   "מה אמרתם אתה וכלב על הארץ אחרי שקרעתם את בגדיכם?"
  ]
 ],
 [
  37,
  "Numbers 14:36-38",
  [
   "Which two of the scouts does the narrator say survived?",
   "¿Cuáles dos de los exploradores dice el narrador que sobrevivieron?",
   "אילו שניים מן התרים מספר הכתוב שנשארו בחיים?"
  ]
 ],
 [
  41,
  "Numbers 27:15-23",
  [
   "What did Moshe ask for concerning a shepherd for the community, and how did Hashem instruct him to appoint you?",
   "¿Qué pidió Moshé respecto a un pastor para la comunidad y cómo le indicó Hashem que te nombrara?",
   "מה ביקש משה בנוגע לרועה לעדה ואיך ציווה השם למנות אותך?"
  ]
 ],
 [
  44,
  "Deuteronomy 3:21-22",
  [
   "What earlier sight did Moshe recall when encouraging you not to fear?",
   "¿Qué acontecimiento que habías visto recordó Moshé al alentarte a no temer?",
   "מה הזכיר משה שראו עיניך כשעודד אותך לא לפחד?"
  ]
 ],
 [
  52,
  "Deuteronomy 31:7-8",
  [
   "What words of encouragement did Moshe say to you publicly before all Israel?",
   "¿Qué palabras de ánimo te dijo Moshé públicamente ante todo Israel?",
   "אילו דברי עידוד אמר לך משה לעיני כל ישראל?"
  ]
 ],
 [
  52,
  "Deuteronomy 31:23",
  [
   "What commission says you will bring the Israelites to the land in the closing narrative?",
   "¿Qué encargo dice que llevarás a los hijos de Israel a la tierra al final del relato?",
   "איזה ציווי בסוף הסיפור אומר שתביא את בני ישראל אל הארץ?"
  ]
 ],
 [
  54,
  "Deuteronomy 34:9",
  [
   "What does the narrator tell us about your spirit of wisdom after Moshe placed his hands on you?",
   "¿Qué nos dice el narrador de tu espíritu de sabiduría después de que Moshé pusiera sus manos sobre ti?",
   "מה מספר הכתוב על רוח החכמה שלך אחרי שסמך משה את ידיו עליך?"
  ]
 ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({16:'Beshalach',18:'Mishpatim',21:'Ki Tisa',36:'Behaalotcha',37:'Shelach',41:'Pinchas',44:'Devarim',52:'Vayeilech',54:'Vezot Haberacha'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Yehoshua bin Nun');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [
  37,
  "Rashi on Numbers 13:16:1",
  [
   "How does Rashi connect your name with Moshe's prayer to protect you from the scouts' counsel?",
   "¿Cómo relaciona Rashi tu nombre con la oración de Moshé para protegerte del consejo de los exploradores?",
   "איך רש״י מקשר את שמך לתפילת משה להושיעך מעצת המרגלים?"
  ]
 ],
 [
  37,
  "Sforno on Numbers 13:16:1",
  [
   "How does Sforno explain why people had already called you by your later name and why Moshe honored you?",
   "¿Cómo explica Sforno que ya te llamaran por tu nombre posterior y que Moshé te honrara?",
   "איך מסביר ספורנו שכבר קראו לך בשם החדש ושמשה נתן לך אותו לכבוד?"
  ]
 ],
 [
  41,
  "Rashi on Numbers 27:18:3",
  [
   "According to Rashi, what does having spirit within you imply about responding to each individual's spirit?",
   "Según Rashi, ¿qué implica tener espíritu para relacionarte con el espíritu de cada persona?",
   "לפי רש״י מה פירוש איש אשר רוח בו בקשר לרוחו של כל אחד ואחד?"
  ]
 ],
 [
  41,
  "Sforno on Numbers 27:18:1",
  [
   "What does Sforno mean about being prepared to receive the light of the King and wisdom?",
   "¿Qué quiere decir Sforno al hablar de estar dispuesto a recibir la luz del Rey y sabiduría?",
   "מה פירוש דברי ספורנו על המוכנות לקבל אור פני מלך וחכמה?"
  ]
 ],
 [
  52,
  "Rashi on Deuteronomy 31:7:1",
  [
   "How does Rashi distinguish coming with the people and bringing them, and the role of the elders' counsel?",
   "¿Cómo distingue Rashi entre venir con el pueblo y traerlo, y qué papel tiene el consejo de los ancianos?",
   "איך רש״י מבחין בין תבוא עם העם לתביא אותו ומה מקום עצת הזקנים?"
  ]
 ]
]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep future appointment out at Beshalach; broad retrospection can offer later narrated wisdom',async()=>{
 const r=await readYehoshuaSourceSeed(raw),f=attachExplicitYehoshuaSeed(fig,'yehoshua',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<16)assert.equal(list.length,0);}
 for(const q of ['Looking back over your whole life, what did the narrator say about your spirit of wisdom after Moshe laid hands?','Mirando tu vida entera, ¿qué dice el narrador sobre tu espíritu de sabiduría después de Moshé?','במבט לאחור בחייך מה נאמר על רוח החכמה שלך אחרי סמיכת ידיו של משה?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:16},question:q});assert(picks.some(x=>x.ref==='Deuteronomy 34:9'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what did the narrator say of your later appointment and succession?','Sin adelantar la historia, en esta parashá, ¿qué dice el narrador de tu nombramiento y sucesión?','בלי ספוילרים בשלב הזה בפרשה, מה מסופר על המינוי וההנהגה שלך?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:16},question:q});assert(picks.every(x=>x.parshaIds[0]<=16));
 }
 for(const object of [{id:'moshe',name:'Moshe'},{id:'staff',name:'Staff'},{id:'tribes',name:'Tribes'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:41},question:'Yehoshua?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/yehoshua-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadYehoshuaSourceSeed(),loadYehoshuaSourceSeed()]);assert.equal(a.length,19);assert.equal(a,b);assert.equal(await loadYehoshuaSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchYehoshuaSourceSeed(),[])}
 const corrected=attachExplicitYehoshuaSeed(fig,'yehoshua',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
