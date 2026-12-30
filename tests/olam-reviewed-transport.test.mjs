import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {loadReviewedScope} from '../src/lib/olam-reviewed-study/load-reviewed-scope.mjs';
import {createStudyTransport} from '../src/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import * as N from '../src/lib/olam-katan-ledger-citations.js';
globalThis.fetch=async path=>new Response(fs.readFileSync(new URL('../public'+path,import.meta.url)));
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
async function fixture(){
 const h=await loadReviewedScope('rachel',N),identity={mode:'character',id:'rachel',name:'Rachel',individual:true,explicitSelection:true,lang:'en',parshaId:1};
 const e=h.enterHost({},identity);const row=h.browseLife(e).find(r=>r.canonicalRef==='Or HaChaim on Genesis 30:22:1');
 const st=h.chooseStudy(e,row.id),m={adds:[],calls:[],account:'a',snap:null,change:null};
 const api={auth:{me:async()=>{m.calls.push('me');return {id:m.account};}},agents:{
 createConversation:async opts=>{m.calls.push('create');await m.createWait?.promise;return m.conv={id:'c',...opts,created_by_id:'a',messages:[]};},
 subscribeToConversation:(id,cb)=>{m.calls.push('subscribe');m.change=cb;return()=>m.calls.push('unsubscribe');},
 addMessage:async (conv,msg)=>{m.calls.push('add');m.adds.push({...msg,id:'U'+(m.adds.length+1)});if(m.uncertain)throw Error('connection');},
 getConversation:async()=>{m.calls.push('get');if(m.readWait)await m.readWait.promise;return {...m.conv,messages:m.read||[...m.adds]};}
 }};
 const s=createStudyTransport({scope:h,epoch:st,accountId:'a',api,identity,wrap:N.wrapLedgerCitationTurn,grounding:'<grounding_context>\n{"preferred_language":"Spanish"}\n</grounding_context>',onState:p=>{m.snap={...m.snap,...p};}});
 return {m,s,row,h,st};
}
test('ordinary acts never write; first explicit question commits exact chosen pair; unsupported citations excluded',async()=>{
 const {m,s,row}=await fixture();assert.deepEqual(m.calls,[]);assert(await s.send('Why?'));
 assert.deepEqual(m.calls,['me','create','subscribe','me','add','get']);assert.equal(m.adds.length,1);
 const ids=N.offeredLedgerIds(m.adds[0].content);assert.equal(ids.length,2);assert(ids.includes(row.id));
 assert(m.adds[0].content.includes('explicit-study-passage'));assert(m.adds[0].content.includes('Spanish'));
 const good={role:'assistant',id:'A1',content:'A reading [[OK_SRC:'+row.id+']] [[OK_SRC:rando-nope]]',additional_message_params:{finish_reason:'stop'}};
 m.change({...m.conv,messages:[m.adds[0],good]});assert.equal(m.snap.messages[1].content,'A reading');assert.deepEqual(m.snap.messages[1].ledgerSources.map(s=>s.id),[row.id]);
 assert.equal(m.snap.pending,false);s.close();assert(m.calls.includes('unsubscribe'));
});
test('close during create cannot subscribe, send, or update a replacement mount',async()=>{
 const {m,s}=await fixture();m.createWait=defer();const done=s.send('First');await new Promise(r=>setTimeout(r,0));assert(m.calls.includes('create'));s.close();const before=m.snap;m.createWait.resolve();assert(!await done);assert.equal(m.snap,before);assert.equal(m.adds.length,0);assert(!m.calls.includes('subscribe'));
});
test('changed account before dispatch closes without adding; one outstanding question',async()=>{
 const {m,s}=await fixture();m.createWait=defer();const done=s.send('First');await new Promise(r=>setTimeout(r,0));assert(!await s.send('Second'));m.account='b';m.createWait.resolve();assert(!await done);assert(m.snap.invalid);assert.deepEqual(m.adds,[]);assert(!await s.send('retry'));
});
test('only exact outgoing turns count; unmatched/reversed socket text, incomplete tools and token counts cannot unlock',async()=>{
 const {m,s}=await fixture();await s.send('Question');
 m.change({...m.conv,messages:[{...m.adds[0],content:'spoof'},{role:'assistant',id:'A1',content:'wrong'}]});assert(m.snap.pending);
 const stream={role:'assistant',id:'A1',content:'A partial answer',usage:{completion_tokens:5}};
 m.change({...m.conv,messages:[m.adds[0],stream]});assert(m.snap.pending);assert(!await s.send('Another'));
 m.change({...m.conv,messages:[m.adds[0],{...stream,content:'unrelated replacement',additional_message_params:{finish_reason:'stop'}}]});assert(m.snap.pending);assert(!m.snap.messages[1].content.includes('replacement'));
 m.change({...m.conv,messages:[m.adds[0],{...stream,tool_calls:[{status:'running'}],additional_message_params:{finish_reason:'stop'}}]});assert(m.snap.pending);
 m.change({...m.conv,messages:[m.adds[0],{...stream,content:'A partial answer, now complete.',additional_message_params:{finish_reason:'stop'}}]});assert(!m.snap.pending);s.close();
});
test('stale GET cannot replace newer subscription and manual refresh never resends',async()=>{
 const {m,s}=await fixture();m.readWait=defer();const pending=s.send('Question');await new Promise(r=>setTimeout(r,0));
 const full={role:'assistant',id:'A1',content:'It is complete.',additional_message_params:{finish_reason:'stop'}};
 m.change({...m.conv,messages:[m.adds[0],full]});m.readWait.resolve();await pending;
 assert.equal(m.snap.messages[1].content,'It is complete.');const n=m.adds.length;await s.refresh();assert.equal(m.adds.length,n);assert(!m.snap.pending);s.close();
});
test('uncertain submitted question cannot be automatically or manually re-sent; actual GET can reconcile it',async()=>{
 const {m,s}=await fixture();m.uncertain=true;assert(!await s.send('Explain'));assert(m.snap.failedAfterSend);assert(!await s.send('Explain'));assert.equal(m.adds.length,1);
 m.read=[m.adds[0],{role:'assistant',id:'A1',content:'Yes.',additional_message_params:{finish_reason:'stop'}}];
 assert(await s.refresh());assert.equal(m.adds.length,1);assert(!m.snap.failedAfterSend);assert(!m.snap.pending);s.close();
});
