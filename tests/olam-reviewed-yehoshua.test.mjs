import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createVerseAwareOverlay} from '../src/lib/olam-reviewed-study/verse-aware-overlay.mjs';
import {isReviewedYehoshuaComment} from '../src/lib/olam-reviewed-study/yehoshua-boundary.mjs';
const id='yehoshua',load=f=>JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+f+'.json',import.meta.url))),{entries}=load(id);const scope=load('scope-yehoshua');
const mk=rows=>createVerseAwareOverlay({scope,overlays:[{personaId:id,entries:rows}]});
test('Only four attributed exact anchors can enter the private study; the seven whole-life-only items cannot',()=>{
 const model=mk(entries),accepted=entries.filter(x=>x.studyWindow);
 assert.deepEqual(accepted.map(x=>x.canonicalRef),['Sforno on Exodus 33:11:3','Haamek Davar on Numbers 27:18:2','Sforno on Numbers 27:20:1','Sforno on Deuteronomy 31:23:1']);
 assert.deepEqual(model.select({id,mode:'character',purpose:'panel',wholeLife:true}).map(x=>x.id),entries.map(x=>x.id));
 for(const row of entries)for(const anchor of entries)for(const stage of [anchor.parshaIds[0],0]) {
  const q={id,mode:'character',stage,cursor:anchor.verseRef};const offered=model.offer(q,[row.id]);
  assert.deepEqual(offered.map(x=>x.id),(row.studyWindow&&stage===row.parshaIds[0]&&row.verseRef===anchor.verseRef)?[row.id]:[]);
  assert.deepEqual(model.offer({...q,mode:'mefaresh'},[row.id]),[]);
 }
 const look=entries.find(x=>x.canonicalRef==='Sforno on Numbers 14:9:2');assert.match(look.voiceBoundary,/shared by Yehoshua and Kalev/);
});
test('Reject unreviewed identity, author, citation, speaker claim or broadened boundaries',()=>{
 for(const r of entries){assert(isReviewedYehoshuaComment(r));
  for(const delta of [{id:'yehoshua-nonexistent'},{canonicalRef:'Joshua 1:1'},{authorId:'ramban'},{parshaIds:[1]},{earliestVerseRef:'Numbers 1:1'},r.studyWindow?{studyWindow:{start:r.verseRef,end:'Deuteronomy 34:9'}}:{usePolicy:'display-and-attributed-context'}]){
   assert(!isReviewedYehoshuaComment({...r,...delta}));assert.throws(()=>mk(entries.map(s=>s===r?{...r,...delta}:s)));
  }
  if(r.studyWindow)assert.throws(()=>mk(entries.map(s=>s===r?{...r,sourceSpeaker:'moshe'}:s)));
 }
});
