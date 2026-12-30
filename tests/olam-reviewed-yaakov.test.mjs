import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {createVerseAwareOverlay} from '../src/lib/olam-reviewed-study/verse-aware-overlay.mjs';
import {isReviewedYaakovComment,hasYaakovStudyOwner} from '../src/lib/olam-reviewed-study/yaakov-boundary.mjs';
import {loadReviewedScope,supportsReviewedStudy} from '../src/lib/olam-reviewed-study/load-reviewed-scope.mjs';
import {readingRows,discussId,displayLocator} from '../src/components/olam-katan/reviewed-reading-model.mjs';
import * as N from '../src/lib/olam-katan-ledger-citations.js';
const id='yaakov',read=f=>JSON.parse(readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+f+'.json',import.meta.url))),{entries}=read(id),scope=read('scope-yaakov'),eligible=entries.filter(r=>r.studyWindow);
const mk=rows=>createVerseAwareOverlay({scope,overlays:[{personaId:id,entries:rows}]});
const register=['ledger-source-citations','ledger-source-citations-ancestral','ledger-source-citations-moshe','ledger-source-citations-teachers'];
const seeds=N.mergeLedgerSources(register.map(f=>JSON.parse(readFileSync(new URL('../public/olam-katan/'+f+'.json',import.meta.url)))));
const sha=t=>createHash('sha256').update(t).digest('hex');
test('All 30 exact licensed Yaakov readings, no invented provenance, and one individual identity only',()=>{
 assert.deepEqual(eligible.map(r=>r.canonicalRef),['Rashi on Genesis 28:15:1','Rashi on Genesis 28:16:1','Sforno on Genesis 28:17:1','Rashi on Genesis 32:29:2','Rashi on Genesis 48:14:1','Ibn Ezra on Genesis 48:14:1','Sforno on Genesis 48:15:3','Sforno on Genesis 48:15:4','Rashi on Genesis 48:16:1','Rashi on Genesis 48:19:1']);
 assert.equal(entries.length,30);assert.equal(new Set(entries.map(s=>s.canonicalRef)).size,30);assert.equal(entries.filter(e=>e.license==='CC0').length,15);assert.equal(entries.filter(e=>e.license==='Public Domain').length,15);
 assert.deepEqual([7,8,12].map(i=>entries.filter(e=>e.parshaIds[0]===i).length),[7,12,11]);assert.equal(new Set(entries.map(e=>e.authorId)).size,5);
 for(const r of entries){
   assert(isReviewedYaakovComment(r));assert.deepEqual(r.personaIds,[id]);assert.equal(sha(r.hebrew),r.origin.textSha256);
   assert.equal(r.origin.reviewedOverlaySha256,'ccd8f8cc5a089e036c81aa4989f00ea3bef1531ed571757e7c7b8dc38d94e65f');assert.match(r.origin.editionExportSha256,/^[a-f0-9]{64}$/);
   assert.equal(r.url,'https://www.sefaria.org/'+r.ref.replaceAll(' ','_').replace(/_(\d+):/,(m,a)=>'.'+a+'.').replaceAll(':','.'));
   assert.equal(r.evidenceRole,'attributed-interpretation');assert.equal(r.verseRef,r.earliestVerseRef);
 }
 const who={id,name:'Yaakov',isIndividual:true,archetypeId:'yaakov-esav'};for(const s of ['yaakov','Yaakov','YAAKOV'])assert(hasYaakovStudyOwner(who,s));
 for(const s of [null,'','Israel','Yisrael','yaakov-esav','esav','Yaakov ','Yaakov Avinu','יעקב','יוסף',{}])assert.equal(hasYaakovStudyOwner(who,s),false);
 for(const delta of [{name:'Israel'},{archetypeId:'tribes'},{isIndividual:false}])assert.equal(hasYaakovStudyOwner({...who,...delta},id),false);
 for(const prior of ['noach','rachel','yosef','rashi'])assert(hasYaakovStudyOwner({...who,id:prior},null));
});
test('Reviewed scope permits only exact same-verse pin for eligible individual readings',()=>{
 const model=mk(entries),ranks=entries.map(x=>x.id);assert.equal(model.select({id,mode:'character',purpose:'panel',wholeLife:true}).length,30);
 for(const e of entries)for(const stage of [0,...scope.stageRanges.map(s=>s.stage)])for(const cursor of [null,'Genesis 35:10',...scope.knownCanonicalCursors]){
  const p={id,mode:'character',stage,cursor};
  assert.deepEqual(model.offer(p,[e.id]).map(r=>r.id),e.studyWindow&&stage===e.parshaIds[0]&&cursor===e.verseRef?[e.id]:[]);
 }
 for(const row of eligible){
  const p={id,mode:'character',stage:row.parshaIds[0],cursor:row.verseRef};for(const wrong of ['esav','israel','yosef','noach','yaakov-esav'])assert.deepEqual(model.offer({...p,id:wrong},ranks),[]);
  assert.deepEqual(model.offer({...p,mode:'mefaresh'},ranks),[]);
 }
 for(const e of entries){for(const delta of [{id:'yaakov-forged'},{personaIds:['esav']},{authorId:'rashi-or-other'},{canonicalRef:'Genesis 1:1'},{parshaIds:[3]},{earliestVerseRef:'Genesis 49:33'},e.studyWindow?{studyWindow:{start:e.verseRef,end:'Genesis 49:33'}}:{usePolicy:'display-and-attributed-context'}]){assert(!isReviewedYaakovComment({...e,...delta}));assert.throws(()=>mk(entries.map(r=>r===e?{...e,...delta}:r)))}}
});
test('All 90 trilingual selections: browse is local, only chosen authorized source reaches pinned role, normal turns unchanged',async()=>{
 const trace=[];globalThis.fetch=async(p,o)=>{assert.equal(o.mode,'same-origin');assert.equal(o.credentials,'omit');trace.push(p);return new Response(readFileSync(new URL('../public'+p,import.meta.url)))};
 assert.equal(supportsReviewedStudy('scope-yaakov'),false);
 for(const lang of ['en','es','he']){
  const h=await loadReviewedScope(id,N), k={}, role={id,mode:'character',lang,individual:true,explicitSelection:true,parshaId:7}; let epoch=h.enterHost(k,role);
  const rows=h.browseLife(epoch);assert.equal(readingRows(rows,id,true).length,30);assert.equal(readingRows(rows,'israel',true).length,0);assert.equal(readingRows(rows,id,false).length,0);
  const general={grounding:'<grounding_context>\n{}\n</grounding_context>',message:'What can I learn from your life?',sources:N.selectLedgerSources(seeds,{figure:{id},mode:'character',parsha:{id:7},question:'What can I learn?'})}; const normal=h.begin(epoch); assert(h.bind(normal,'original'));const orig=N.wrapLedgerCitationTurn(general)??general.message;
  assert.equal(h.prepare(normal,general,orig).payload,orig);assert(h.finish(normal));
  for(const r of rows){
   if(r.authorId==='ibn-ezra'&&lang==='he')assert.match(displayLocator(r,lang),/^אבן עזרא על בראשית /);
   const selected=h.chooseStudy(epoch,r.id);
   if(!r.studyWindow){assert.equal(selected,null);assert.equal(discussId(rows,r.id,false,''),null);continue}
   assert(selected);assert.equal(selected.selection.cursor,r.verseRef);
   const req=h.begin(selected);assert(h.bind(req,'test-'+r.id));
   const args={...general,message:'Explain this passage',sources:N.selectLedgerSources(seeds,{figure:{id},mode:'character',parsha:{id:r.parshaIds[0]},question:r.canonicalRef})};
   const got=h.prepare(req,args,N.wrapLedgerCitationTurn(args)??args.message);assert.equal(got.status,'reviewed-additions',r.ref);assert.deepEqual(got.added.map(x=>x.id),[r.id]);assert(got.payload.includes('attributed-interpretation'));assert(h.commit(req,'test-'+r.id,got));
   const other=rows.find(s=>s.usePolicy==='source-panel-only');
   const msgs=[{role:'user',content:got.payload},{role:'assistant',content:'A source. [[OK_SRC:'+r.id+']] [[OK_SRC:'+other.id+']]'}];assert.deepEqual(h.annotate(selected,'test-'+r.id,msgs,args.sources)[1].ledgerSources.map(x=>x.id),[r.id]);assert(h.finish(req));epoch=h.returnNative(selected);
   assert.equal(h.annotate(selected,'test-'+r.id,msgs,args.sources),null);
  }h.close(epoch);
 }
 assert.deepEqual(trace,Array(3).fill(['/olam-katan/reviewed-study-v1/scope-yaakov.json','/olam-katan/reviewed-study-v1/yaakov.json']).flat());
});
