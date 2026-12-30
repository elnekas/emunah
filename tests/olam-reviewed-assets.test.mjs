import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
import * as native from '../src/lib/olam-katan-ledger-citations.js';
import {loadReviewedScope,supportsReviewedStudy} from '../src/lib/olam-reviewed-study/load-reviewed-scope.mjs';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const mock=(mutate)=>{let paths=[];globalThis.fetch=async (p,req)=>{assert.equal(req.mode,'same-origin');assert.equal(req.credentials,'omit');assert.equal(req.redirect,'error');assert.equal(req.referrerPolicy,'no-referrer');paths.push(p);let b=fs.readFileSync(new URL('../public'+p,import.meta.url));return new Response(mutate?mutate(b,p):b)};return paths};
test('one explicitly selected role loads two pinned local public data assets, no query or conversation',async()=>{
 const total=[];for(const [id,n] of Object.entries({yitzchak:21,rivkah:21,sarah:23,rachel:21,leah:12,miriam:15,aharon:20,yehoshua:11,yehudah:16,noach:21})){
 const paths=mock();const h=await loadReviewedScope(id,native);assert.deepEqual(paths,['/olam-katan/reviewed-study-v1/'+(['aharon','yehoshua','yehudah','noach'].includes(id)?'scope-'+id:'scope')+'.json','/olam-katan/reviewed-study-v1/'+id+'.json']);
 let e=h.enterHost({},{mode:'character',id,lang:'en',individual:true,explicitSelection:false});assert.equal(h.browseLife(e).length,0);
 e=h.enterHost({},{mode:'character',id,lang:'en',individual:true,explicitSelection:true});const rows=h.browseLife(e);assert.equal(rows.length,n);assert(rows.every(r=>r.personaIds.length===1&&r.personaIds[0]===id));total.push(...rows);h.close(e)}
 assert.equal(total.length,181);assert.equal(total.filter(x=>x.usePolicy==='display-and-attributed-context').length,92);});
test('reject unsupported role without fetching and do not accept arbitrary paths',async()=>{
 let paths=mock();for(const id of [null,'dinah','aaron','scope-aharon','scope-yehoshua','scope-yehudah','scope-noach','noach-tevah','ark','judah','joshua','__proto__','constructor','scope','rachel/../sarah','ramchal',42]){
 assert.equal(supportsReviewedStudy(id),false);await assert.rejects(loadReviewedScope(id,native));}
 assert.deepEqual(paths,[]);});
test('bad digest and abort fail before any source returned; retry succeeds',async()=>{
 mock((b,p)=>{if(p.endsWith('/rachel.json'))b[22]^=1;return b});await assert.rejects(loadReviewedScope('rachel',native),/digest mismatch/);
 mock();const sig=AbortSignal.abort();await assert.rejects(loadReviewedScope('rachel',native,{signal:sig})); assert(await loadReviewedScope('rachel',native));
});
