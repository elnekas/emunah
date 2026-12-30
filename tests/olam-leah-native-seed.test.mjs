import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readLeahSourceSeed,attachExplicitLeahSeed,isExplicitLeah,loadLeahSourceSeed,fetchLeahSourceSeed} from '../src/lib/olam-reviewed-study/leah-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {readRachelSourceSeed,attachExplicitRachelSeed} from '../src/lib/olam-reviewed-study/rachel-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/leah-native-seed-v1/sources.json');
const oldRaws=['adam-native-seed-v1/torah.json','chavah-native-seed-v1/torah.json','yaakov-native-seed-v1/sources.json','sarah-native-seed-v1/sources.json','rivkah-native-seed-v1/sources.json','yitzchak-native-seed-v1/sources.json','rachel-native-seed-v1/sources.json'].map(p=>read('../public/olam-katan/'+p));
const oldReaders=[readAdamTorahSeed,readChavahTorahSeed,readYaakovSourceSeed,readSarahSourceSeed,readRivkahSourceSeed,readYitzchakSourceSeed,readRachelSourceSeed],oldAttachers=[attachExplicitAdamSeed,attachExplicitChavahSeed,attachExplicitYaakovSeed,attachExplicitSarahSeed,attachExplicitRivkahSeed,attachExplicitYitzchakSeed,attachExplicitRachelSeed],oldIds=['adam','chavah','yaakov','sarah','rivkah','yitzchak','rachel'];
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('leah');
const getOther=()=>Promise.all(oldReaders.map((f,i)=>f(oldRaws[i])));

test('Leah exact 16 sources: 9 Torah, 7 attributed readings, 4 credited MAM; zero optional overlap',async()=>{
 const rows=await readLeahSourceSeed(raw);assert.equal(rows.length,16);assert.equal(rows.filter(r=>r.kind==='torah').length,9);assert.equal(rows.filter(r=>r.kind==='commentary').length,7);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[7,12]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,9);assert.equal(rows.filter(r=>r.license==='CC0').length,3);
 for(const r of rows){assert.deepEqual(r.personaIds,['leah']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew));assert(r.keywords.length<=40)}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 29:15-20','Genesis 30:9-13','Genesis 30:18','Genesis 49:29-33']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[6,5,1,5]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 assert.match(m[1].attribution,/display HTML removed and entities decoded/);assert(m[1].hebrew.includes('(בגד) [בָּ֣א גָ֑ד]'));for(const i of [0,2,3])assert.match(m[i].attribution,/verse separators only/);
 assert.match(m[0].sourceSpeaker,/not recorded/);assert.match(m[1].sourceSpeaker,/Zilpah gives birth/);assert.match(m[2].sourceSpeaker,/actual naming explanation/);assert.match(m[3].sourceSpeaker,/Yaakov’s later reported speech/);
 assert.match(rows.find(r=>r.ref==='Genesis 31:14-18').sourceSpeaker,/individual sentences to Leah/);assert.match(rows.find(r=>r.ref==='Rashi on Genesis 29:17:1').sourceSpeaker,/later aggadic tradition/);
 assert.match(rows.find(r=>r.ref==='Rashi on Genesis 29:32:1').sourceSpeaker,/not the explicit explanation/);assert.match(rows.find(r=>r.ref==='Sforno on Genesis 29:32:1').sourceSpeaker,/does not directly establish Leah’s intention/);
 assert.match(rows.find(r=>r.ref==='Genesis 29:31-35').sourceSpeaker,/nor mandate staying in harm/);assert.match(rows.find(r=>r.ref==='Genesis 30:19-21').sourceSpeaker,/no additional direct words/);
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/leah.json')).entries;assert.equal(optional.length,12);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={leahMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readLeahSourceSeed(forged),/Wrong Leah source corpus/);assert.equal(attachExplicitLeahSeed(fig,'leah',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Leah gets corrected history and source; Rachel, composites, aliases and prior seven remain isolated',async()=>{
 const r=await readLeahSourceSeed(raw),others=await getOther();
 for(const id of ['leah','Leah','LEAH']){assert(isExplicitLeah(fig,id));assert.deepEqual(attachExplicitLeahSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'rachel-leah',inline:true},{characterId:'unknown',actorName:'Leah',inline:true},{characterId:'inner-leah',actorName:'Leah',inline:true},{characterId:'Lea',actorName:'Leah',inline:true},{characterId:'לֵאָה',actorName:'Leah',inline:true},{characterId:'rachel',actorName:'Leah',inline:true},...oldIds.map(characterId=>({characterId,actorName:'Leah',inline:true}))]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitLeahSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Rachel'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitLeahSeed(bad,'leah',r),bad);
 for(const other of others)assert.equal(attachExplicitLeahSeed(fig,'leah',other).citationShelf,fig.citationShelf);
 oldAttachers.forEach((attach,i)=>assert.equal(attach(figure(oldIds[i]),oldIds[i],r).citationShelf,undefined));
 assert.equal(new Set([...r,...others.flat()].map(x=>x.id)).size,127);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitLeahSeed(sage,'leah',r),sage);
});
test('Correct individual Leah narrative only, retained on source-fail warm chat; shared inner metaphor kept and no false postdeath memories',async()=>{
 const r=await readLeahSourceSeed(raw),f=attachExplicitLeahSeed(fig,'leah',r),fallback=attachExplicitLeahSeed(fig,'leah',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:7,name:'Vayetzei'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('Leah transforms')));assert(oldArc.some(x=>x.beat.includes('exiled soul')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/does not record Leah’s consent/);assert.match(arc,/not recorded firsthand speech/);assert.match(arc,/then thanks Hashem/);assert.match(arc,/not turn symbolic gratitude into an obligation to accept mistreatment/);
  assert.match(arc,/Zilpah gives birth to Gad and Asher/);assert.match(arc,/Rachel and Leah jointly answer Yaakov/);assert.match(arc,/not Leah’s own speech/);assert.match(arc,/Rachel’s history, not Leah’s/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  assert.deepEqual(buildGroundingPayload({mode:'character',figure:figure('rachel'),parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitLeahSeed(figure('rachel'),'rachel',r),parsha,lang}));
 }
});
test('Twenty-seven natural EN/ES/HE questions retrieve intended exact source; associated readings and markers distinct',async()=>{
 const r=await readLeahSourceSeed(raw),others=await getOther(),f=attachExplicitLeahSeed(fig,'leah',r);
 const topicCases=[
 [7,'Genesis 29:15-20',['How does the Torah describe your eyes and your younger sister?','¿Cómo describe la Torá tus ojos y a tu hermana menor?','איך התורה מתארת את העיניים שלך ואת אחותך הצעירה?']],
 [7,'Genesis 29:23-30',['What happened the night Lavan brought you to Yaakov instead of Rachel?','¿Qué pasó la noche en que Labán te llevó a Yaakov en vez de Rajel?','מה קרה בלילה שלבן הביא אותך ליעקב במקום רחל?']],
 [7,'Genesis 29:31-35',['What did you hope when you named Reuven, Shimon and Levi before Yehudah?','¿Qué esperabas cuando llamaste a Reuvén, Shimón y Leví antes de Yehudá?','מה קיווית כשקראת לראובן שמעון ולוי לפני יהודה?']],
 [7,'Genesis 30:9-13',['Who gave birth to Gad and Asher, and who named them?','¿Quién dio a luz a Gad y Asher y quién les puso nombre?','מי ילדה את גד ואשר ומי קראה להם בשם?']],
 [7,'Genesis 30:14-17',['What did you tell Rachel about your son’s mandrakes?','¿Qué le dijiste a Rajel sobre las mandrágoras de tu hijo?','מה אמרת לרחל על הדודאים של בנך?']],
 [7,'Genesis 30:18',['Why did you call your fifth son Yissachar?','¿Por qué llamaste Isacar a tu quinto hijo?','למה קראת לבנך החמישי יששכר?']],
 [7,'Genesis 30:19-21',['What did you say when your sixth son was born, and how did you name your daughter?','¿Qué dijiste cuando nació tu sexto hijo y cómo llamaste a tu hija?','מה אמרת כשנולד בנך השישי ואיך קראת לבתך?']],
 [7,'Genesis 31:14-18',['What did you and Rachel say about leaving your father’s house?','¿Qué dijeron tú y Rajel sobre salir de la casa de su padre?','מה אמרתן את ורחל על העזיבה של בית אביכן?']],
 [12,'Genesis 49:29-33',['Where does Yaakov say that he buried you?','¿Dónde dice Yaakov que te enterró?','איפה יעקב אמר שקבר אותך?']]];
 for(const [stage,ref,qs] of topicCases){
  const parsha={id:stage,name:stage===7?'Vayetzei':'Vayechi'};
  for(const [i,question] of qs.entries()){
   const lang=['en','es','he'][i],grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang}),picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});
   assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);const first=picks.find(x=>x.ref===ref);assert(first,lang+': '+ref+': '+picks.map(x=>x.ref).join(','));
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Leah');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));
   const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
 // Distinct later interpretations, not recorded first-person memories.
 for(const [stage,ref,qs] of [
 [7,'Rashi on Genesis 29:17:1',['Why does Rashi say you cried about Esav?','¿Por qué dice Rashi que llorabas por Esaú?','למה רש״י אומר שבכית בגלל עשו?']],
 [7,'Rashi on Genesis 29:32:1',['How does Rashi connect Reuven and Yosef with the birthright?','¿Cómo relaciona Rashi a Reuvén y Yosef con la primogenitura?','איך רש״י מקשר את ראובן ויוסף לבכורה?']],
 [7,'Sforno on Genesis 29:32:1',['How does Sforno read the affliction as suspicion of deception?','¿Cómo lee Sforno la aflicción como sospecha de engaño?','איך ספורנו מפרש את ענייך כחשד בהטעיה?']],
 [7,'Rashi on Genesis 29:35:1',['What does Rashi mean by gratitude for more than your share?','¿Qué quiere decir Rashi con gratitud por más que tu parte?','מה כוונת רש״י בהודאה על יותר מחלקך?']],
 [7,'Sforno on Genesis 29:35:1',['How does Sforno connect the letters of the Divine Name and Yehudah?','¿Cómo conecta Sforno las letras del Nombre Divino con Yehudá?','איך ספורנו מקשר את אותיות השם הנכבד ליהודה?']],
 [7,'Rashi on Genesis 30:17:1',['What does Rashi say about wanting to increase the tribes?','¿Qué dice Rashi sobre querer aumentar las tribus?','מה רש״י אומר על הרצון להרבות שבטים?']],
 [7,'Sforno on Genesis 30:17:1',['How does Sforno connect the maid with prayer and effort?','¿Cómo relaciona Sforno la sirvienta con la oración y el esfuerzo?','איך ספורנו מקשר את שפחתך לתפילה ולהשתדלות?']]]) {
  for(const q of qs){const picked=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:q});assert(picked.some(x=>x.ref===ref),q);}
 }
});
test('Stage-scoped source offers keep future narrated death out; explicit lifetime retrospective can include name/burial',async()=>{
 const r=await readLeahSourceSeed(raw),f=attachExplicitLeahSeed(fig,'leah',r);
 for(let stage=1;stage<=54;stage++){const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<7)assert.equal(list.length,0);}
 for(const q of ['Looking back over your life, where does Yaakov say he buried you?','Mirando tu vida entera, ¿dónde dice Yaakov que te enterró?','במבט לאחור בחייך היכן נטמנת במערת המכפלה?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:7},question:q});assert(picks.some(x=>x.ref==='Genesis 49:29-33'),q);
 }
 assert.deepEqual(selectLedgerSources(r,{figure:{id:'rachel',name:'Rachel'},mode:'character',parsha:{id:7},question:'sister?'}),[]);

});
test('Explicit local static lazy request/cache, corrected warm fallback, original exactly five startup assets',async()=>{
 const path='/olam-katan/leah-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadLeahSourceSeed(),loadLeahSourceSeed()]);assert.equal(a.length,16);assert.equal(a,b);assert.equal(await loadLeahSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchLeahSourceSeed(),[])}
 const corrected=attachExplicitLeahSeed(fig,'leah',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
