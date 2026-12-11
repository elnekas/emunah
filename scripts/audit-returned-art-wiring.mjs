import {readFile} from 'node:fs/promises';
import {hydrateLessonArticles} from '../src/lib/lesson-content.js';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {compileRecordingFilm} from '../src/lib/recording-first.js';
import {sourceIntervals} from '../src/lib/source-watch.js';
import {recordingFilms} from '../src/data/recording-first.js';
import {sourceWatchTiming} from '../src/data/source-watch-timing.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';
import {explanatoryVisual} from '../src/data/explanatory-visuals.js';
import {geminiCoursePlacements,geminiCourseArt} from '../src/data/gemini-course-assets.js';

const file=process.argv[2];
if(!file)throw new Error('Usage: node scripts/audit-returned-art-wiring.mjs public-lessons.json');
const raw=JSON.parse(await readFile(file,'utf8')).filter(n=>n.course_key==='emunah-main'&&n.publication_status==='published');
const lessons=new Map();
for(let i=0;i<raw.length;i+=5){
  for(const item of await Promise.all(raw.slice(i,i+5).map(hydrateLessonArticles))){
    if(item.article_error_en||item.article_error_es)throw new Error('Could not load both public articles: '+item.lesson_key);
    lessons.set(item.lesson_key,item);
  }
}
const languages=['en','es'];
const bad=[];
let canonical=0,portraits=0;
for(const [key,lesson] of lessons){
 for(const lang of languages){
  const scenes=buildWatchScenes(lesson,lang);
  for(const [slot,list] of [['diagram',geminiCoursePlacements],['art',geminiCourseArt]]){
   for(const [k,wanted] of Object.entries(list).filter(([k])=>k.startsWith(key+':'))){
    const ordinal=Number(k.split(':')[1]),scene=scenes[ordinal-1];
    const actual=slot==='diagram'?scene?.explanatory?.id:scene?.image?.url;
    const expected=slot==='diagram'?wanted.concept:wanted.url;
    if(actual!==expected)bad.push({slot,key,lang,ordinal,expected,actual:actual||null,heading:scene?.heading??null});
    else if(slot==='diagram')canonical++;
    else portraits++;
   }
  }
 }
}
const byRecording=Object.entries(recordingFilms).map(([source,raw])=>{
 const rows=compileRecordingFilm(raw,lessons)||[];
 const teaching=rows.filter(x=>['mapped','ledger-gap'].includes(x.type));
 return {source,teaching:teaching.length,
  withImportedDiagrams:teaching.filter(x=>x.scene.explanatory?.variant==='imported').length,
  withImportedArt:teaching.filter(x=>x.scene.image?.portrait).length,
  unreviewed:rows.filter(x=>x.type==='unreviewed').length,
  noImportedDiagram:teaching.filter(x=>x.scene.explanatory?.variant!=='imported').map(x=>({id:x.id,concept:x.concept,start:x.start,end:x.end,type:x.type}))};
});
const exact=Object.keys(sourceWatchTiming).filter(k=>!Object.hasOwn(recordingFilms,k)).flatMap(key=>sourceIntervals(key,lessons).filter(x=>x.level===3));
const applications=Object.values(lessonLedgerAdditions).flat();
console.log(JSON.stringify({summary:{localizedDiagrams:canonical,localizedPortraits:portraits,applicationDiagrams:applications.filter(x=>explanatoryVisual(x.concept)?.variant==='imported').length,
  importedDiagramsInDraftTimelines:byRecording.reduce((s,x)=>s+x.withImportedDiagrams,0),
  identifiedTeachingScenesInDraftTimelines:byRecording.reduce((s,x)=>s+x.teaching,0),
  importedDiagramsOnOtherExactPassages:exact.filter(x=>x.scene.explanatory?.variant==='imported').length,
  otherExactPassages:exact.length,matchMismatches:bad.length},
  mismatches:bad,byRecording,scope:'Configured placements only; counts do not imply independent timing, browser, or editorial review of every appearance.'},null,2));
if(bad.length)process.exitCode=1;
