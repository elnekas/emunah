import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { r046Film,r046VisualPackage,r046ApprovedVisualPaths,r046MediaClockMatches } from '../src/data/recording-r046.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { compileRecordingFilm,validateRecordingFilm,recordingFilmLessons,filmsForLesson,verifiedApplicationOccurrences,recordingVisualAt } from '../src/lib/recording-first.js';
import { navigationFor,intervalAt,sourceWatchCoverageLabel,isOriginalClockEditorialPreview,combineReviewedPrefix } from '../src/lib/source-watch.js';
import { sourceEditPlayback } from '../src/data/source-edit-playback.js';
import { classMeta,linkedLessons } from '../src/data/source-library.js';
import { lessonLedgerAdditions } from '../src/data/lesson-ledger-additions.js';
import { explanatoryVisual } from '../src/data/explanatory-visuals.js';
import { citationsForRecording,citationsForLesson } from '../src/lib/torah-citations.js';
import { torahMentions } from '../src/data/torah-citations.js';
import { validLink,safeSource } from '../src/lib/torah-lexicon.js';

const key='EMU-L26-R046';
const lessons=new Map(['A01','A09','A16','A17'].map(k=>[k,{lesson_key:k,article_markdown_es:readFileSync(new URL('../data/lessons/'+k+'_es.md',import.meta.url),'utf8')}]));
const compile=(r=r046Film,l=lessons)=>compileRecordingFilm(r,l);
const beat=id=>r046Film.beats.find(b=>b.id===id);
const held=['R046.P11','R046.P34','R046.P38','R046.P54','R046.P60','R046.P62'];
const applications=['R046.P02','R046.P08','R046.P24','R046.P25','R046.P26','R046.P30','R046.P32','R046.P36','R046.P46','R046.P56','R046.P63'];

test('R046 complete original-clock candidate is a dedicated full recording map',()=>{
  assert.equal(recordingFilms[key],r046Film);assert.equal(r046Film.duration,3036.821333);
  assert.equal(r046Film.reviewedThrough,undefined);assert.deepEqual(validateRecordingFilm(r046Film),{ok:true,errors:[],mapped:12,gaps:11,pending:43,noninstructional:0});
  const rows=compile();assert.equal(rows.length,66);assert.equal(combineReviewedPrefix(rows,[],undefined).length,66);
  let cursor=0;for(const row of rows){assert.equal(row.start,cursor);assert(row.end>cursor);cursor=row.end;assert.equal(row.fullClassOnly,true);assert.equal(row.scene.clip.duration_seconds,row.end-row.start);}
  assert.equal(cursor,r046Film.duration);
  assert.equal(Object.hasOwn(sourceEditPlayback,key),false);
  for(const good of [3036.821333,3036.8,3036.6])assert(r046MediaClockMatches(good));
  for(const bad of [3037.2,3036.5,NaN,Infinity,0])assert(!r046MediaClockMatches(bad));
  assert.equal(classMeta(key).seconds,3037);assert.equal(classMeta(key).title,'Criterios para elegir estudios, relaciones y compromisos');
  assert.deepEqual(classMeta(key).exact,[]);assert.deepEqual(new Set(linkedLessons(key)),new Set(lessons.keys()));
  assert.deepEqual(new Set(recordingFilmLessons(key)),new Set(lessons.keys()));
  assert(isOriginalClockEditorialPreview(r046Film));assert.match(sourceWatchCoverageLabel(r046Film,true,'es'),/tiempos aproximados/);
  assert.match(sourceWatchCoverageLabel(r046Film,true,'en'),/approximate timings/);
});

test('12 exact existing lesson scenes and 11 reused applications; all 8 visual paths pre-existing',()=>{
  const rows=compile();
  assert.equal(rows.filter(r=>r.type==='mapped').length,12);
  assert.deepEqual(rows.filter(r=>!!r.application).map(r=>r.id),applications);
  assert.equal(new Set(Object.values(r046ApprovedVisualPaths)).size,8);
  for(const row of rows){
    assert.equal(row.scene.explanatory?.url||row.scene.image?.url,r046ApprovedVisualPaths[row.id],row.id);
    assert.equal(row.scene.figure,null); assert.equal(row.scene.diagram,null); assert.equal(row.scene.body,'');
    assert.deepEqual(row.scene.cues,[]);assert.equal(recordingVisualAt(row,0).hold,true);assert.equal(recordingVisualAt(row,0).highlight,undefined);
  }
  assert.equal(rows.find(r=>r.id==='R046.P04').scene.image.url,'/visuals/gemini/A16-S02-I01.webp');
});

test('existing concept parent controls the application, rather than duplicating its lesson or standalone clip',()=>{
  const all=compile();
  const counts=new Map();
  for(const r of all.filter(x=>x.application)){
    const {lesson,ordinal}=r.application;
    assert.equal(r.key,lesson);assert.equal(r.scene.explanatory,explanatoryVisual(r.concept));
    const existing=lessonLedgerAdditions[lesson].filter(x=>x.concept===r.concept&&x.after===ordinal&&x.reviewedApplication);assert.equal(existing.length,1);
    counts.set(r.concept,(counts.get(r.concept)||0)+1);
    const fake={...existing[0],additionalOccurrences:[{source:key,beat:r.id,time:r.start,fullClassOnly:false}]};
    assert.deepEqual(verifiedApplicationOccurrences(fake),[]);
    assert(!verifiedApplicationOccurrences(existing[0]).some(o=>o.source===key));
  }
  assert.deepEqual([...counts],[['Native-38.v18',1],['R045.three-decision-filters',10]]);
  assert.equal([...lessons.keys()].flatMap(filmsForLesson).filter(x=>x.source===key).length,0);
});

test('all six holds keep continuous playback without private descriptions, scene list or coverage',()=>{
  const rows=compile();
  assert.deepEqual(rows.filter(r=>r.navigationHold).map(r=>r.id),held);
  for(const id of held){
    const r=rows.find(x=>x.id===id);
    assert.equal(r.type,'unreviewed');assert.equal(r.scene.heading,'Pasaje en revisión');assert.equal(r.key,key);
    assert.equal(r.concept,undefined);assert.equal(r.scene.image,null);assert.equal(r.scene.explanatory,null);
    assert.equal(intervalAt(rows,r.start+.01).id,id);
    assert(!navigationFor(rows,r.start-.5).next?.navigationHold);
    assert(!navigationFor(rows,r.start+4).previous?.navigationHold);
  }
  const source=readFileSync(new URL('../src/components/home/SourceWatch.jsx',import.meta.url),'utf8');
  assert(source.includes('row.navigationHold ? []'));
  assert(source.includes('if (row.navigationHold) return null'));
  assert(source.includes('!row.navigationHold && seekOriginal'));
  assert(source.includes("sourceKey==='EMU-L26-R046'&&(!filmAudit?.ok||(duration>0&&!r046MediaClockMatches(duration))||isEdited))return []"));
  assert(source.includes("sourceKey==='EMU-L26-R046'?original:overlayCourseRows"));
  assert.equal(source.match(/isOriginalClockEditorialPreview\(film\)/g).length,2);
});

test('exact canonical and foreign source guards block broad fallback and wrong visual attribution',()=>{
  const b=beat('R046.P08'), canon={heading:b.canonicalHeading};
  const good=r046VisualPackage(r046Film,b,canon);
  assert(good.matched);assert.deepEqual(good.application,{lesson:'A17',ordinal:7});
  for(const [f,x,c,language] of [
    [{...r046Film,sourceKey:'WRONG'},b,canon],
    [{...r046Film,duration:3036.9},b,canon],
    [{...r046Film,language:'en'},b,canon],
    [{...r046Film,alignmentStatus:'exact'},b,canon],
    [r046Film,b,canon,'en'],
    [r046Film,{...b,canonicalHeading:'wrong'},canon],
    [r046Film,{...b,lesson:'A16'},canon],
    [r046Film,{...b,ordinal:6},canon],
    [r046Film,{...b,start:b.start+.01},canon],
    [r046Film,{...b,end:b.end-.01},canon],
    [r046Film,{...b,title:'unapproved text'},canon],
    [r046Film,{...b,fullClassOnly:false},canon],
    [r046Film,{...b,concept:'R045.weighted-pros-cons'},canon],
    [r046Film,{...b,id:'R045.P22'},canon],
    [r046Film,{...b,labels:['wrong','labels']},canon],
    [r046Film,b,{heading:canon.heading.toLowerCase()}],
    [r046Film,b,null],
  ]){
    const v=r046VisualPackage(f,x,c,language);assert.equal(v.matched,false);
    assert.equal(v.explanatory,null);assert.equal(v.image,null);assert.equal(v.application,null);assert.equal(v.navigationHold,true);
    assert.equal(v.approvedTitle,'Pasaje en revisión');
  }
  assert(compile(r046Film,new Map()).every(r=>r.type==='unreviewed'&&!r.scene.explanatory&&!r.scene.image));
  const h=beat('R046.P11');assert.equal(r046VisualPackage(r046Film,{...h,title:'unapproved text',navigationHold:false},null).approvedTitle,'Pasaje en revisión');
});

test('the nine glossary anchors are full-class links outside opaque holds, not new definitions',()=>{
  const lex=JSON.parse(readFileSync(new URL('../public/torah-lexicon/entries.json',import.meta.url),'utf8'));
  assert.ok(lex.length>=228);assert.equal(new Set(lex.map(x=>x.id)).size,lex.length);
  const expected=[['moach',362.4],['emet-vesheker-decision',365.5],['lev',368.4],['tov-vara-decision',368.4],['kaved',377.01],['moil-eino-moil',379.99],['melech',409.45],['dimyon',867.08],['yetzer-hara',872.35]];
  const links=lex.flatMap(x=>x.links.filter(l=>l.href.includes('source='+key+'&t=')).map(l=>[x.id,l.href]));
  assert.equal(links.length,9);
  for(const [id,at] of expected){const item=lex.find(x=>x.id===id);
    assert(item.definition.en&&item.definition.es);assert(item.links.some(l=>l.href==='/?view=sources&source='+key+'&t='+at&&l.type==='recording'&&validLink(l.href)));
    assert(!intervalAt(compile(),at).navigationHold);
  }
});

test('related written sources render through native source panel without timed oral attribution',()=>{
  const refs=citationsForRecording(key);
  assert.deepEqual(refs.map(x=>x.id).sort(),['pirkei-derabbi-eliezer-13-2-rider','sforno-genesis-3-1-1-imagination']);
  for(const r of refs){
    assert(r.relatedReading&&r.parallel&&safeSource(r.url)&&r.he&&r.en&&r.es&&r.notes.en&&r.notes.es);
    assert(!Object.hasOwn(r,'at'));assert(!Object.hasOwn(r,'lessonKeys'));
    assert([...lessons.keys()].every(k=>!citationsForLesson(k).some(x=>x.id===r.id)));
  }
  assert.equal(torahMentions.filter(m=>m.sourceKey===key).length,0);
});
