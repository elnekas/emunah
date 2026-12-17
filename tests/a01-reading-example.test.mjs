import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readingExampleForSection } from '../src/data/lesson-reading-examples.js';
import { buildWatchScenes } from '../src/lib/lesson-watch.js';
import { recordingFilms } from '../src/data/recording-first.js';
import { splitArticle } from '../src/lib/article-parts.js';
import { getStructuredSections } from '../src/lib/lesson-content.js';
import { teachingSectionClips } from '../src/lib/section-audio.js';
import { withStudyLanguage } from '../src/lib/study-navigation.js';

const less = JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).find(l=>l.lesson_key === 'A01');

for (const lang of ['en','es']) test(`A01 §5 ${lang} class example leaves Watch, clip placement and original recording links intact`, () => {
  less['article_markdown_' + lang] = readFileSync(new URL('../data/lessons/A01_' + lang + '.md',import.meta.url),'utf8');
  const article = splitArticle(less['article_markdown_' + lang]);
  const all = article.sections.map((s,i)=>readingExampleForSection('A01',i+1,lang,s.heading));
  assert.deepEqual(all.flatMap((ex,i)=>ex?[i+1]:[]),[5]);
  const ex=all[4];
  const section=article.sections[4];
  assert.equal(readingExampleForSection('A01',5,lang,article.sections[1].heading),null);
  assert.equal(readingExampleForSection('A02',5,lang,section.heading),null);
  assert.equal(readingExampleForSection('A01',6,lang,section.heading),null);
  assert.match(ex.title, lang === 'es' ? /clase en español/ : /Spanish class/);
  assert.match(ex.note, lang === 'es' ? /aparte del audio/ : /separate from the lesson audio/);

  const exampleClip = {section_key:`A01#s5@${lang}`,label:'Existing clip sentinel'};
  const laterClip = {section_key:`A01#s6@${lang}`,label:'Following clip sentinel'};
  const index = new Map([exampleClip,laterClip].map(clip=>[clip.section_key,clip]));
  const heads=article.sections.map(s=>s.heading);
  const watch=buildWatchScenes(less,lang,index);
  const readingClips=teachingSectionClips(index,'A01',lang,getStructuredSections(less['section_visuals_'+lang]),heads);
  for (const [i,clip] of [[4,exampleClip],[5,laterClip]]) {
    assert.equal(watch[i].heading,heads[i]);
    assert.equal(readingClips[i],clip);
    assert.equal(watch[i].clip,clip);
  }
  assert.equal(watch.length,heads.length);
  assert.equal(watch[4].explanatory?.id,'A01-S05-D01');
  assert.equal(watch[4].body,section.body);
  assert.ok(!watch[4].body.includes(ex.text));
  assert.deepEqual(watch[4].cues,[]);

  assert.deepEqual(ex.links.map(x=>[x.source,x.beat,x.time]),[['T25','T25-B17',820.31],['T25','T25-B18',845.33]]);
  for (const link of ex.links) {
    const beat=recordingFilms[link.source].beats.find(b=>b.id===link.beat);
    assert.equal(beat.status,'mapped'); assert.equal(beat.lesson,'A01'); assert.equal(beat.ordinal,5);
    assert.ok(beat.start<=link.time && link.time<beat.end);
    const url=new URL(withStudyLanguage(link.href,lang),'https://example.test');
    assert.equal(url.searchParams.get('view'),'sources');
    assert.equal(url.searchParams.get('source'),link.source);
    assert.equal(Number(url.searchParams.get('t')),link.time);
    assert.equal(url.searchParams.get('lang'),lang === 'en' ? null : 'es');
  }
});
