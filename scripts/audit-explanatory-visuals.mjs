import {readFile} from 'node:fs/promises';
import {recordingFilms} from '../src/data/recording-first.js';
import {explanatoryVisuals} from '../src/data/explanatory-visuals.js';
import {lessonLedgerAdditions} from '../src/data/lesson-ledger-additions.js';
import {recentClasses} from '../src/data/source-library.js';

// Pass a saved public LessonContent response; this audit never writes to the live app.
// Presence of a configured figure is not a content or legibility review.
const path=process.argv[2];
if (!path) throw new Error('Usage: node scripts/audit-explanatory-visuals.mjs public-lessons.json');
const lessons=JSON.parse(await readFile(path,'utf8')).filter(x=>x.course_key==='emunah-main' && x.publication_status==='published');
const lessonRows=lessons.map(l=>({key:l.lesson_key,locales:Object.fromEntries(['en','es'].map(lang=>{
 const value=l['section_visuals_'+lang];
 const sections=Array.isArray(value) ? value : value?.sections || [];
 return [lang,{overview:lang==='es'?!!l.diagram?.es:!!l.diagram,
   figures:sections.flatMap((s,i)=>s.figure && !(Array.isArray(s.figure.steps)&&!s.figure.steps.length) ? [{ordinal:i+1,heading:s.heading}] : [])}];
}))}));
const recordings=Object.entries(recordingFilms).map(([source,film])=>({source,
 teaching:film.beats.filter(b=>['mapped','ledger-gap'].includes(b.status)).length,
 unreviewed:film.beats.filter(b=>b.status==='unreviewed').length,
 explanatory:film.beats.filter(b=>Object.values(explanatoryVisuals).some(v=>v.source===source&&v.beat===b.id)).map(b=>b.id)}));
const applications=Object.values(lessonLedgerAdditions).flat();
const summary={
 lessonPages:lessonRows.length,localizedSectionFigures:lessonRows.reduce((n,l)=>n+l.locales.en.figures.length+l.locales.es.figures.length,0),
 localizedOverviewFigures:lessonRows.reduce((n,l)=>n+Number(l.locales.en.overview)+Number(l.locales.es.overview),0),
 lessonApplications:applications.length,applicationsWithNewExplanations:applications.filter(x=>Object.hasOwn(explanatoryVisuals,x.concept)).length,
 sourceCatalogueRows:39+recentClasses.length,sourceTimelinesWithAnEditorialDraft:recordings.length,
 identifiedTeachingScenesInDrafts:recordings.reduce((n,l)=>n+l.teaching,0),
 sourceScenesWithAuthoredExplanations:recordings.reduce((n,l)=>n+l.explanatory.length,0),
 caveat:'Localized variants are counted separately. Shared figures do not need separate redesigns solely because they appear in multiple players. Timed chapter titles, topic figures, and illustrations alone are not credited. This is an inventory, not a verdict on each legacy figure.',
};
console.log(JSON.stringify({summary,lessonRows,recordings},null,2));
