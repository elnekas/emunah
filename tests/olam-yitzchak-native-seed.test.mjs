import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {readYitzchakSourceSeed,attachExplicitYitzchakSeed,isExplicitYitzchak,loadYitzchakSourceSeed,fetchYitzchakSourceSeed} from '../src/lib/olam-reviewed-study/yitzchak-native-seed.mjs';
import {readAdamTorahSeed,attachExplicitAdamSeed} from '../src/lib/olam-reviewed-study/adam-native-seed.mjs';
import {readChavahTorahSeed,attachExplicitChavahSeed} from '../src/lib/olam-reviewed-study/chavah-native-seed.mjs';
import {readYaakovSourceSeed,attachExplicitYaakovSeed} from '../src/lib/olam-reviewed-study/yaakov-native-seed.mjs';
import {readSarahSourceSeed,attachExplicitSarahSeed} from '../src/lib/olam-reviewed-study/sarah-native-seed.mjs';
import {readRivkahSourceSeed,attachExplicitRivkahSeed} from '../src/lib/olam-reviewed-study/rivkah-native-seed.mjs';
import {buildGroundingPayload,resolveCharacter,resolveMefaresh,wrapFirstUserMessage,loadDialogueCatalog} from '../src/lib/olam-katan-dialogue.js';
import {selectLedgerSources,wrapLedgerCitationTurn,offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url));
const raw=read('../public/olam-katan/yitzchak-native-seed-v1/sources.json');
const adamRaw=read('../public/olam-katan/adam-native-seed-v1/torah.json'),chavahRaw=read('../public/olam-katan/chavah-native-seed-v1/torah.json'),yaakovRaw=read('../public/olam-katan/yaakov-native-seed-v1/sources.json'),sarahRaw=read('../public/olam-katan/sarah-native-seed-v1/sources.json'),rivkahRaw=read('../public/olam-katan/rivkah-native-seed-v1/sources.json');
const data=JSON.parse(raw).entries,catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=id=>resolveCharacter(catalog,{characterId:id,inline:true}),fig=figure('yitzchak');
const getOther=()=>Promise.all([readAdamTorahSeed(adamRaw),readChavahTorahSeed(chavahRaw),readYaakovSourceSeed(yaakovRaw),readSarahSourceSeed(sarahRaw),readRivkahSourceSeed(rivkahRaw)]);

test('Yitzchak exact 19 sources: 14 Torah, 5 attributed readings, 6 separately credited MAM; no optional overlap',async()=>{
 const rows=await readYitzchakSourceSeed(raw);assert.equal(rows.length,19);assert.equal(rows.filter(r=>r.kind==='torah').length,14);assert.equal(rows.filter(r=>r.kind==='commentary').length,5);
 assert.deepEqual([...new Set(rows.map(r=>r.parshaIds[0]))],[4,5,6,8]);assert.deepEqual(rows.map(r=>r.ref),data.map(r=>r.ref));assert.equal(rows.filter(r=>r.license==='Public Domain').length,10);assert.equal(rows.filter(r=>r.license==='CC0').length,3);
 for(const r of rows){assert.deepEqual(r.personaIds,['yitzchak']);assert.equal(r.hebrew,data.find(x=>x.id===r.id).hebrew);assert.equal(r.evidenceRole,r.kind==='torah'?'narrative-context':'attributed-interpretation');assert.equal(r.sourceSpeakerLocale,'en');assert(Object.isFrozen(r)&&Object.isFrozen(r.personaIds)&&Object.isFrozen(r.keywords));assert(r.sourceSpeaker.length>25);assert(!/<[^>]+>/.test(r.hebrew))}
 const m=rows.filter(r=>r.license==='CC-BY-SA');assert.deepEqual(m.map(r=>r.ref),['Genesis 22:10-14','Genesis 26:1-5','Genesis 26:6-11','Genesis 27:18-29','Genesis 28:1-5','Genesis 35:27-29']);assert.deepEqual(m.map(r=>r.hebrew.split('\n').length),[5,5,6,12,5,3]);
 for(const r of m){assert.equal(r.version,'Miqra according to the Masorah');assert.equal(r.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/');assert.equal(new URL(r.attributionUrl).hostname,'he.wikisource.org');assert.equal(r.attributionUrl,r.versionSource);assert.match(r.attribution,/Hebrew Wikisource.*CC BY-SA 4.0/);}
 for(const i of [0,3,5])assert.match(m[i].attribution,/display HTML removed and entities decoded/);
 assert(m[0].hebrew.includes('׀')&&m[0].hebrew.includes('\u2009'));assert(m[3].hebrew.includes('(וישתחו)')&&m[3].hebrew.includes('[וְיִֽשְׁתַּחֲו֤וּ]'));assert(m[5].hebrew.includes('{פ}'));
 assert.match(m[0].sourceSpeaker,/human offering is stopped, not carried out/);assert.match(m[0].sourceSpeaker,/not portray this as permission/);assert.match(m[1].sourceSpeaker,/explicitly directs him not to descend to Egypt/);assert.match(m[2].sourceSpeaker,/not Rivkah’s speech/);assert.match(m[3].sourceSpeaker,/did not recognize him/);assert.equal(m[4].parshaIds[0],6);assert.match(m[4].sourceSpeaker,/knowingly addressed later blessing/);assert.match(m[5].sourceSpeaker,/not direct Yitzchak speech/);
 assert.match(rows.find(r=>r.ref==='Genesis 24:61-67').sourceSpeaker,/Drawing water at the well and later choosing to leave/);
 const oldRivkah=JSON.parse(rivkahRaw).entries.find(r=>r.ref==='Genesis 26:6-11');assert.equal(oldRivkah.hebrew,m[2].hebrew);assert.notEqual(oldRivkah.id,m[2].id);assert.notEqual(oldRivkah.sourceSpeaker,m[2].sourceSpeaker);
 assert.match(rows.find(r=>r.ref==='Ramban on Genesis 27:33:1').sourceSpeaker,/alternatives and interpretive inferences/);assert.match(rows.find(r=>r.ref==='Rashi on Genesis 27:33:4').sourceSpeaker,/not proof of informed identity/);
 assert(rows.find(r=>r.ref==='Genesis 27:30-40').hebrew.includes('בעבור תברכני'));
 const optional=JSON.parse(read('../public/olam-katan/reviewed-study-v1/yitzchak.json')).entries;assert.equal(optional.length,21);assert.equal(rows.filter(r=>optional.some(x=>x.ref===r.ref)).length,0);
 const renderer=String(read('../src/components/olam-katan/LedgerSources.jsx'));assert(renderer.includes('href={yitzchakMamCredit}'));for(const x of m)assert(renderer.includes(x.id));
 const forged=new Uint8Array(raw);forged[20]^=1;await assert.rejects(readYitzchakSourceSeed(forged),/Wrong Yitzchak source corpus/);assert.equal(attachExplicitYitzchakSeed(fig,'yitzchak',[...rows]).citationShelf,fig.citationShelf);
});
test('Only explicit individual Yitzchak gets source or corrected trajectory; Rivkah/composite/aliases and five earlier roles isolated',async()=>{
 const r=await readYitzchakSourceSeed(raw),[a,c,y,s,v]=await getOther();
 for(const id of ['yitzchak','Yitzchak','YITZCHAK']){assert(isExplicitYitzchak(fig,id));assert.deepEqual(attachExplicitYitzchakSeed(figure(id),id,r).citationShelf,r);}
 for(const q of [{},{archetypeId:'yitzchak-rivkah',inline:true},{characterId:'unknown',actorName:'Yitzchak',inline:true},{characterId:'inner-yitzchak',actorName:'Yitzchak',inline:true},{characterId:'Isaac',actorName:'Yitzchak',inline:true},{characterId:'יִצְחָק',actorName:'Yitzchak',inline:true},{characterId:'rivkah',actorName:'Yitzchak',inline:true},{characterId:'adam',actorName:'Yitzchak',inline:true},{characterId:'chavah',actorName:'Yitzchak',inline:true},{characterId:'yaakov',actorName:'Yitzchak',inline:true},{characterId:'sarah',actorName:'Yitzchak',inline:true}]){
  const original=resolveCharacter(catalog,q);assert.deepEqual(attachExplicitYitzchakSeed(original,q.characterId,r),original);
 }
 for(const bad of [{...fig,name:'Rivkah'},{...fig,isIndividual:false},{...fig,archetypeId:'other'}])assert.equal(attachExplicitYitzchakSeed(bad,'yitzchak',r),bad);
 for(const other of [a,c,y,s,v])assert.equal(attachExplicitYitzchakSeed(fig,'yitzchak',other).citationShelf,fig.citationShelf);
 assert.equal(attachExplicitAdamSeed(figure('adam'),'adam',r).citationShelf,undefined);assert.equal(attachExplicitChavahSeed(figure('chavah'),'chavah',r).citationShelf,undefined);assert.equal(attachExplicitYaakovSeed(figure('yaakov'),'yaakov',r).citationShelf,undefined);assert.equal(attachExplicitSarahSeed(figure('sarah'),'sarah',r).citationShelf,undefined);assert.equal(attachExplicitRivkahSeed(figure('rivkah'),'rivkah',r).citationShelf,undefined);
 assert.equal(new Set([...r,...a,...c,...y,...s,...v].map(x=>x.id)).size,92);const sage=resolveMefaresh(catalog,'rashi');assert.equal(attachExplicitYitzchakSeed(sage,'yitzchak',r),sage);
});
test('Correct individual Yitzchak historical arc only, retained in warm missing-source fallback; shared symbolism preserved',async()=>{
 const r=await readYitzchakSourceSeed(raw),f=attachExplicitYitzchakSeed(fig,'yitzchak',r),fallback=attachExplicitYitzchakSeed(fig,'yitzchak',[]);
 const decode=x=>JSON.parse(x.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);
 for(const lang of ['en','es','he']){
  const parsha={id:6,name:'Toldot'};const g=decode(buildGroundingPayload({mode:'character',figure:f,parsha,lang}));const old=decode(buildGroundingPayload({mode:'character',figure:fig,parsha,lang}));
  assert.deepEqual(decode(buildGroundingPayload({mode:'character',figure:fallback,parsha,lang})),g);assert.notDeepEqual(g.character.story_arc_trajectory,old.character.story_arc_trajectory);
  const oldArc=old.character.story_arc_trajectory;assert(oldArc.some(x=>x.beat.includes('fearless surrender')));assert(oldArc.some(x=>x.beat.includes('Rivkah demonstrates')));
  const arc=g.character.story_arc_trajectory.map(x=>x.beat).join(' ');
  assert.match(arc,/does not record Yitzchak’s private feelings/);assert.match(arc,/angel stops Avraham/);assert.match(arc,/Rivkah’s water drawing and decision to go are her own distinct actions/);
  assert.match(arc,/Hashem tells Yitzchak not to go down to Egypt/);assert.match(arc,/his servants dig others/);assert.match(arc,/does not recognize him/);assert.match(arc,/knowingly addresses a later blessing/);assert.match(arc,/not a first-person recollection of his death/);
  assert.deepEqual({...g,character:{...g.character,story_arc_trajectory:oldArc}},old);
  assert.deepEqual(buildGroundingPayload({mode:'character',figure:figure('rivkah'),parsha,lang}),buildGroundingPayload({mode:'character',figure:attachExplicitYitzchakSeed(figure('rivkah'),'rivkah',r),parsha,lang}));
 }
});
test('Natural EN/ES/HE ordinary topics retrieve exact relevant Torah and attributed readings without withholding warmth',async()=>{
 const r=await readYitzchakSourceSeed(raw),others=await getOther(),f=attachExplicitYitzchakSeed(fig,'yitzchak',r);
 const topicCases=[
 ['en','Where was the lamb you asked your father about at the Akeidah?','Why did the angel stop your father and a ram become the offering?','Why did you pray in the field toward evening?','Why did you not go down to Egypt during the famine?','Why did you say Rivkah was your sister?','Why did you reopen the wells through Esek and Sitnah?','How did you reconcile with Avimelech and make peace?','What made you doubt the identity of the son whose hands you felt?','Why did you confirm the blessing despite the deception?','What was your later blessing when you knowingly sent Yaakov away?'],
 ['es','¿Dónde estaba el cordero por el que preguntaste a tu padre en la Akedá?','¿Por qué el ángel detuvo a tu padre y se ofreció un carnero?','¿Por qué fuiste a orar en el campo al atardecer?','¿Por qué no bajaste a Egipto durante la hambruna?','¿Por qué dijiste que Rivkah era tu hermana?','¿Por qué volviste a cavar los pozos de la disputa?','¿Cómo hiciste la reconciliación y paz con Abimélec?','¿Qué te hizo dudar al reconocer la voz y manos de tu hijo?','¿Por qué confirmaste la bendición aunque te habían engañado?','¿Qué dijiste en tu segunda bendición cuando enviaste a Yaakov?'],
 ['he','איה השה ששאלת את אביך בעקדה?','למה המלאך עצר את אברהם ואת האיל הקריב?','למה יצאת להתפלל בשדה לעת ערב?','למה לא ירדת למצרים בזמן הרעב?','למה אמרת שרבקה אחותי היא?','למה חפרת שוב את בארות המים בעשק ובשטנה?','כיצד הגעת לברית שלום עם אבימלך?','מה עורר בך ספק בזהות הבן שמיששת את ידיו?','למה אמרת גם ברוך יהיה למרות המרמה?','מה הייתה הברכה השנייה כאשר שלחת את יעקב?']];
 const refs=['Genesis 22:6-9','Genesis 22:10-14','Genesis 24:61-67','Genesis 26:1-5','Genesis 26:6-11','Genesis 26:17-22','Genesis 26:26-31','Genesis 27:18-29','Genesis 27:30-40','Genesis 28:1-5'];
 for(const row of topicCases){
  const [lang,...qs]=row,parsha={id:6,name:'Toldot'},grounding=buildGroundingPayload({mode:'character',figure:f,parsha,lang});
  for(let i=0;i<qs.length;i++){
   const question=qs[i],picks=selectLedgerSources(r,{figure:f,mode:'character',parsha,question});assert(picks.length<=6&&picks.length>0);assert(picks.reduce((n,x)=>n+x.hebrew.length,0)<=6500);
   const first=picks.find(x=>x.ref===refs[i]);assert(first,lang+': '+refs[i]+': '+picks.map(x=>x.ref).join(','));
   if(i===2)assert(picks.some(x=>x.kind==='commentary'&&x.ref.includes('24:63')),lang+': prayer reading');
   if(i===8)assert(picks.some(x=>x.kind==='commentary'&&x.ref.includes('27:33')),lang+': blessing interpretation');
   const payload=wrapLedgerCitationTurn({grounding,message:question,sources:picks});assert(payload.includes(question));assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Do not add invented references or withhold'));
   const parsed=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]+?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.character.name,'Yitzchak');assert.equal(parsed.approved_source_shelf.find(x=>x.id===first.id).sourceSpeaker,first.sourceSpeaker);
   assert.deepEqual(offeredLedgerIds(payload),picks.map(x=>x.id));const wrongMarkers=others.map(o=>'[[OK_SRC:'+o[0].id+']]').join(' '),msg=[{role:'user',content:payload},{role:'assistant',content:'Warm reflection. [[OK_SRC:'+first.id+']] '+wrongMarkers+' [[OK_SRC:made-up-ref]]'}];
   assert.equal(annotateLedgerMessages(msg,r)[1].content,'Warm reflection.');assert.deepEqual(annotateLedgerMessages(msg,r)[1].ledgerSources.map(x=>x.id),[first.id]);for(const wrong of others)assert.deepEqual(annotateLedgerMessages(msg,wrong)[1].ledgerSources,[]);
  }
 }
});
test('Scoped source offers respect narrative stages; explicit retrospective can retrieve narrated age and later life',async()=>{
 const r=await readYitzchakSourceSeed(raw),f=attachExplicitYitzchakSeed(fig,'yitzchak',r);
 for(let stage=1;stage<=54;stage++){
  const list=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:stage},question:'In this parsha, what happens so far?'});assert(list.every(x=>x.parshaIds[0]<=stage));assert(list.length<=6);if(stage<4)assert.equal(list.length,0);
 }
 for(const q of ['Looking back on your life, how old were you when you died?','Mirando tu vida entera, ¿qué edad tenías cuando moriste?','במבט לאחור בחייך בן כמה היית כשנפטרת?','במבט לאחור בחייך, מי קבר אותך אחרי מותך?','Looking back on your whole life, who buried you after you died?','Mirando tu vida entera, ¿quién te enterró después de tu muerte?']){
  const picks=selectLedgerSources(r,{figure:f,mode:'character',parsha:{id:4},question:q});assert(picks.some(x=>x.ref==='Genesis 35:27-29'),q);
 }
 assert.deepEqual(selectLedgerSources(r,{figure:{id:'rivkah',name:'Rivkah'},mode:'character',parsha:{id:6},question:'husband?'}),[]);
});
test('Local static request lazy cache, warm corrected fallback, original five shared catalogue requests',async()=>{
 const path='/olam-katan/yitzchak-native-seed-v1/sources.json',seen=[];globalThis.fetch=async(u,args)=>{seen.push(u);assert.equal(u,path);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raw)};
 const [a,b]=await Promise.all([loadYitzchakSourceSeed(),loadYitzchakSourceSeed()]);assert.equal(a.length,19);assert.equal(a,b);assert.equal(await loadYitzchakSourceSeed(),a);assert.deepEqual(seen,[path]);
 for(const invalid of [new Response('missing',{status:404}),new Response(raw.subarray(0,raw.length-1))]){globalThis.fetch=async()=>invalid;assert.deepEqual(await fetchYitzchakSourceSeed(),[])}
 const corrected=attachExplicitYitzchakSeed(fig,'yitzchak',[]),g=buildGroundingPayload({mode:'character',figure:corrected,lang:'en'});assert.notDeepEqual(corrected.trajectory,fig.trajectory);
 assert.equal(wrapLedgerCitationTurn({grounding:g,message:'Still help me',sources:[]}),null);assert(wrapFirstUserMessage(g,'Still help me').includes('Still help me'));
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
