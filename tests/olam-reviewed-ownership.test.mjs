import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {loadReviewedScope} from '../src/lib/olam-reviewed-study/load-reviewed-scope.mjs';
import {createStudyTransport} from '../src/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import * as N from '../src/lib/olam-katan-ledger-citations.js';
globalThis.fetch=async path=>new Response(fs.readFileSync(new URL('../public'+path,import.meta.url)));
async function init(override={}){
 const scope=await loadReviewedScope('rachel',N),identity={id:'rachel',name:'Rachel',mode:'character',individual:true,explicitSelection:true,lang:'en',parshaId:7};
 const e=scope.enterHost({},identity),sel=scope.browseLife(e).find(x=>x.usePolicy==='display-and-attributed-context');const epoch=scope.chooseStudy(e,sel.id);
 let s={},ev,adds=0,created,rec=null,question=null;
 const api={auth:{me:async()=>({id:'user1'})},agents:{
 createConversation:async arg=>(created={...arg,id:'C',created_by_id:'user1',messages:[],...override}),
 addMessage:async(c,m)=>{adds++;question={...m,id:'U'+adds}},getConversation:async()=>({...created,messages:[question]}),subscribeToConversation:(i,fn)=>{ev=fn;return()=>{}}
 }};
 const tr=createStudyTransport({scope,epoch,identity,accountId:'user1',api,grounding:'<grounding_context>\n{}\n</grounding_context>',wrap:N.wrapLedgerCitationTurn,onState:d=>s={...s,...d}});
 return {sourceId:sel.id,get s(){return s},get adds(){return adds},start:()=>tr.send('Please explain'),snap:(parts,over)=>ev({...created,...over,messages:[question,...parts]}),close:()=>tr.close()};
}
test('refs remain inaccessible to a mismatched conversation owner',async()=>{const h=await init({created_by_id:'user2'});await h.start();assert.equal(h.adds,0);h.close()});
test('owner cannot accidentally bind a different native agent',async()=>{const h=await init({agent_name:'other'});await h.start();assert.equal(h.adds,0);h.close()});
test('hidden assistant message is never user-visible',async()=>{const h=await init();await h.start();assert.equal(h.adds,1);h.snap([{role:'assistant',id:'M1',hidden:true,content:'HIDDEN-WITNESS'}]);assert(!h.s.messages.some(m=>m.content?.includes('HIDDEN-WITNESS')));h.close()});
test('wrong owner callback cannot render any visible message',async()=>{const h=await init();await h.start();h.snap([{role:'assistant',id:'M1',content:'WRONG-OWNER'}],{created_by_id:'user2'});assert(!h.s.messages.some(m=>m.content?.includes('WRONG-OWNER')));h.close()});
test('incomplete tool-call commentary is not a completed answer',async()=>{const h=await init();await h.start();h.snap([{role:'assistant',id:'M1',tool_calls:[{id:'T',status:'running'}],content:"I'll check"}]);assert.equal(h.s.pending,true);h.close()});

test('positive rendered reply and attribution without raw markers, then open for follow-up',async()=>{const h=await init();await h.start();assert.equal(h.adds,1);h.snap([{role:'assistant',id:'M1',additional_message_params:{finish_reason:'stop'},content:'A finished answer. [[OK_SRC:'+h.sourceId+']]'}]);assert.equal(h.s.messages.at(-1).content,'A finished answer.');assert.deepEqual(h.s.messages.at(-1).ledgerSources.map(x=>x.id),[h.sourceId]);assert.equal(h.s.pending,false);h.close()});
test('progressive visible reply shown without treating a text fragment as final',async()=>{const h=await init();await h.start();assert.equal(h.adds,1);h.snap([{role:'assistant',id:'M1',content:'An answer…'}]);assert.equal(h.s.messages.at(-1).content,'An answer…');assert.equal(h.s.pending,true);h.close()});
