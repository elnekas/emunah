import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sourceEditPlayback} from '../src/data/source-edit-playback.js';
import {citationsForRecording} from '../src/lib/torah-citations.js';
test('Tevet class art, excerpts, and sources match its published edit',()=>{
  const c=JSON.parse(fs.readFileSync(new URL('../data/courses/jewish-calendar/ledger.json',import.meta.url)));
  const l=c.lessons.find(x=>x.source==='CAL-R066');
  assert.equal(c.roadmap.find(x=>x.number===7).lesson,l.id);
  assert.equal(l.chapters.length,7);
  assert.equal(l.recordingTimeline.length,35);
  const e=sourceEditPlayback[l.source];
  const d=e.keptSpans.reduce((d,s)=>d+s.end-s.start,0);
  assert.ok(Math.abs(d-l.editedDuration)<.01);
  const inside=(a,b)=>e.keptSpans.some(s=>s.start<=a&&s.end>=b);
  const chapters=new Map(l.chapters.map(x=>[x.id,x]));
  let end=0;
  for(const x of l.recordingTimeline){assert.ok(chapters.has(x.chapter)&&x.start>=end&&inside(x.start,x.end));end=x.end;}
  for(const x of l.chapters){
    assert.ok(inside(x.start,x.end)&&x.clipUrl.endsWith('.mp3'));
    assert.ok(fs.existsSync(new URL('../public/visuals/courses/'+x.diagram+'.svg',import.meta.url)));
  }
  const refs=citationsForRecording(l.source);
  assert.equal(refs.length,4);
  for(const x of refs) if(Number.isFinite(x.at)) assert.ok(inside(x.at,x.at));
});
