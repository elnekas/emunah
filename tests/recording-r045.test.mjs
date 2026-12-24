import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {r045Film,r045ApprovedVisualPaths,r045VisualPackage,isR045Occurrence} from '../src/data/recording-r045.js';
import {recordingFilms} from '../src/data/recording-first.js';
import {validateRecordingFilm,compileRecordingFilm,recordingVisualAt,recordingFilmLessons,filmsForLesson,verifiedApplicationOccurrences} from '../src/lib/recording-first.js';
import {navigationFor,intervalAt,sourceWatchCoverageLabel,combineReviewedPrefix} from '../src/lib/source-watch.js';
import {linkedLessons} from '../src/data/source-library.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';
import {explanatoryVisual} from '../src/data/explanatory-visuals.js';
import {torahCitations,torahMentions} from '../src/data/torah-citations.js';
import {searchKey,validLink,safeSource} from '../src/lib/torah-lexicon.js';
const key='EMU-L26-R045';
const lessons=new Map(['A01','A09','A16','A17'].map(k=>[k,{lesson_key:k,article_markdown_es:readFileSync(new URL('../data/lessons/'+k+'_es.md',import.meta.url),'utf8')}]));
const compile=(r=r045Film,l=lessons)=>compileRecordingFilm(r,l);
const holdIds=['R045.P19','R045.P20','R045.P21','R045.P32','R045.P48','R045.P50'];
test('all 53 original-clock scenes, no partial-prefix fallback',()=>{
 assert.equal(recordingFilms[key],r045Film);assert.equal(r045Film.duration,3096.277333);assert.equal(r045Film.reviewedThrough,undefined);
 assert.deepEqual(validateRecordingFilm(r045Film),{ok:true,errors:[],mapped:19,gaps:9,pending:25,noninstructional:0});
 assert.deepEqual(new Set(recordingFilmLessons(key)),new Set(lessons.keys()));assert.deepEqual(new Set(linkedLessons(key)),new Set(lessons.keys()));
 assert.match(sourceWatchCoverageLabel(r045Film,true,'es'),/tiempos aproximados/);
 const rows=compile();assert.equal(combineReviewedPrefix(rows,[],r045Film.reviewedThrough).length,53);
 assert.equal(rows[0].start,0);for(let i=1;i<rows.length;i++)assert.equal(rows[i-1].end,rows[i].start);assert.equal(rows.at(-1).end,r045Film.duration);
});
test('19 exact core + 9 application occurrences, explicit art only and no fabricated cue',()=>{
 const rows=compile();assert.equal(rows.filter(x=>x.type==='mapped').length,19);assert.equal(rows.filter(x=>x.type==='ledger-gap').length,9);
 for(const x of rows){
  const found=x.scene.explanatory?.url||x.scene.image?.url;
  assert.equal(found,r045ApprovedVisualPaths[x.id],x.id);
  assert.equal(x.scene.figure,null);assert.equal(x.scene.diagram,null);assert.deepEqual(x.scene.cues,[]);
  assert.equal(recordingVisualAt(x,0).hold,true);assert.equal(recordingVisualAt(x,0).highlight,undefined);
 }
 for(const suffix of ['04','37','46','47','51']){
  const x=rows.find(x=>x.id==='R045.P'+suffix);assert(x.scene.image?.url.endsWith('.webp'));assert.equal(x.scene.explanatory,null);assert.equal(recordingVisualAt(x,0).view,'art');
 }
 const p02=rows.find(x=>x.id==='R045.P02');assert.deepEqual(p02.application,{lesson:'A09',ordinal:7});assert.equal(p02.scene.explanatory,explanatoryVisual('Native-38.v18'));
});
test('two new applications share exact parent/illustration, verified repeated source positions, no unrelated app claims',()=>{
 const rows=compile();
 for(const [c,l,ids,n] of [['R045.three-decision-filters','A17',['22','24','28','29','30','34','40'],1373.98],['R045.weighted-pros-cons','A16',['52'],3039.49]]){
  const item=lessonLedgerAdditions[l].find(x=>x.concept===c),visual=explanatoryVisual(c);assert.equal(item.time,n);assert.equal(item.after,7);assert.equal(item.source,key);assert.deepEqual(visual.labels.map(x=>x.es),item.es.slice(2));assert.deepEqual(visual.labels.map(x=>x.en),item.en.slice(2));assert.match(readFileSync(new URL('../public'+visual.url,import.meta.url),'utf8'),/viewBox="0 0 1600 1000"/);
  for(const id of ids){const row=rows.find(x=>x.id==='R045.P'+id);assert.deepEqual(row.application,{lesson:l,ordinal:7});assert.equal(row.scene.explanatory,visual);}
  const extras=verifiedApplicationOccurrences(item);
  assert.deepEqual(extras.map(o=>o.beat),ids.slice(1).filter(i=>!['34','40'].includes(i)).map(i=>'R045.P'+i));
  for(const occ of item.additionalOccurrences||[])assert(isR045Occurrence(occ,c));
  if(extras.length)assert(!isR045Occurrence({...extras[0],time:extras[0].time+.1},c));
 }
 const old=lessonLedgerAdditions.A09.find(x=>x.concept==='Native-38.v18');assert.deepEqual(old.additionalOccurrences.map(x=>x.source),['EMU-NATIVE-2026-11-04-R37','T30',key]);assert.equal(verifiedApplicationOccurrences(old).find(o=>o.source===key).time,57.31);
});
test('six holds preserve continuous time but no seek suggestions, no excerpt cards for contextual Q&A',()=>{
 const rows=compile();assert.deepEqual(rows.filter(x=>x.navigationHold).map(x=>x.id),holdIds);
 for(const id of holdIds){const row=rows.find(x=>x.id===id);assert.equal(row.type,'unreviewed');assert.equal(row.scene.heading,'Pasaje en revisión');assert.equal(row.scene.image,null);assert.equal(row.scene.explanatory,null);assert.equal(intervalAt(rows,row.start+.01).id,id);const prev= navigationFor(rows,row.start+4).previous;const next=navigationFor(rows,row.start-.5).next;assert(!prev?.navigationHold);assert(!next?.navigationHold);}
 const sectionLinks=[...lessons.keys()].flatMap(filmsForLesson).filter(x=>x.source===key);
 assert.equal(sectionLinks.length,10);
 assert(sectionLinks.every(x=>x.start<2307.27));assert(sectionLinks.every(x=>!holdIds.includes(x.concept)));
});
test('strict source/language/duration/loading/heading/interval guards fail closed',()=>{
 const b=r045Film.beats.find(x=>x.id==='R045.P22');
 const canonical={heading:b.canonicalHeading};
 for(const [f,beat,h] of [[{...r045Film,sourceKey:'WRONG'},b,canonical],[{...r045Film,language:'en'},b,canonical],[{...r045Film,duration:3096.3},b,canonical],[r045Film,{...b,start:b.start+.1},canonical],[r045Film,{...b,language:'en'},canonical],[r045Film,{...b,concept:'R045.weighted-pros-cons'},canonical],[r045Film,b,{heading:'wrong'}],[r045Film,b,null]]){
  const v=r045VisualPackage(f,beat,h);assert.equal(v.matched,false);assert.equal(v.explanatory,null);
 }
 const core=r045Film.beats.find(x=>x.id==='R045.P09');assert.equal(r045VisualPackage({...r045Film,sourceKey:'FOREIGN'},core,{heading:core.canonicalHeading}).matched,false);
 assert(compile(r045Film,new Map()).every(x=>x.type==='unreviewed'&&!x.scene.explanatory&&!x.scene.image));
 const neutral=r045Film.beats.find(x=>x.id==='R045.P19');assert.equal(r045VisualPackage(r045Film,{...neutral,title:'not approved'},null).approvedTitle,'Pasaje en revisión');
});
test('one exact oral source and two untimed related references, no fabricated lesson home',()=>{
 const mentions=torahMentions.filter(x=>x.sourceKey===key);assert.equal(mentions.length,3);assert.deepEqual(mentions.filter(x=>Number.isFinite(x.at)).map(x=>x.at),[372.96]);assert.equal(mentions.filter(x=>x.parallel&&!Object.hasOwn(x,'at')).length,2);
 assert(mentions.every(m=>m.lessonKeys.length===0&&safeSource(torahCitations[m.id].url)&&torahCitations[m.id].he));
});
test('four additive lexicon entries and six exact existing link additions, native safe routes',()=>{
 const lex=JSON.parse(readFileSync(new URL('../public/torah-lexicon/entries.json',import.meta.url),'utf8'));assert.ok(lex.length>=228);assert.equal(new Set(lex.map(x=>x.id)).size,lex.length);
 for(const [id,t] of [['emet-vesheker-decision',460.49],['tov-vara-decision',993.43],['moil-eino-moil',1419.55],['weighted-pros-cons',3039.49],['dimyon',519.71],['moach',460.49],['lev',993.43],['kaved',1419.55],['melech',1648.04],['yetzer-hara',519.71]]){
  const a=lex.find(x=>x.id===id);assert(a&&a.definition.en&&a.definition.es);assert(a.links.some(x=>x.href==='/?view=sources&source='+key+'&t='+t));assert(a.links.every(x=>validLink(x.href)));
 }
 assert.match(searchKey(lex.find(x=>x.id==='weighted-pros-cons')),/ponderacion de razones/);
});
