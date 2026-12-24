import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createVerseAwareOverlay} from '../src/lib/olam-reviewed-study/verse-aware-overlay.mjs';

const raw=id=>readFileSync(new URL('../public/olam-katan/reviewed-study-v1/'+id+'.json',import.meta.url));
const data=id=>JSON.parse(raw(id));
const legacy=['sarah','yitzchak','rivkah','rachel'],scope=data('scope');
const overlays=[...legacy,'leah','miriam'].map(personaId=>({personaId,...data(personaId)}));
const model=createVerseAwareOverlay({scope,overlays});
const q=(id,stage,cursor,purpose='generation')=>({mode:'character',id,stage,cursor,purpose});
const ids=rows=>rows.map(r=>r.id);
const source=(id,ref)=>data(id).entries.find(e=>e.canonicalRef===ref);
const ordinal=r=>{const m=/^(Genesis|Exodus|Numbers|Deuteronomy) (\d+):(\d+)$/.exec(r);if(!m)return null;return ['Genesis','Exodus',null,'Numbers','Deuteronomy'].indexOf(m[1])*1e6+Number(m[2])*1000+Number(m[3]);};

test('exact private four-profile result is invariant across all 11,224 old role/cursor/purpose decisions and newly known coordinates',()=>{
 const h=createHash('sha256');
 let count=0;
 for(const id of legacy)for(const cursor of scope.knownCanonicalCursors.filter(s=>s.startsWith('Genesis '))){
  const c=ordinal(cursor);const stage=scope.stageRanges.find(r=>ordinal(r.start)<=c&&ordinal(r.end)>=c).stage;
  for(const purpose of ['generation','panel']){
   const out=ids(model.select(q(id,stage,cursor,purpose)));
   h.update(JSON.stringify([id,cursor,stage,purpose,out])+'\n');count++;
  }
 }
 assert.equal(count,11224);
 // Computed independently against native-citation-stage/overlay BEFORE adding six.
 assert.equal(h.digest('hex'),'64657506ea90ce7e7dbb2c5cc0fea5333a4d0fc7a06be8e10c65c6d9a82c3188');
 for(const id of legacy)for(const purpose of ['generation','panel']){
  assert.deepEqual(model.select(q(id,7,'Genesis 30:19',purpose)),[]);
  assert.deepEqual(model.select(q(id,36,'Numbers 12:2',purpose)),[]);
 }
 for(const [id,stage,verse,ref] of [
  ['yitzchak',4,'Genesis 22:8','Rashi on Genesis 22:8:1'],
  ['rachel',7,'Genesis 30:22','Or HaChaim on Genesis 30:22:1']]){
   const e=source(id,ref),params=q(id,stage,verse);
   // If available only as a full pair, no budget is allowed to split it.
   assert.deepEqual(model.offer(params,[e.id],{maxEntries:1}),[]);
   const unlimited=model.offer(params,[e.id]);assert.equal(unlimited.length,2);
 }
});
test('scope sources, whole-life policy and zero auto-offer; missing verse cannot be invented',()=>{
 assert.equal(scope.stageRanges.length,17);assert.equal(scope.knownCanonicalCursors.length,1423);
 assert.deepEqual(scope.personaAdditionalCursors,{leah:['Genesis 30:19']});
 assert.equal(Object.values(scope.personaCursorWindows).flat().length,33);
 const out={};
 for(const {personaId:id,entries} of overlays){
  const token=model.enter({mode:'character',id,stage:7,cursor:null});
  assert.deepEqual(model.panel(token),[]);
  const rows=model.panel(token,{wholeLife:true});
  assert.deepEqual(model.offerTurn(model.beginTurn(token),ids(entries)),[]);
  assert.deepEqual(model.select({mode:'mefaresh',id,wholeLife:true,purpose:'panel'}),[]);
  out[id]=[entries.length,rows.length,rows.filter(e=>e.usePolicy==='display-and-attributed-context').length];
 }
 assert.deepEqual(out.leah,[12,12,4]);assert.deepEqual(out.miriam,[16,15,4]);
 assert.equal(Object.values(out).reduce((n,x)=>n+x[2],0),66);
 assert.equal(model.cursorValue(7,'Genesis 30:19'),null);
 assert.notEqual(model.cursorValue(7,'Genesis 30:19','leah'),null);
 const real=source('miriam','Rashi on Numbers 12:2:1');
 for(const [st,ref] of [[36,'Numbers 12'],[36,'Numbers 12:02'],[36,'Num 12:2'],[36,'Numbers 12:2\n'],[36,'Genesis 12:2'],[7,'Numbers 12:2'],['36','Numbers 12:2'],[36,'Numbers 12:2001'],[36,null],[36,{}],[36,'Numbers 12:9']]){
  assert.deepEqual(model.offer(q('miriam',st,ref),[real.id]),[]);
 }
 const withheld=source('miriam','Haamek Davar on Exodus 2:4:1'),whole={mode:'character',id:'miriam',wholeLife:true,purpose:'panel'};
 assert(!ids(model.select(whole)).includes(withheld.id));
 assert(!ids(model.select(q('miriam',13,withheld.verseRef,'panel'))).includes(withheld.id));
 assert.equal(model.offer({...whole,stage:13,cursor:withheld.verseRef},[withheld.id]).length,0);
});
test('new explicit study offers obey the actual same-stage episode boundaries, joint/retrospective sources remain read-only',()=>{
 for(const id of ['leah','miriam']){
  const rawEntries=data(id).entries;
  for(const cursor of [...scope.knownCanonicalCursors,...(scope.personaAdditionalCursors[id]||[])]){
   const cur=ordinal(cursor),stage=scope.stageRanges.find(r=>ordinal(r.start)<=cur&&ordinal(r.end)>=cur).stage;
   const inWindow=scope.personaCursorWindows[id].some(w=>w.stage===stage&&ordinal(w.start)<=cur&&ordinal(w.end)>=cur);
   for(const purpose of ['generation','panel']){
    const expected=rawEntries.filter(e=>inWindow&&e.parshaIds[0]===stage&&!e.crossIdentification&&!e.browseOnlyWholeLife&&ordinal(e.earliestVerseRef)<=cur&&
      (purpose==='panel'||(e.usePolicy==='display-and-attributed-context'&&(!scope.generationEndBefore[id]||cur<ordinal(scope.generationEndBefore[id])))));
    assert.deepEqual(ids(model.select(q(id,stage,cursor,purpose))),ids(expected));
   }
  }
  for(const e of rawEntries){
   const offered=model.offer(q(id,e.parshaIds[0],e.earliestVerseRef),[e.id]);
   assert.deepEqual(ids(offered),e.usePolicy==='display-and-attributed-context'?[e.id]:[]);
  }
 }
 const atEnd=model.select(q('miriam',39,'Numbers 20:1'));
 assert.deepEqual(atEnd,[]);
 const ex=source('miriam','Rashi on Exodus 15:20:2');
 assert.deepEqual(model.offer(q('miriam',36,'Numbers 12:4'),[ex.id]),[]);
 assert.equal(source('miriam','Rashi on Numbers 12:13:1').sourceSpeaker,'moshe');
});
test('a partial paired panel reading, generation from another speaker, or use of a whole-life-only source fails the build',()=>{
 const pairs=[['leah','Or HaChaim on Genesis 30:16:1'],['miriam','Haamek Davar on Deuteronomy 24:9:1']];
 for(const [id,ref] of pairs){
  const entries=data(id).entries.filter(x=>x.canonicalRef!==ref);
  assert.throws(()=>createVerseAwareOverlay({scope,overlays:[{personaId:id,entries}]}),/alternative/);
 }
 for(const ref of ['Rashi on Numbers 20:2:1','Rashi on Numbers 12:13:1','Haamek Davar on Exodus 2:4:1']){
  const d=data('miriam');d.entries.find(e=>e.canonicalRef===ref).usePolicy='display-and-attributed-context';
  assert.throws(()=>createVerseAwareOverlay({scope,overlays:[{personaId:'miriam',entries:d.entries}]}));
 }
});
