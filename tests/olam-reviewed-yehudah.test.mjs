import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createVerseAwareOverlay} from '../src/lib/olam-reviewed-study/verse-aware-overlay.mjs';
import {isReviewedYehudahComment} from '../src/lib/olam-reviewed-study/yehudah-boundary.mjs';
const id='yehudah',load=f=>JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+f+'.json',import.meta.url))),{entries}=load(id);const scope=load('scope-yehudah');
const mk=rows=>createVerseAwareOverlay({scope,overlays:[{personaId:id,entries:rows}]});
test('Seven explicit anchored readings; nine retrospective/panel items cannot enter study',()=>{
 const model=mk(entries),accepted=entries.filter(x=>x.studyWindow);
 assert.deepEqual(accepted.map(x=>x.canonicalRef),["Sforno on Genesis 38:23:1", "Haamek Davar on Genesis 43:8:2", "Haamek Davar on Genesis 43:9:2", "Sforno on Genesis 44:18:2", "Sforno on Genesis 44:18:4", "Rashi on Genesis 46:28:1", "Sforno on Genesis 46:28:1"]);
 assert.deepEqual(model.select({id,mode:'character',purpose:'panel',wholeLife:true}).map(x=>x.id),entries.map(x=>x.id));
 for(const row of entries)for(const anchor of entries)for(const stage of [anchor.parshaIds[0],0]) {
  const q={id,mode:'character',stage,cursor:anchor.verseRef};const offered=model.offer(q,[row.id]);
  assert.deepEqual(offered.map(x=>x.id),(row.studyWindow&&stage===row.parshaIds[0]&&row.verseRef===anchor.verseRef)?[row.id]:[]);
  assert.deepEqual(model.offer({...q,mode:'mefaresh'},[row.id]),[]);
 }
 for (const [v,expected] of [['Genesis 44:18',[true,true,false]],['Genesis 46:28',[true,false,true]]]) {
   const group=entries.filter(x=>x.verseRef===v);
   assert.deepEqual(group.map(x=>Boolean(x.studyWindow)),expected);
   for (const x of group) {
    const q={id,mode:'character',stage:11,cursor:v};
    assert.deepEqual(model.offer(q,[x.id]).map(z=>z.id),x.studyWindow?[x.id]:[]);
    assert.deepEqual(model.offer({...q,id:'yosef'},[x.id]),[]);
   }
 }
});
test('Reject unreviewed identity, author, citation, speaker claim or broadened boundaries',()=>{
 for(const r of entries){assert(isReviewedYehudahComment(r));
  for(const delta of [{id:'yehudah-nonexistent'},{canonicalRef:'Judges 1:1'},{authorId:'ramban'},{parshaIds:[1]},{earliestVerseRef:'Numbers 1:1'},r.studyWindow?{studyWindow:{start:r.verseRef,end:'Deuteronomy 34:9'}}:{usePolicy:'display-and-attributed-context'}]){
   assert(!isReviewedYehudahComment({...r,...delta}));assert.throws(()=>mk(entries.map(s=>s===r?{...r,...delta}:s)));
  }
  if(r.studyWindow)assert.throws(()=>mk(entries.map(s=>s===r?{...r,sourceSpeaker:'moshe'}:s)));
 }
});
