import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {loadTzadokEdition,hasTzadokStudyOwner,createSageScope} from '../src/lib/olam-reviewed-study/tzadok-scope.mjs';
import {createStudyTransport} from '../src/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import {wrapLedgerCitationTurn,offeredLedgerIds} from '../src/lib/olam-katan-ledger-citations.js';
const paths=[];globalThis.fetch=async (p,opts)=>{paths.push(p);assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');assert.equal(opts.mode,'same-origin');assert.equal(opts.referrerPolicy,'no-referrer');return new Response(fs.readFileSync(new URL('../public'+p,import.meta.url)));};
const ed=await loadTzadokEdition();const preset={author:'tzadok-hakohen-of-lublin',work:'resisei-layla'};
const person=Object.freeze({name:'Rabbi Tzadok',id:'rabbi-tzadok'}),accountId='test-owner';
function select(lang='en',chapter=1,paragraph=1,window=1){const reader=ed.newSession(),ticket=reader.enter({account:accountId,mode:'mefaresh',persona:person.id,session:'test'}),reading=reader.select(ticket,{...preset,chapter,paragraph,window}).reading;
const selected=createSageScope({reader,ticket,reading,lang,accountId});return {reader,ticket,reading,selected};}
test('only a named, officially resolved sage object from the actual hall may enable this separate mode',()=>{
 const c={mefarshim:[person]};assert(hasTzadokStudyOwner(c,'beit-midrash',person.id,person));
 for(const args of [[c,'character',person.id,person],[c,'beit-midrash','ramchal',person],[c,'beit-midrash',person.id,{...person}],[{},'beit-midrash',person.id,person]])assert(!hasTzadokStudyOwner(...args));
 assert.deepEqual(paths,['/olam-katan/resisei-study-v1/source-he.json','/olam-katan/resisei-study-v1/edition.json']);
});
test('bounded book navigation, partial or closing windows, late tickets and account forgery',()=>{
 const s=select();assert(s.selected);const x=select();assert.equal(createSageScope({...s,accountId:'imposter',lang:'en'}),null);
 assert.equal(createSageScope({reader:s.reader,ticket:x.ticket,reading:s.reading,accountId,lang:'en'}),null);
 const r=s.selected.scope.begin(s.selected.epoch);assert(r);s.reader.select(s.ticket,{...preset,chapter:2,paragraph:1});assert.equal(s.selected.scope.current(r),false);
 assert.equal(select('he',58,7).selected,null);
});
function service(lang){const {reading,selected}=select(lang),{scope,epoch}=selected;const x={calls:[],who:accountId};const api={auth:{me:async()=>({id:x.who})},agents:{
 createConversation:async q=>(x.calls.push('create'),x.conv={...q,id:'conversation',created_by_id:accountId,messages:[]}),
 addMessage:async (_,msg)=>{x.calls.push('add');(x.out||=[]).push({...msg,id:'u'+(x.out?.length||0)});},
 getConversation:async()=>({...x.conv,messages:x.out}),subscribeToConversation:(_,cb)=>{x.cb=cb;return ()=>{x.closed=true;};}}};
 x.transport=createStudyTransport({scope,epoch,accountId,api,identity:person,grounding:'',wrap:wrapLedgerCitationTurn,onState:s=>x.state={...x.state,...s}});return {x,reading};}
for(const lang of ['en','es','he'])test(lang+' explicit follow-up only receives the selected Hebrew window; verified phrase not naked citation label',async()=>{
 const {x,reading}=service(lang);assert.deepEqual(x.calls,[]);assert(await x.transport.send('Please explain'));assert.deepEqual(x.calls,['create','add']);
 assert.equal(x.conv.metadata.mode,'mefaresh');assert.equal(x.conv.metadata.study_window,1);assert.equal(x.conv.metadata.study_work,'resisei-layla');
 const p=x.out[0].content,ground=JSON.parse(p.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/u)[1]);
 assert.equal(ground.approved_source_shelf.length,1);assert.equal(ground.approved_source_shelf[0].hebrew,reading.text);assert.equal(ground.preferred_language,({en:'English',es:'Spanish',he:'Hebrew'})[lang]);
 assert.deepEqual(offeredLedgerIds(p),['resisei-1-1-w1']);const quote=reading.text.split(/\s+/u).slice(0,4).join(' ');
 const ans={id:'a',role:'assistant',content:'Reply. [[OK_SRC:resisei-1-1-w1]] [[RL_QUOTE:'+quote+']]',additional_message_params:{finish_reason:'stop'}};
 for(const bad of [{mode:'character'},{study_work:'ramchal'},{study_window:2},{study_source_id:'resisei-1-2-w1'},{reading_mode:'reviewed-study'}]){
  x.cb({...x.conv,metadata:{...x.conv.metadata,...bad},messages:[...x.out,ans]});assert(x.state.pending);assert.equal(x.state.messages.length,1);}
 x.cb({...x.conv,messages:[...x.out,ans]});assert.equal(x.state.pending,false);assert.equal(x.state.messages[1].content,'Reply.');assert.equal(x.state.messages[1].ledgerSources[0].hebrew,quote);
 assert(await x.transport.send('And now?'));assert.equal(x.out.length,2);assert.deepEqual(offeredLedgerIds(x.out[1].content),['resisei-1-1-w1']);
 const badAns={...ans,id:'a2',content:'Another idea. [[OK_SRC:resisei-1-1-w1]] [[RL_QUOTE:מילים בדויות לחלוטין]]'};
 x.cb({...x.conv,messages:[x.out[0],ans,x.out[1],badAns]});assert.equal(x.state.messages.at(-1).content,'Another idea.');assert.deepEqual(x.state.messages.at(-1).ledgerSources,[]);
 x.transport.close();const old=x.state;x.cb({...x.conv,messages:[...x.out,ans]});assert.equal(x.state,old);assert(x.closed);
});
test('owner change before first submission cannot create a study conversation',async()=>{
 const {x}=service('en');x.who='other';assert.equal(await x.transport.send('Question'),false);assert.deepEqual(x.calls,[]);assert(x.state.invalid);
});
test('unrelated absent/foreign author profile never accesses the Hebrew edition and does not silently choose the first work',()=>{
 const r=ed.newSession();assert.equal(r.enter({account:accountId,mode:'character',persona:'rabbi-tzadok',session:'x'}),null);
 const t=r.enter({account:accountId,mode:'mefaresh',persona:'rabbi-tzadok',session:'x'});assert.equal(r.select(t,{...preset,work:'Derech Hashem',chapter:1}).status,'choose-work');
 assert.equal(r.select(t,{...preset,chapter:59}).status,'invalid-reference');r.leave();assert.equal(r.select(t,{...preset,chapter:1}).status,'unavailable');
});
