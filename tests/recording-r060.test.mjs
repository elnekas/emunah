import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getRecordingFilm,validateRecordingFilm,compileRecordingFilm,filmsForLesson,verifiedApplicationOccurrences,recordingVisualAt} from '../src/lib/recording-first.js';
import {intervalAt,navigationFor} from '../src/lib/source-watch.js';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {classMeta} from '../src/data/source-library.js';
import {R060,r060ClockReady,r060CanSeek,r060CourseBinding,r060Duration} from '../src/data/recording-r060.js';
import calendar from '../data/courses/jewish-calendar/ledger.json' with { type:'json' };
const input=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const film=getRecordingFilm(R060), keys=['A01','A02','A14'];
const lessons=new Map(keys.map(k=>[k,{lesson_key:k,...Object.fromEntries(['en','es'].map(l=>['article_markdown_'+l,input('data/lessons/'+k+'_'+l+'.md')]))}]));
const compile=(f=film,m=lessons,lang='en')=>compileRecordingFilm(f,m,lang);
const rows=compile(),es=compile(film,lessons,'es');
test('R060: full, localized timeline attached to original only; authenticated clip lists unchanged',()=>{
  assert.equal(classMeta(R060).lang,'en');assert.deepEqual(classMeta(R060).exact,['A14']);
  assert(!Object.hasOwn(sourceEditPlayback,R060));assert.equal(film.duration,3318.954667);
  assert.deepEqual(validateRecordingFilm(film),{ok:true,errors:[],mapped:18,course:7,gaps:0,pending:12,context:24,noninstructional:0});
  for(const [l,table] of [['en',rows],['es',es]]){
    assert.equal(table.length,61);assert.equal(table.filter(r=>r.navigationHold).length,12);
    for(const [i,r] of table.entries()){
      assert.equal(r.start,i?table[i-1].end:0);assert(r.end>r.start);assert.equal(r.language,l);
      assert(r.fullClassOnly);assert.equal(r.offerExcerpt,false);assert(!r.scene.clip?.clip_url&&!r.application&&!r.scene.body);
      const path=r.scene.image?.url||r.scene.explanatory?.url||r.scene.diagram?.diagram_url;
      if(r.type==='mapped')assert(path.startsWith('/visuals/gemini/'));
      else if(r.type==='course')assert(path.startsWith('/visuals/courses/'));
      else assert(!path&&!r.concept&&!r.courseHref);
      if(r.navigationHold)assert.equal(r.scene.heading,l==='en'?'Class recording':'Grabación de clase');
      else assert.notEqual(rows[i].scene.heading,es[i].scene.heading);
    }
    assert.equal(table.at(-1).end,r060Duration);
  }
  for(const k of keys)assert(!filmsForLesson(k).some(r=>r.source===R060));
  for(const b of film.beats)assert.deepEqual(verifiedApplicationOccurrences({concept:b.concept,additionalOccurrences:[{source:R060,beat:b.id,time:b.start}]}),[]);
  const diagrams=new Set(rows.flatMap(r=>[r.scene.image?.url||r.scene.explanatory?.url||r.scene.diagram?.diagram_url].filter(Boolean)));assert.equal(diagrams.size,16);
});
test('R060: cross-course links bind actual chapters and assets, never start the other recording',()=>{
  const lessons=rows.filter(r=>r.type==='course');assert.equal(lessons.length,7);
  const cal2=lessons.filter(r=>r.scene.diagram.diagram_url.includes('two-clocks'));assert.equal(cal2.length,1);
  assert(cal2[0].courseHref.includes('#two-clocks'));assert.equal(lessons.filter(r=>r.scene.diagram.diagram_url.includes('light-outward')).length,2);
  for(const r of lessons){
    const b=film.beats.find(x=>x.id===r.id),a={type:'calendar',path:r.scene.diagram.diagram_url,courseBinding:b.courseBinding};
    assert.equal(r060CourseBinding(a,calendar)?.href,r.courseHref);
    for(const k of ['course','courseSourceId','conceptId','chapterId','diagramKey','link','url'])assert.equal(r060CourseBinding({...a,courseBinding:{...b.courseBinding,[k]:'wrong'}},calendar),null);
    assert.equal(recordingVisualAt(r,0).view,'diagram');assert(!r.lesson&&!r.scene.clip.clip_url);
  }
  const lesson=calendar.lessons.find(l=>l.number===6);assert.equal(lesson.source,R060);
  assert.deepEqual(lesson.chapters.map(c=>[c.id,c.start,c.end]),[['three-observances',326.28,374],['first-winter',486.94,537.52],['declaring-month',1355.5,1432.12],['light-outward',1766.62,1904.72],['inner-sanctuary',3059.48,3134.24]]);
});
test('R060: changed film, times, claimed assets, foreign source names and partial maps fail closed',()=>{
  for(const f of [
    {...film,sourceKey:'OTHER'}, {...film,language:'es'},{...film,duration:42},{...film,alignmentStatus:'exact'},
    {...film,beats:film.beats.slice(0,-1)}, {...film,beats:film.beats.toReversed()},
    ...['end','title','offerExcerpt','fullClassOnly','canonicalHeading','intruder'].map(k=>({...film,beats:film.beats.map((b,i)=>i===2?{...b,[k]:'foreign'}:b)})),
  ]){assert(!validateRecordingFilm(f).ok);assert.equal(compile(f),null);}
  const missing=compile(film,new Map());assert.equal(missing.filter(r=>r.type==='mapped').length,0);
  const changed=new Map(lessons);changed.set('A01',{...lessons.get('A01'),article_markdown_es:''});
  const guarded=compile(film,changed);for(const [i,b] of film.beats.entries())if(b.lesson==='A01'){assert(guarded[i].navigationHold);assert(!r060CanSeek(guarded,b.start,r060Duration,false,true));}
});
test('R060: boundaries, edited media, invalid metadata, private spans and full-episode scrubbing',()=>{
  assert(r060ClockReady(r060Duration+.25,false,true));assert(r060ClockReady(r060Duration-.25,false,true));
  for(const s of [0,NaN,Infinity,null,-1,r060Duration+.251,r060Duration-.251])assert(!r060ClockReady(s,false,true));
  const seek=(t,ss=r060Duration,edited=false,ok=true)=>r060CanSeek(rows,t,ss,edited,ok);
  for(const r of rows){
    for(const t of [r.start,(r.start+r.end)/2,r.end-.0001]){
      assert.equal(intervalAt(rows,t)?.id,r.id);assert.equal(seek(t),!r.navigationHold);
      assert.equal(seek(t,r060Duration,true),false);assert.equal(seek(t,r060Duration,false,false),false);
    }
    if(r.navigationHold){assert(!navigationFor(rows,r.start-.001).next?.navigationHold);assert(!navigationFor(rows,r.end+.001).previous?.navigationHold);}
  }
  for(const t of [null,NaN,Infinity,-1,r060Duration,r060Duration+1])assert(!seek(t));
});
test('R060: Library and course share route-aware UI language, not a translated audio asset',async()=>{
  const {studyLanguage,withStudyLanguage}=await import('../src/lib/study-navigation.js');
  for(const url of ['/?view=sources&source=EMU-L26-R060&t=1355.5&lang=es','/courses/jewish-calendar/kislev-chanukah?lang=es']){
    const u=new URL(url,'https://example.invalid');
    assert.equal(studyLanguage(u.search,u.hash),'es');
    const href=withStudyLanguage(rows.find(r=>r.type==='course').courseHref,'es');
    assert(href.includes('?lang=es#'));assert(!href.includes('audio'));
  }
  const native=input('src/components/home/SourceWatch.jsx');
  assert(native.includes('props.sourceKey===R060?<R060LocalizedWatch'));assert(native.includes('const {search,hash}=useLocation()'));assert(native.includes('Clase original · audio en inglés'));
});
