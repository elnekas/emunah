import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
import {buildWatchScenes} from '../src/lib/lesson-watch.js';
import {sourceIntervals,intervalAt,navigationFor} from '../src/lib/source-watch.js';
import {recordingVisualAt} from '../src/lib/recording-first.js';
import {refineR059SpaceTime} from '../src/data/recording-r059-space-time.js';
const key='EMU-L26-R059';
const lessons=new Map(JSON.parse(readFileSync(new URL('../data/ledger/lessons.json',import.meta.url))).map(l=>{
 for(const lang of ['en','es'])l['article_markdown_'+lang]=readFileSync(new URL('../data/lessons/'+l.lesson_key+'_'+lang+'.md',import.meta.url),'utf8');return [l.lesson_key,l];
}));
const rows=sourceIntervals(key,lessons);
test('R059 framework scene uses the original recording, preserves other windows and follows a reverse seek',()=>{
 assert.equal(rows.length,5);
 const row=intervalAt(rows,1272.2); const v=row.scene.explanatory;
 assert.equal(v.id,'R059-SPACE-TIME'); assert.equal(row.start,1232.32); assert.equal(row.end,1293.58);
 assert.ok(Math.abs(row.scene.clip.duration_seconds-61.26)<1e-8);
 assert.equal(intervalAt(rows,1293.58),null); assert.equal(navigationFor(rows,1272.2).next.start,1682.94);
 for(const [at,id] of [[1233,'link'],[1272.2,'limit'],[1258.8,'grid'],[1293.5,'limit']]) assert.equal(v.labels[recordingVisualAt(row,at-row.start).highlight].id,id);
 assert.match(readFileSync(new URL('../public'+v.url,import.meta.url),'utf8'),/^<svg[^>]+viewBox="0 0 800 500"/);
 for(const lang of ['en','es'])assert.equal(buildWatchScenes(lessons.get('A05'),lang)[2].explanatory.id,'A05-S03-D01');
 const old={...row,type:'topic',end:1288.92};
 const competing={start:1291,end:1305}; assert.deepEqual(refineR059SpaceTime(key,[old,competing]),[old,competing]);
 const wrong={...old,language:'es'}; assert.deepEqual(refineR059SpaceTime(key,[wrong]),[wrong]);
});
