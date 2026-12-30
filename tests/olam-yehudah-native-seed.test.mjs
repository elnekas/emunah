import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readYehudahSourceSeed,attachExplicitYehudahSeed,isExplicitYehudah,loadYehudahSourceSeed,fetchYehudahSourceSeed} from '../src/lib/olam-reviewed-study/yehudah-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {readRachelSourceSeed,attachExplicitRachelSeed} from '../src/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {readLeahSourceSeed,attachExplicitLeahSeed} from '../src/lib/olam-reviewed-study/leah-native-seed.mjs';
import {readNoachSourceSeed,attachExplicitNoachSeed} from '../src/lib/olam-reviewed-study/noach-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/yehudah-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('yehudah');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Yehudah exact 23 sources: 14 Torah, 9 attributed readings, 10 credited MAM; zero optional overlap',async()=>{
 const rows=await readYehudahSourceSeed(raw);assert.equal(rows.length,23);assert.equal(rows.filter(r=>r.kind==='torah').length,14);assert.equal(rows.filter(r=>r.kind==='commentary').length,9);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[7,9,10,11,12]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,9);assert.equal(rows.filter(r=>r.license==='CC0').length,4);
 for(const r of rows){assert.deepEqual(r.personaIds,['yehudah']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 29:35','Genesis 37:18-25','Genesis 38:1-11','Genesis 38:12-23','Genesis 38:27-30','Genesis 44:14-17','Genesis 44:18-29','Genesis 45:1-5','Genesis 46:28','Genesis 49:8-12']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[1,8,11,12,4,4,12,5,1,5]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [1,4,5,7,9])assert.match(m[i].attribution,/display HTML removed and entities decoded/);for(const i of [0,2,3,6,8])assert.match(m[i].attribution,/verse separators only/);
 assert(m[1].hebrew.includes('׀')&&m[1].hebrew.includes('\u2009'));assert(m[4].hebrew.includes('{ס}')&&m[5].hebrew.includes('{ס}')&&m[9].hebrew.includes('{פ}')&&m[9].hebrew.includes('שִׁילֹ֔ה')&&m[9].hebrew.includes('עִירֹ֔ה')&&m[9].hebrew.includes('סוּתֹֽה'));
 assert.deepEqual(rows.filter(x=>x.parshaIds[0]===7).map(x=>x.ref),['Genesis 29:35']);assert.equal(rows.find(x=>x.ref==='Genesis 44:14-17').parshaIds[0],10);
 assert.match(m[0].sourceSpeaker,/Leah, not Yehudah/);assert.match(m[1].sourceSpeaker,/Reuven’s specific rescue intention/);assert.match(m[3].sourceSpeaker,/not knowing she is his daughter-in-law/);assert.match(m[6].sourceSpeaker,/nested statements/);assert.match(m[7].sourceSpeaker,/Yosef, not Yehudah/);assert.match(m[9].sourceSpeaker,/Yaakov’s direct address/);
 assert.match(rows.find(r=>r.ref==='Genesis 37:26-28').sourceSpeaker,/differing traditional readings/);assert.match(rows.find(r=>r.ref==='Genesis 38:24-26').sourceSpeaker,/ancient punitive order/);assert.match(rows.find(r=>r.ref==='Genesis 44:30-34').sourceSpeaker,/not proof of every unspoken thought/);
 assert.match(rows.find(r=>r.ref==='Rashi on Genesis 38:26:2').sourceSpeaker,/separate from|distinct from|later account/);assert.match(rows.find(r=>r.ref==='Or HaChaim on Genesis 43:9:1').sourceSpeaker,/later attributed interpretation/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/yehudah.json')).entries;assert.equal(optional.length,16);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={yehudahMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readYehudahSourceSeed(forged),/Wrong Yehudah source corpus/);assert.equal(attachExplicitYehudahSeed(fig,'yehudah',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Yehudah gets corrected history and source; Yosef, tribe, composites, aliases and prior nine remain isolated',async()=>{
 const r=await readYehudahSourceSeed(raw),others=await getOther();
 for(const id of ['yehudah','Yehudah','YEHUDAH']){assert(isExplicitYehudah(fig,id));assert.deepEqual(attachExplicitYehudahSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'yosef-yehudah',inline:true},{characterId:'unknown',actorName:'Yehudah',inline:true},{characterId:'inner-yehudah',actorName:'Yehudah',inline:true},{characterId:'Judah',actorName:'Yehudah',inline:true},{characterId:'יהודה',actorName:'Yehudah',inline:true},{characterId:'yosef',actorName:'Yehudah'},{characterId:'tribes',actorName:'Yehudah',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Yehudah',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitYehudahSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Yosef'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitYehudahSeed(bad,'yehudah',r),bad);
 for(const other of others)assert.equal(attachExplicitYehudahSeed(fig,'yehudah',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,170);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitYehudahSeed(sage,'yehudah',r),sage);
});
test('Correct individual Yehudah narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readYehudahSourceSeed(raw),f=attachExplicitYehudahSeed(fig,'yehudah',r),fallback=attachExplicitYehudahSeed(fig,'yehudah',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:11,name:'Vayigash'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('Yosef’s bright dreamer self')));assert(oldArc.some(x=>x.beat.includes('Bil’adai')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/not Yehudah’s remembered words/);assert.match(arc,/Reuven’s rescue intention/);assert.match(arc,/enables injustice/);assert.match(arc,/exact|precise subjects/);
  assert.match(arc,/not Yehudah’s/);assert.match(arc,/Tamar sends his tokens/);assert.match(arc,/not independently recorded Torah speech/);assert.match(arc,/no|not a modern guarantee/);
  assert.match(arc,/43:8–10/);assert.match(arc,/44:14–17/);assert.match(arc,/44:30–34/);assert.match(arc,/not Yehudah’s or a justification of the prior harm/);assert.match(arc,/Yaakov directly addresses Yehudah/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  const group=resolveCharacter(catalog,{archetypeId:'yosef-yehudah',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitYehudahSeed(group,null,r),parsha,lang}));
 }
});
test('Forty-two natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readYehudahSourceSeed(raw),others=await getOther(),f=attachExplicitYehudahSeed(fig,'yehudah',r);
 const topicCases=[
 [
  7,
  "Genesis 29:35",
  [
   "What did your mother say when she gave you your name?",
   "¿Qué dijo tu madre al ponerte tu nombre?",
   "מה אמרה אמך כשקראה לך בשמך?"
  ]
 ],
 [
  9,
  "Genesis 37:18-25",
  [
   "Which brother tried to save Yosef by suggesting he be put in the pit?",
   "¿Cuál hermano intentó salvar a Yosef proponiendo que lo metieran en el pozo?",
   "איזה אח ניסה להציל את יוסף כשהציע להשליך אותו לבור?"
  ]
 ],
 [
  9,
  "Genesis 37:26-28",
  [
   "What did you suggest to your brothers instead of killing Yosef?",
   "¿Qué les propusiste a tus hermanos en vez de matar a Yosef?",
   "מה הצעת לאחיך במקום להרוג את יוסף?"
  ]
 ],
 [
  9,
  "Genesis 38:1-11",
  [
   "Why did you tell Tamar to stay a widow until Shelah grew up?",
   "¿Por qué le dijiste a Tamar que permaneciera viuda hasta que creciera Shelá?",
   "למה אמרת לתמר לשבת אלמנה עד שיגדל שלה?"
  ]
 ],
 [
  9,
  "Genesis 38:12-23",
  [
   "Which personal items did you leave as a pledge on the way to Timnah?",
   "¿Qué objetos tuyos dejaste como prenda camino a Timná?",
   "אילו חפצים השארת כערבון בדרך לתמנה?"
  ]
 ],
 [
  9,
  "Genesis 38:24-26",
  [
   "What did you say when you recognized the seal, cords and staff that Tamar sent?",
   "¿Qué dijiste al reconocer el sello, los cordones y el bastón que Tamar te mandó?",
   "מה אמרת כשהכרת את החותמת הפתילים והמטה שתמר שלחה?"
  ]
 ],
 [
  9,
  "Genesis 38:27-30",
  [
   "What happened when Peretz and Zerach were born?",
   "¿Qué ocurrió al nacer Péretz y Zéraj?",
   "מה קרה בלידתם של פרץ וזרח?"
  ]
 ],
 [
  10,
  "Genesis 43:8-10",
  [
   "What promise did you make to your father before taking Binyamin to Egypt?",
   "¿Qué promesa le hiciste a tu padre antes de llevar a Binyamín a Egipto?",
   "מה הבטחת לאביך לפני שלקחת את בנימין למצרים?"
  ]
 ],
 [
  10,
  "Genesis 44:14-17",
  [
   "When the cup was found, what did you offer and whom did the ruler say would remain?",
   "Al hallarse la copa, ¿qué ofreciste y quién dijo el gobernante que tendría que quedarse?",
   "כשנמצא הגביע מה הצעת ומי אמר השליט שיישאר?"
  ]
 ],
 [
  11,
  "Genesis 44:18-29",
  [
   "What did you tell the ruler about your aged father and his youngest son?",
   "¿Qué le explicaste al gobernante sobre tu padre anciano y su hijo menor?",
   "מה סיפרת לשליט על אביך הזקן ובנו הקטן?"
  ]
 ],
 [
  11,
  "Genesis 44:30-34",
  [
   "Why did you offer to remain instead of taking your youngest brother away?",
   "¿Por qué te ofreciste a quedarte en vez de llevarte a tu hermano menor?",
   "למה הצעת להישאר במקום אחיך הקטן?"
  ]
 ],
 [
  11,
  "Genesis 45:1-5",
  [
   "Who revealed his identity, and what did he say when he told you not to be distressed?",
   "¿Quién reveló su identidad y qué dijo al pedirles que no se entristecieran?",
   "מי גילה את זהותו ומה הוא אמר כשביקש מכם לא להצטער?"
  ]
 ],
 [
  11,
  "Genesis 46:28",
  [
   "What did your father send you ahead to do at Goshen?",
   "¿Para qué te mandó tu padre por delante a Goshén?",
   "לשם מה שלח אותך אביך לפניו לגושן?"
  ]
 ],
 [
  12,
  "Genesis 49:8-12",
  [
   "How did your father use the images of a lion and a scepter in his final blessing for you?",
   "¿Cómo usó tu padre las imágenes del león y del cetro en su bendición final para ti?",
   "איך השתמש אביך בדימוי האריה והשבט בברכתו האחרונה אליך?"
  ]
 ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:({7:'Vayetzei',9:'Vayeshev',10:'Miketz',11:'Vayigash',12:'Vayechi'}[stage])};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Yehudah');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [
  9,
  "Rashi on Genesis 38:26:1",
  [
   "How does Rashi explain Tamar being right in your statement?",
   "¿Cómo explica Rashi que Tamar tenía razón en tu declaración?",
   "איך רש״י מפרש את המילה צדקה במה שאמרת לתמר?"
  ]
 ],
 [
  9,
  "Rashi on Genesis 38:26:2",
  [
   "What later tradition connects your words 'from me' with the future kings?",
   "¿Qué tradición posterior vincula tus palabras 'de mí' con los futuros reyes?",
   "איזו מסורת מקשרת את המילה ממני לבת קול ולמלכים?"
  ]
 ],
 [
  9,
  "Rashi on Genesis 38:26:3",
  [
   "Why does Rashi say what Tamar did was justified in light of Shelah?",
   "¿Por qué Rashi entiende que lo que hizo Tamar estaba justificado por lo de Shelá?",
   "למה רש״י אומר שתמר נהגה בדין בגלל שלא נתת אותה לשלה?"
  ]
 ],
 [
  9,
  "Sforno on Genesis 38:26:1",
  [
   "How does Sforno contrast your motive for recovering the pledge with Tamar’s purpose?",
   "¿Cómo contrasta Sforno tu motivo para recuperar la prenda con el propósito de Tamar?",
   "איך ספורנו משווה בין כוונתך להשיג את העירבון לבין התכלית של תמר?"
  ]
 ],
 [
  10,
  "Rashi on Genesis 43:9:1",
  [
   "According to Rashi, what did presenting Binyamin before your father require?",
   "Según Rashi, ¿qué exigía presentar a Binyamín delante de tu padre?",
   "לפי רש״י מה דרשה ההתחייבות להציג את בנימין לפני אביך?"
  ]
 ],
 [
  10,
  "Or HaChaim on Genesis 43:9:1",
  [
   "How does Or HaChaim interpret your words ‘all the days’ in your promise?",
   "¿Cómo interpreta Or HaJaim las palabras ‘todos los días’ en tu promesa?",
   "איך אור החיים מפרש את המילים כל הימים בהתחייבותך?"
  ]
 ],
 [
  11,
  "Rashi on Genesis 44:18:2",
  [
   "How does Rashi infer that you spoke harshly when you approached the ruler?",
   "¿Cómo deduce Rashi que hablaste con dureza cuando te acercaste al gobernante?",
   "איך מסיק רש״י שדיברת קשות כשניגשת לשליט?"
  ]
 ],
 [
  11,
  "Sforno on Genesis 44:18:1",
  [
   "How does Sforno connect the ruler's own refusal to cause a wrongful mishap to your appeal?",
   "¿Cómo relaciona Sforno la negativa del gobernante a causar una injusticia con tu petición?",
   "איך מקשר ספורנו את חוסר הרצון של השליט לגרום תקלה לפנייתך?"
  ]
 ],
 [
  11,
  "Ramban on Genesis 44:18:3",
  [
   "According to Ramban, why did you compare the ruler to Pharaoh when speaking with such awe?",
   "Según Rambán, ¿por qué comparaste al gobernante con el faraón al hablar con tanto temor?",
   "לפי הרמב״ן למה השווית את השליט לפרעה כשדיברת ביראה כל כך גדולה?"
  ]
 ]
]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep later events out at naming; explicit lifetime retrospection can include Binyamin pledge',async()=>{
 const r=await readYehudahSourceSeed(raw),f=attachExplicitYehudahSeed(fig,'yehudah',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<7)assert.equal(list.length,0);if(stage===7||stage===8)assert(list.length<=1);}
 for(const q of ['Looking back over your whole life, why did you offer yourself in Binyamin’s place?','Mirando tu vida entera, ¿por qué ofreciste quedarte en lugar de Benjamín?','במבט לאחור בחייך למה הצעת להישאר במקום בנימין?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:7},question:q});assert(picks.some(x=>x.ref==='Genesis 44:30-34'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what did you say about Binyamin?','Sin adelantar la historia, en esta parashá, ¿qué dijiste de Benjamín?','בלי ספוילרים בשלב הזה בפרשה, מה אמרת על בנימין?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:7},question:q});assert(picks.every(x=>x.parshaIds[0]===7));
 }
 for(const object of [{id:'yosef',name:'Yosef'},{id:'tribes',name:'Tribes'},{id:'yosef-yehudah',name:'Yosef / Yehudah'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:11},question:'Yosef?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/yehudah-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadYehudahSourceSeed(),loadYehudahSourceSeed()]);assert.equal(a.length,23);assert.equal(a,b);assert.equal(await loadYehudahSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchYehudahSourceSeed(),[])}
 const corrected=attachExplicitYehudahSeed(fig,'yehudah',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
