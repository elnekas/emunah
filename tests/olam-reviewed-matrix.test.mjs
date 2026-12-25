import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadReviewedScope} from '../src/lib/olam-reviewed-study/load-reviewed-scope.mjs';
import {readingRows,discussId} from '../src/components/olam-katan/reviewed-reading-model.mjs';
import * as N from '../src/lib/olam-katan-ledger-citations.js';
const a=fs.readdirSync(new URL('../public/olam-katan/',import.meta.url)).filter(n=>n.startsWith('ledger-source-citations')).map(n=>JSON.parse(fs.readFileSync(new URL('../public/olam-katan/'+n,import.meta.url))));const entries=N.mergeLedgerSources(a);
globalThis.fetch=async path=>new Response(fs.readFileSync(new URL('../public'+path,import.meta.url)));
test('543 explicit passage and language combinations preserve role and attribution',async()=>{
let tests=0,blocked=0,added=0,fallback=[],roles=['rachel','sarah','yitzchak','rivkah','leah','miriam','aharon','yehoshua','yehudah','noach'];
for(const id of roles)for(const lang of ['en','es','he']){
 const h=await loadReviewedScope(id,N);
 const who={mode:'character',id,lang,individual:true,explicitSelection:true,parshaId:7},key={};
 let e=h.enterHost(key,who);
 const rows=h.browseLife(e);assert.equal(rows.length,readingRows(rows,id,true).length);assert.equal(0,readingRows(rows,id,false).length);
 for(const source of rows){
  ++tests;
  if(source.usePolicy==='source-panel-only'){assert.equal(discussId(rows,source.id,false,''),null);assert.equal(h.chooseStudy(e,source.id),null);++blocked;continue}
  let t=h.chooseStudy(e,source.id);assert(t);assert.equal(t.selection.cursor,source.earliestVerseRef);
  const req=h.begin(t);assert(h.bind(req,'TEST'));const figure={id};const args={grounding:'<grounding_context>\n{}\n</grounding_context>',message:'Please explain this passage',sources:N.selectLedgerSources(entries,{figure,mode:'character',parsha:{id:t.selection.stage},question:source.canonicalRef})};
  const p=h.prepare(req,args,N.wrapLedgerCitationTurn(args)??args.message);
  assert(p);if(p.status==='reviewed-additions'){
   assert(p.added.some(x=>x.id===source.id));++added;
   assert(!p.added.some(s=>s.personaIds.length!==1||s.personaIds[0]!==id||s.usePolicy!=='display-and-attributed-context'));
   assert(h.commit(req,'TEST',p));
   const other=rows.find(x=>x.usePolicy==='source-panel-only'); const ms=[{role:'user',content:p.payload},{role:'assistant',content:'A note [[OK_SRC:'+source.id+']] [[OK_SRC:'+other.id+']]'}];const got=h.annotate(t,'TEST',ms,args.sources);assert.deepEqual(got[1].ledgerSources.map(x=>x.id),[source.id]);
  }else fallback.push([id,lang,source.canonicalRef,p.status]);
  assert(h.finish(req));e=h.returnNative(t);
 }
}
console.log(JSON.stringify({tests,blocked,added,fallback},null,2)); assert.equal(fallback.length,0);

assert.deepEqual([tests,blocked,added],[543,267,276]);
});
