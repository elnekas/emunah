import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createVerseAwareOverlay} from '../src/lib/olam-reviewed-study/verse-aware-overlay.mjs';
import {isReviewedNoachComment} from '../src/lib/olam-reviewed-study/noach-boundary.mjs';
const id='noach',load=f=>JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+f+'.json',import.meta.url))),{entries}=load(id);const scope=load('scope-noach');
const mk=rows=>createVerseAwareOverlay({scope,overlays:[{personaId:id,entries:rows}]});
test('Eight explicit Noach readings; 13 browse-only interpretations cannot enter the character dialogue',()=>{
 const model=mk(entries),accepted=entries.filter(x=>x.studyWindow);
 assert.deepEqual(accepted.map(x=>x.canonicalRef),["Rashi on Genesis 6:22:1", "Ramban on Genesis 6:22:1", "Rashi on Genesis 7:5:1", "Rashi on Genesis 8:8:2", "Sforno on Genesis 8:9:1", "Sforno on Genesis 8:13:2", "Haamek Davar on Genesis 8:14:1", "Sforno on Genesis 9:13:1"]);
 assert.deepEqual(model.select({id,mode:'character',purpose:'panel',wholeLife:true}).map(x=>x.id),entries.map(x=>x.id));
 for(const row of entries)for(const anchor of entries)for(const stage of [anchor.parshaIds[0],0]) {
  const q={id,mode:'character',stage,cursor:anchor.verseRef};const offered=model.offer(q,[row.id]);
  assert.deepEqual(offered.map(x=>x.id),(row.studyWindow&&stage===row.parshaIds[0]&&row.verseRef===anchor.verseRef)?[row.id]:[]);
  assert.deepEqual(model.offer({...q,mode:'mefaresh'},[row.id]),[]);
 }
 for (const [v,expected] of [['Genesis 8:9',[true,false,false]],['Genesis 9:13',[true,false]]]) {
   const group=entries.filter(x=>x.verseRef===v);
   assert.deepEqual(group.map(x=>Boolean(x.studyWindow)),expected);
   for (const x of group) {
    const q={id,mode:'character',stage:2,cursor:v};
    assert.deepEqual(model.offer(q,[x.id]).map(z=>z.id),x.studyWindow?[x.id]:[]);
    assert.deepEqual(model.offer({...q,id:'yosef'},[x.id]),[]);
   }
 }
});
test('Reject unreviewed identity, author, citation, speaker claim or broadened boundaries',()=>{
 for(const r of entries){assert(isReviewedNoachComment(r));
  for(const delta of [{id:'noach-nonexistent'},{canonicalRef:'Judges 1:1'},{authorId:'unreviewed'},{parshaIds:[55]},{earliestVerseRef:'Numbers 1:1'},r.studyWindow?{studyWindow:{start:r.verseRef,end:'Deuteronomy 34:9'}}:{usePolicy:'display-and-attributed-context'}]){
   assert(!isReviewedNoachComment({...r,...delta}));assert.throws(()=>mk(entries.map(s=>s===r?{...r,...delta}:s)));
  }
  if(r.studyWindow)assert.throws(()=>mk(entries.map(s=>s===r?{...r,sourceSpeaker:'moshe'}:s)));
 }
});

import {hasNoachStudyOwner} from '../src/lib/olam-reviewed-study/noach-boundary.mjs';
test('Selecting just the Ark must not unlock the Noach commentary shelf',()=>{
 const person={id:'noach',name:'Noach',archetypeId:'noach-tevah',isIndividual:true};
 for(const arg of ['',null,undefined,'ark','noach-tevah','junk','NOAH',false,{}])assert.equal(hasNoachStudyOwner(person,arg),false);
 for(const arg of ['noach','Noach'])assert.equal(hasNoachStudyOwner(person,arg),true);
 assert.equal(hasNoachStudyOwner({...person,isIndividual:false},'noach'),false);
 for(const old of ['rachel','sarah','yehudah','aharon','avraham'])for(const arg of ['',null,old])assert.equal(hasNoachStudyOwner({...person,id:old},arg),true);
});
