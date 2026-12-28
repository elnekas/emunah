import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readPharaohSourceSeed,attachExplicitPharaohSeed,isExplicitPharaoh,loadPharaohSourceSeed,fetchPharaohSourceSeed} from '../src/lib/olam-reviewed-study/pharaoh-native-seed.mjs';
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
import {readBilamSourceSeed,attachExplicitBilamSeed} from '../src/lib/olam-reviewed-study/bilam-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/pharaoh-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json','esav-native-seed-v1/sources.json','miriam-native-seed-v1/sources.json','yehoshua-native-seed-v1/sources.json','aharon-native-seed-v1/sources.json','bilam-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed,readEsavSourceSeed,readMiriamSourceSeed,readYehoshuaSourceSeed,readAharonSourceSeed,readBilamSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed,attachExplicitEsavSeed,attachExplicitMiriamSeed,attachExplicitYehoshuaSeed,attachExplicitAharonSeed,attachExplicitBilamSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah','esav','miriam','yehoshua','aharon','bilam'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('pharaoh');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));




test('Pharaoh explicit Moshe-era source set 19: 12 Torah, 7 commentaries; separate earlier ruler and qualified free-will commentary',async()=>{
 const rows=await readPharaohSourceSeed(raw);assert.equal(rows.length,19);assert.equal(rows.filter(r=>r.kind==='torah').length,12);assert.equal(rows.filter(r=>r.kind==='commentary').length,7);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[13,14,15,16]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,4);assert.equal(rows.filter(r=>r.license==='CC0').length,7);
 assert.equal(new Set(rows.map(r=>r.ref)).size,19);assert(!rows.some(r=>r.ref==='Exodus 1:8-14'));
 for(const r of rows){assert.deepEqual(r.personaIds,['pharaoh']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.hebrew.length<=3600&&r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Exodus 2:23-25','Exodus 7:3-5','Exodus 8:4-11','Exodus 9:27-35','Exodus 10:1-3','Exodus 10:7-11','Exodus 12:29-32','Exodus 14:26-28']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[3,3,8,9,3,5,4,3]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [1,4,7])assert.match(m[i].attribution,/verse separators only/);for(const i of [0,2,3,5,6])assert.match(m[i].attribution,/display HTML removed and entities decoded/);
 assert(rows.filter(x=>x.kind==='commentary').every(x=>x.version==='Sefaria Vocalized Edition'&&x.license==='CC0'));
 const ramban=rows.find(r=>r.ref==='Ramban on Exodus 7:3:1'),sforno=rows.find(r=>r.ref==='Sforno on Exodus 7:3:1');assert.equal(ramban.hebrew.length,2501);assert.equal(ramban.hebrew.split('\n').length,3);assert.equal(sforno.hebrew.length,1713);assert.equal(sforno.hebrew.split('\n').length,1);assert.match(ramban.sourceSpeaker,/two reasons/);assert.match(sforno.sourceSpeaker,/would not prevent it/);
 for(const [ref,needle] of [['Exodus 2:23-25','boundary context, not the later Moshe-era Pharaoh’s own action or speech'],['Exodus 5:1-9','do not assign the earlier ruler’s statements'],['Exodus 7:3-5','recorded Divine speech'],['Exodus 8:4-11','Moshe’s prayer is not Pharaoh’s prayer'],['Exodus 9:27-35','Do not infer complete private sincerity'],['Exodus 10:1-3','not Pharaoh’s direct private admission'],['Exodus 12:29-32','not a verified interior conversion'],['Exodus 14:26-28','not explicitly narrate the individual Pharaoh’s bodily death or survival']])assert(rows.find(r=>r.ref===ref).sourceSpeaker.includes(needle),ref);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={pharaohMamCredit}'));for(const x of m)assert(renderer.includes(x.id));assert.throws(()=>read('../public/olam-katan/reviewed-study-v1/pharaoh.json'),{code:'ENOENT'});
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readPharaohSourceSeed(forged),/Wrong Pharaoh source corpus/);assert.equal(attachExplicitPharaohSeed(fig,'pharaoh',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Pharaoh gets corrected history and source; other roles, singleton archetype fallback, aliases and prior fifteen remain isolated',async()=>{
 const r=await readPharaohSourceSeed(raw),others=await getOther();
 for(const id of ['pharaoh','Pharaoh','PHARAOH']){assert(isExplicitPharaoh(fig,id));assert.deepEqual(attachExplicitPharaohSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'pharaoh-mitzrayim',inline:true},{characterId:'unknown',actorName:'Pharaoh',inline:true},{characterId:'inner-pharaoh',actorName:'Pharaoh',inline:true},{characterId:'Paroh',actorName:'Pharaoh',inline:true},{characterId:'mitzrayim',actorName:'Pharaoh',inline:true},{characterId:'pharaoh-mitzrayim',actorName:'Pharaoh',inline:true},{characterId:'פַּרְעֹה',actorName:'Pharaoh',inline:true},{characterId:'moshe',actorName:'Pharaoh'},{characterId:'staff',actorName:'Pharaoh',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Pharaoh',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitPharaohSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Mitzrayim'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitPharaohSeed(bad,'pharaoh',r),bad);
 for(const other of others)assert.equal(attachExplicitPharaohSeed(fig,'pharaoh',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,287);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitPharaohSeed(sage,'pharaoh',r),sage);
});



test('Correct selected Pharaoh chronology and inherited shadow quote only; all other warm inner teaching and failure fallback exact',async()=>{
 const r=await readPharaohSourceSeed(raw),f=attachExplicitPharaohSeed(fig,'pharaoh',r),fallback=attachExplicitPharaohSeed(fig,'pharaoh',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:14,name:'Vaera'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);assert.match(old.character.shadow_katnut,/The Nile is mine/);assert.match(g.character.shadow_katnut,/later prophetic Egypt passage/);
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  for(const needle of ['separately reports that the king of Egypt died','not automatically the same individual','none is a separately recorded private psychology','not the ruler’s private experience','Pharaoh hardens his heart after relief','not an independently established inward transformation','does not explicitly state the individual ruler’s bodily death or survival'])assert(arc.toLowerCase().includes(needle.toLowerCase()),needle);
  assert(g.character.story_arc_trajectory.some(x=>x.parshaId===13&&x.beat.includes('Exodus 2:23–25')));assert(g.character.story_arc_trajectory.some(x=>x.parshaId===16&&x.beat.includes('Exodus 14:5–9')));
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:old.character.story_arc_trajectory,shadow_katnut:old.character.shadow_katnut}},old);
  const group=resolveCharacter(catalog,{archetypeId:'pharaoh-mitzrayim',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitPharaohSeed(group,null,r),parsha,lang}));
 }
});
test('57 natural EN/ES/HE questions retrieve intended references, separate commentary, cited local panel markers and no wrong-role markers',async()=>{
 const r=await readPharaohSourceSeed(raw),others=await getOther(),f=attachExplicitPharaohSeed(fig,'pharaoh',r);
 const topicCases=[
  [
    13,
    "Exodus 2:23-25",
    [
      "What does the Torah say about the king who died before Moshe returned?",
      "¿Qué cuenta la Torá acerca del rey que murió antes del regreso de Moshé?",
      "מה מספרת התורה על מלך מצרים שמת לפני שמשה חזר?"
    ]
  ],
  [
    13,
    "Exodus 5:1-9",
    [
      "When Moshe first spoke to you, why did you refuse and stop providing straw for the bricks?",
      "Cuando Moshé te habló por primera vez, ¿por qué te negaste y dejaste de dar paja para los ladrillos?",
      "כשמשה בא אליך בפעם הראשונה, למה סירבת וביטלת את אספקת התבן ללבנים?"
    ]
  ],
  [
    14,
    "Exodus 7:3-5",
    [
      "When Hashem spoke of hardening your heart so the Egyptians would know Him, what exactly was announced?",
      "Cuando Hashem habló de endurecer tu corazón para que los egipcios lo conocieran, ¿qué anunció exactamente?",
      "כשנאמר שHashem יחזק את לבך כדי שמצרים ידעו אותו, מה בדיוק הוכרז?"
    ]
  ],
  [
    14,
    "Exodus 8:4-11",
    [
      "When the frogs came, why did you ask Moshe to pray, and what happened once there was relief?",
      "Cuando llegaron las ranas, ¿por qué pediste a Moshé que rezara y qué ocurrió cuando hubo alivio?",
      "במכת הצפרדעים, למה ביקשת ממשה שיתפלל, ומה קרה כשהיתה הרווחה?"
    ]
  ],
  [
    14,
    "Exodus 8:21-28",
    [
      "During the wild creatures plague you suggested sacrificing in Egypt or not going far. What happened to that negotiation?",
      "Durante la plaga de las fieras propusiste sacrificar en Egipto o no alejarse mucho. ¿Qué pasó con esa negociación?",
      "במכת הערוב הצעת לזבוח במצרים או לא להרחיק לכת. מה אירע במשא ומתן?"
    ]
  ],
  [
    14,
    "Exodus 9:27-35",
    [
      "During the hail you said you had sinned. What did the Torah say about your change after the storm?",
      "Durante el granizo dijiste que habías pecado. ¿Qué cuenta la Torá sobre tu cambio después de la tormenta?",
      "במכת הברד אמרת שחטאת. מה התורה אומרת על מה שקרה אחרי שהסערה נפסקה?"
    ]
  ],
  [
    15,
    "Exodus 10:1-3",
    [
      "Why was Moshe told to come back to you and how was the next generation supposed to hear the story?",
      "¿Por qué se dijo a Moshé que volviera ante ti y cómo debía oír la historia la siguiente generación?",
      "למה משה נשלח אליך שוב, ומה נאמר על סיפור האותות לבנים?"
    ]
  ],
  [
    15,
    "Exodus 10:7-11",
    [
      "What did your servants tell you about Egypt, and why did you bargain about letting only the men go?",
      "¿Qué dijeron tus siervos sobre Egipto y por qué negociaste para dejar salir solamente a los hombres?",
      "מה עבדיך אמרו על מצרים ולמה ניסית לשלח רק את הגברים?"
    ]
  ],
  [
    15,
    "Exodus 10:24-29",
    [
      "What did you say about keeping the livestock behind, and what did Moshe tell you at your last meeting?",
      "¿Qué dijiste sobre dejar atrás el ganado y qué te respondió Moshé en el último encuentro?",
      "מה אמרת על השארת הצאן והבקר ומה משה ענה לך על הפגישה האחרונה?"
    ]
  ],
  [
    15,
    "Exodus 12:29-32",
    [
      "What happened at midnight with the firstborn, and what did you say when you summoned Moshe and Aharon?",
      "¿Qué pasó a medianoche con los primogénitos y qué dijiste al llamar a Moshé y Aharón?",
      "מה קרה בחצות הלילה במכת בכורות ומה אמרת כשקראת למשה ולאהרן?"
    ]
  ],
  [
    16,
    "Exodus 14:5-9",
    [
      "After Israel had left, what does the Torah say about the ruler changing his mind and pursuing them?",
      "Después de salir Israel, ¿qué cuenta la Torá del cambio de parecer del rey y la persecución?",
      "אחרי שישראל יצאו, מה מספרת התורה על שינוי לב המלך והמרדף?"
    ]
  ],
  [
    16,
    "Exodus 14:26-28",
    [
      "What does the text actually say about the fate of the force in the sea, and does it separately name the king?",
      "¿Qué dice exactamente el texto sobre la suerte de la fuerza en el mar, y nombra por separado al rey?",
      "מה בדיוק כתוב על חיל פרעה בים, והאם המלך עצמו נזכר שם בנפרד?"
    ]
  ],
  [
    13,
    "Or HaChaim on Exodus 5:2:1",
    [
      "How does Or HaChaim interpret the refusal to listen even if Hashem were acknowledged?",
      "¿Cómo entiende Or HaJaim la negativa a escuchar aunque se reconociera a Hashem?",
      "איך אור החיים מפרש את הסירוב לשמוע גם אילו היתה הכרה בHashem?"
    ]
  ],
  [
    13,
    "Sforno on Exodus 5:2:1",
    [
      "How does Sforno explain the words I did not know Hashem, in terms of something coming into being from nothing?",
      "¿Cómo explica Sforno las palabras no conocía a Hashem, en cuanto a la existencia que procede de la nada?",
      "איך ספורנו מפרש לא ידעתי את ה׳ על מי שמהווה אחרי אפיסות מוחלטת?"
    ]
  ],
  [
    13,
    "Sforno on Exodus 5:2:2",
    [
      "What does Sforno say about refusing to release Israel even if the existence of Hashem were proven?",
      "¿Qué dice Sforno sobre negarse a liberar a Israel incluso si se comprobara la existencia de Hashem?",
      "מה ספורנו אומר על הסירוב לשלוח את ישראל גם אם תתאמת מציאות Hashem?"
    ]
  ],
  [
    14,
    "Sforno on Exodus 8:11:1",
    [
      "What remained after the relief according to Sforno: the stench and frogs in the river?",
      "¿Qué quedó después del alivio según Sforno: el hedor y las ranas en el río?",
      "מה נשאר לאחר ההרווחה לפי ספורנו: הבאשה והצפרדעים ביאור?"
    ]
  ],
  [
    14,
    "Sforno on Exodus 8:11:2",
    [
      "What does Sforno mean by hardening your heart to withstand the lingering discomfort?",
      "¿Qué quiere decir Sforno con endurecer tu corazón para soportar la molestia que quedaba?",
      "מה כוונת ספורנו בהכבדת הלב כדי לסבול את רעת הבאשה שנותרה?"
    ]
  ],
  [
    14,
    "Sforno on Exodus 7:3:1",
    [
      "Does Sforno distinguish actual freely chosen repentance from compliance driven by fear of the plagues?",
      "¿Distingue Sforno el arrepentimiento libre y sincero de obedecer por temor a las plagas?",
      "האם ספורנו מבדיל בין תשובה אמיתית מרצון לבין כניעה מפחד המכות?"
    ]
  ],
  [
    14,
    "Ramban on Exodus 7:3:1",
    [
      "What two explanations does Ramban give for the hardening of your heart and the question of responsibility?",
      "¿Qué dos razones presenta Rambán para el endurecimiento de tu corazón y la cuestión de la responsabilidad?",
      "איזה שני טעמים הרמב״ן נותן להכבדת לבך ולשאלת האחריות?"
    ]
  ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({13:'Shemot',14:'Vaera',15:'Bo',16:'Beshalach'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Pharaoh');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
});



test('Scoped current vs retrospective, earlier ruler boundary and later sea narrative remain distinct',async()=>{
 const r=await readPharaohSourceSeed(raw),f=attachExplicitPharaohSeed(fig,'pharaoh',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<13)assert.equal(list.length,0);}
 const topics=[["en", "Looking back across your entire life story, what happened to the force in the sea at the end?", "Without spoilers, at this point what did you say to Moshe about straw for bricks?"], ["es", "Mirando hacia atrás a tu vida entera, ¿qué ocurrió con la fuerza en el mar al final?", "Sin adelantar la historia, ¿qué dijiste a Moshé acerca de la paja para los ladrillos en este momento?"], ["he", "במבט לאחור על כל סיפור חייך, מה קרה לחיל בים בסוף?", "בלי ספוילרים בשלב הזה, מה אמרת למשה על תבן ללבנים?"]];
 for(const [lang,retrospective,current] of topics){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:13},question:retrospective});assert(picks.some(x=>x.ref==='Exodus 14:26-28'),lang+': '+retrospective);
  const now=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:13},question:current});assert(now.every(x=>x.parshaIds[0]<=13));assert(now.some(x=>x.ref==='Exodus 5:1-9'),current);
 }
 for(const object of [{id:'mitzrayim',name:'Mitzrayim'},{id:'moshe',name:'Moshe'},{id:'yosef',name:'Yosef'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:13},question:'Pharaoh?'}),[]);
});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/pharaoh-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadPharaohSourceSeed(),loadPharaohSourceSeed()]);assert.equal(a.length,19);assert.equal(a,b);assert.equal(await loadPharaohSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchPharaohSourceSeed(),[])}
 const corrected=attachExplicitPharaohSeed(fig,'pharaoh',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
