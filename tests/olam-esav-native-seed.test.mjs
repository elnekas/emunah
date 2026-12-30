import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readEsavSourceSeed,attachExplicitEsavSeed,isExplicitEsav,loadEsavSourceSeed,fetchEsavSourceSeed} from '../src/lib/olam-reviewed-study/esav-native-seed.mjs';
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
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/esav-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json','leah-native-seed-v1/sources.json','noach-native-seed-v1/sources.json','yehudah-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed,readLeahSourceSeed,readNoachSourceSeed,readYehudahSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed,attachExplicitLeahSeed,attachExplicitNoachSeed,attachExplicitYehudahSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel','leah','noach','yehudah'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('esav');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Esav exact 17 sources: 12 Torah, 5 attributed readings, 9 credited MAM; not an optional shelf',async()=>{
 const rows=await readEsavSourceSeed(raw);assert.equal(rows.length,17);assert.equal(rows.filter(r=>r.kind==='torah').length,12);assert.equal(rows.filter(r=>r.kind==='commentary').length,5);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[6,8]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,6);assert.equal(rows.filter(r=>r.license==='CC0').length,2);
 for(const r of rows){assert.deepEqual(r.personaIds,['esav']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 25:19-23','Genesis 26:34-35','Genesis 27:1-5','Genesis 27:41-45','Genesis 28:6-9','Genesis 32:4-9','Genesis 33:12-16','Genesis 35:27-29','Genesis 36:1-8']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[5,2,5,5,4,6,5,3,8]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,1,2,4,7,8])assert.match(m[i].attribution,/display HTML removed and entities decoded/);for(const i of [3,5,6])assert.match(m[i].attribution,/verse separators only/);
 assert(m[0].hebrew.includes('(גיים) [גוֹיִם֙]'));assert(m[2].hebrew.includes('(צידה) [צָֽיִד]')&&m[2].hebrew.includes('׀')&&m[2].hebrew.includes('\u2009'));assert(m[8].hebrew.includes('[יְע֥וּשׁ] (יעיש)'));assert(m[1].hebrew.includes('{ס}')&&m[4].hebrew.includes('{ס}')&&m[7].hebrew.includes('{פ}'));
 assert(rows.find(r=>r.ref==='Genesis 27:30-40').hebrew.includes('בעבור תברכני'));
 assert.match(m[0].sourceSpeaker,/Divine words to Rivkah/);assert.match(m[1].sourceSpeaker,/without silently harmonizing/);assert.match(m[2].sourceSpeaker,/Yitzchak directly tells/);assert.match(m[3].sourceSpeaker,/Rivkah’s words/);assert.match(m[5].sourceSpeaker,/assigns fear and distress to Yaakov/);assert.match(m[6].sourceSpeaker,/not a confirmed later visit/);assert.match(m[7].sourceSpeaker,/Esav and Yaakov his sons bury him/);assert.match(m[8].sourceSpeaker,/do not map them to current ethnic/);
 assert.match(rows.find(r=>r.ref==='Genesis 25:24-34').sourceSpeaker,/oath and sale/);assert.match(rows.find(r=>r.ref==='Genesis 27:30-40').sourceSpeaker,/his stated perspective/);assert.match(rows.find(r=>r.ref==='Rashi on Genesis 33:4:2').sourceSpeaker,/both attributed readings/);assert.match(rows.find(r=>r.ref==='Sforno on Genesis 33:4:1').sourceSpeaker,/not Esav speaking about his descendants/);
 const {existsSync}=await import('node:fs');assert(!existsSync(new URL('../public/olam-katan/reviewed-study-v1/esav.json',import.meta.url)));
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={esavMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readEsavSourceSeed(forged),/Wrong Esav source corpus/);assert.equal(attachExplicitEsavSeed(fig,'esav',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Esav gets corrected history and source; Yaakov, Edom, composites, aliases and prior ten remain isolated',async()=>{
 const r=await readEsavSourceSeed(raw),others=await getOther();
 for(const id of ['esav','Esav','ESAV']){assert(isExplicitEsav(fig,id));assert.deepEqual(attachExplicitEsavSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'yaakov-esav',inline:true},{characterId:'unknown',actorName:'Esav',inline:true},{characterId:'inner-esav',actorName:'Esav',inline:true},{characterId:'Esau',actorName:'Esav',inline:true},{characterId:'עֵשָׂו',actorName:'Esav',inline:true},{characterId:'yaakov',actorName:'Esav'},{characterId:'edom',actorName:'Esav',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Esav',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitEsavSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Yaakov'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitEsavSeed(bad,'esav',r),bad);
 for(const other of others)assert.equal(attachExplicitEsavSeed(fig,'esav',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,187);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitEsavSeed(sage,'esav',r),sage);
});
test('Correct individual Esav narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readEsavSourceSeed(raw),f=attachExplicitEsavSeed(fig,'esav',r),fallback=attachExplicitEsavSeed(fig,'esav',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:8,name:'Vayishlach'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('Dreams of the Ladder')));assert(oldArc.some(x=>x.beat.includes('earns the name Yisrael')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/not Esav’s infant memory/);assert.match(arc,/oath and sale/);assert.match(arc,/his reported perspective/);assert.match(arc,/Rivkah hears and directs Yaakov to flee/);
  assert.match(arc,/Yaakov, not Esav, is described as frightened/);assert.match(arc,/differing readings of the marked kiss/);assert.match(arc,/not a modern blanket claim of hatred/);assert.match(arc,/Neither scene requires present-day reconciliation with an unsafe person/);
  assert.match(arc,/Esav and Yaakov burying their father/);assert.match(arc,/Yaakov’s ladder, Lavan experience, wrestling and Yisrael name are Yaakov’s biography/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  const group=resolveCharacter(catalog,{archetypeId:'yaakov-esav',inline:true});assert.deepEqual(buildGroundingPayload({mode:'character',figure:group,parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitEsavSeed(group,null,r),parsha,lang}));
 }
});
test('Thirty-six natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readEsavSourceSeed(raw),others=await getOther(),f=attachExplicitEsavSeed(fig,'esav',r);
 const topicCases=[
 [
  6,
  "Genesis 25:19-23",
  [
   "To whom did Hashem speak about the two nations before you and your brother were born?",
   "¿A quién habló Hashem de las dos naciones antes de que nacieran tú y tu hermano?",
   "למי אמר השם שיהיו שני גויים לפני שנולדתם אתה ואחיך?"
  ]
 ],
 [
  6,
  "Genesis 25:24-34",
  [
   "What did you say when you returned hungry from the field and saw the lentil stew?",
   "¿Qué dijiste al volver hambriento del campo y ver el guiso de lentejas?",
   "מה אמרת כשחזרת רעב מהשדה וראית את נזיד העדשים?"
  ]
 ],
 [
  6,
  "Genesis 26:34-35",
  [
   "Who were the women you married when you were forty, and how did your parents react?",
   "¿Con qué mujeres te casaste a los cuarenta años y cómo reaccionaron tus padres?",
   "עם מי התחתנת בגיל ארבעים ואיך הגיבו הוריך?"
  ]
 ],
 [
  6,
  "Genesis 27:1-5",
  [
   "What did your father ask you to bring him before he intended to bless you?",
   "¿Qué te pidió tu padre que le trajeras antes de darte su bendición?",
   "מה ביקש אביך שתביא לו לפני שיברך אותך?"
  ]
 ],
 [
  6,
  "Genesis 27:30-40",
  [
   "What did you ask your father after learning another person had received your blessing?",
   "¿Qué le pediste a tu padre al descubrir que otro había recibido tu bendición?",
   "מה ביקשת מאביך כשגילית שמישהו אחר קיבל את ברכתך?"
  ]
 ],
 [
  6,
  "Genesis 27:41-45",
  [
   "What does the Torah report about your anger and your mother's instruction for Yaakov to flee?",
   "¿Qué cuenta la Torá sobre tu enojo y la instrucción de tu madre para que Yaakov huyera?",
   "מה מספרת התורה על כעסך ועל ההוראה של אמך ליעקב לברוח?"
  ]
 ],
 [
  6,
  "Genesis 28:6-9",
  [
   "What did you notice about your father's displeasure regarding Canaanite women before marrying Ishmael's daughter?",
   "¿Qué observaste sobre el disgusto de tu padre con las mujeres cananeas antes de casarte con la hija de Ismael?",
   "מה שמת לב לגבי אי הנחת של אביך מבנות כנען לפני שנשאת את בת ישמעאל?"
  ]
 ],
 [
  8,
  "Genesis 32:4-9",
  [
   "What did Yaakov’s messengers report about the four hundred men, and whose fear was recorded?",
   "¿Qué informaron los mensajeros de Yaakov sobre los cuatrocientos hombres y de quién era el temor descrito?",
   "מה סיפרו שליחי יעקב על ארבע מאות האיש ושל מי היה הפחד המתואר?"
  ]
 ],
 [
  8,
  "Genesis 33:1-11",
  [
   "What happened when you ran toward your brother and embraced him?",
   "¿Qué pasó cuando corriste hacia tu hermano y lo abrazaste?",
   "מה קרה כשרצת אל אחיך וחיבקת אותו?"
  ]
 ],
 [
  8,
  "Genesis 33:12-16",
  [
   "What did you offer regarding travel together before returning to Seir?",
   "¿Qué ofreciste sobre viajar juntos antes de volver a Seír?",
   "מה הצעת לגבי הליכה משותפת לפני שחזרת לשעיר?"
  ]
 ],
 [
  8,
  "Genesis 35:27-29",
  [
   "Who buried your father Yitzchak together with you?",
   "¿Quién enterró contigo a tu padre Yitzjak?",
   "מי קבר איתך את אביך יצחק?"
  ]
 ],
 [
  8,
  "Genesis 36:1-8",
  [
   "Why does the Torah describe your household moving away from Yaakov into the land of Seir?",
   "¿Por qué describe la Torá que tu familia se trasladó lejos de Yaakov a la tierra de Seír?",
   "למה התורה מתארת שמשפחתך עברה מיעקב לארץ שעיר?"
  ]
 ]
];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:(stage===6?'Toldot':'Vayishlach')};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Esav');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [
  6,
  "Rashi on Genesis 25:32:1",
  [
   "According to Rashi, what danger did you associate with the service of the firstborn?",
   "Según Rashi, ¿qué peligro relacionaste con el servicio de los primogénitos?",
   "לפי רש״י איזה סכנה קישרת לעבודת הבכורות?"
  ]
 ],
 [
  6,
  "Sforno on Genesis 25:32:1",
  [
   "How does Sforno relate your words about dying to toil and exhaustion?",
   "¿Cómo relaciona Sforno tus palabras sobre la muerte con la fatiga y el esfuerzo?",
   "איך מקשר ספורנו את דבריך על המוות לתלאות ולעייפות?"
  ]
 ],
 [
  8,
  "Rashi on Genesis 33:4:1",
  [
   "How does Rashi explain why you embraced Yaakov after seeing him bow?",
   "¿Cómo explica Rashi que abrazaras a Yaakov al verlo inclinarse?",
   "איך רש״י מסביר שחיבקת את יעקב אחרי שראית את ההשתחוואות שלו?"
  ]
 ],
 [
  8,
  "Rashi on Genesis 33:4:2",
  [
   "Why does Rashi report different readings of the dots above the kiss?",
   "¿Por qué relata Rashi distintas interpretaciones de los puntos sobre el beso?",
   "למה רש״י מביא פירושים שונים לנקודות שעל וישקהו?"
  ]
 ],
 [
  8,
  "Sforno on Genesis 33:4:1",
  [
   "According to Sforno, how did Yaakov’s yielding influence your change of heart?",
   "Según Sforno, ¿de qué modo influyó la actitud humilde de Yaakov en tu cambio de corazón?",
   "לפי ספורנו איך השפיעו הכנעותיו של יעקב על השינוי בלבך?"
  ]
 ]
]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep later reunion out at Toldot; explicit lifetime retrospection can include embrace',async()=>{
 const r=await readEsavSourceSeed(raw),f=attachExplicitEsavSeed(fig,'esav',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<6)assert.equal(list.length,0);}
 for(const q of ['Looking back over your whole life, what happened when you embraced Yaakov?','Mirando tu vida entera, ¿qué ocurrió cuando abrazaste a Yaakov?','במבט לאחור בחייך מה קרה כשחיבקת את יעקב?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:6},question:q});assert(picks.some(x=>x.ref==='Genesis 33:1-11'),q);
 }
 for(const q of ['Without spoilers, in this parsha, what did you say about the reunion and embrace?','Sin adelantar la historia, en esta parashá, ¿qué dijiste del encuentro y abrazo?','בלי ספוילרים בשלב הזה בפרשה, מה אמרת על החיבוק והמפגש?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:6},question:q});assert(picks.every(x=>x.parshaIds[0]===6));
 }
 for(const object of [{id:'yaakov',name:'Yaakov'},{id:'edom',name:'Edom'},{id:'yaakov-esav',name:'Yaakov / Esav'}])assert.deepEqual(selectLedgerSources(r,{figure:object,mode:'character',parsha:{id:8},question:'Esav?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/esav-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadEsavSourceSeed(),loadEsavSourceSeed()]);assert.equal(a.length,17);assert.equal(a,b);assert.equal(await loadEsavSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchEsavSourceSeed(),[])}
 const corrected=attachExplicitEsavSeed(fig,'esav',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
