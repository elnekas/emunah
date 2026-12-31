import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {naturalVoicePolicy as p,parseNaturalRequest,currentOwnedReply,voicePayload,sha256,parseCreditUnits,isWav,boundedBytes} from '../base44/shared/naturalVoicePolicy.ts';
import {naturalVoiceProse} from '../src/lib/olam-natural-voice-prose.mjs';
import {freshNaturalBudget,reserveNaturalBudget,settleNaturalBudget} from '../base44/shared/naturalVoiceBudget.ts';
const file=p=>new URL('../'+p,import.meta.url),read=p=>fs.readFileSync(file(p),'utf8');
const wav=()=>{
 const b=new Uint8Array(46),d=new DataView(b.buffer),label=(i,s)=>b.set([...s].map(c=>c.charCodeAt(0)),i);
 label(0,'RIFF');d.setUint32(4,38,true);label(8,'WAVE');label(12,'fmt ');d.setUint32(16,16,true);
 d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,24000,true);d.setUint32(28,48000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);
 label(36,'data');d.setUint32(40,2,true);return b;
};
const plain='A synthetic answer. שלום';
const raw='**A synthetic answer.** [[OK_SRC:sample-source]] שלום [[OK_EVID:sample|מקור בדיקה]]';
const user='signedInUser';
const conversation=()=>({id:'conv1',created_by_id:user,app_id:p.appId,agent_name:p.agentName,metadata:{mode:'character'},messages:[{id:'q',role:'user',content:'Synthetic private question; NEVER send me.'},{id:'reply1',role:'assistant',content:raw}]});
const request=async(over={})=>({conversationId:'conv1',messageId:'reply1',language:'he',profileId:'kore',nonce:'nonce1',consentRevision:p.revision,digest:await sha256(plain),...over});
const arg=async(over={})=>({leaseId:crypto.randomUUID(),userHash:await sha256('user'),nonceHash:await sha256('nonce'),replyHash:await sha256('reply'),chars:35,...over});
test('server and browser prose policy match; exact Markdown prose and invisible citations only',()=>{
 assert.equal(read('base44/shared/naturalVoiceProse.ts'),read('src/lib/olam-natural-voice-prose.mjs'));
 assert.equal(naturalVoiceProse(raw),plain);
 assert.equal(naturalVoiceProse('## Header\n\n1. **Hello**\n- [source](https://example.com)'), 'Header Hello source');
 for(const t of ['<grounding_context>private</grounding_context>','[[OK_EVID:unfinished','```hidden```','[x](unknown)'])assert.equal(naturalVoiceProse(t),null,t);
});
test('owned current assistant and pinned provider only; invalid caller payload rejected',async()=>{
 const r=await request();assert(parseNaturalRequest(r));
 assert.equal(parseNaturalRequest({...r,text:'injection'}),null);
 assert.equal(parseNaturalRequest({...r,profileId:'automatic'}),null);
 assert.equal(parseNaturalRequest({...r,consentRevision:'previous'}),null);
 assert.equal(currentOwnedReply(conversation(),user,r,naturalVoiceProse).text,plain);
 assert.equal(currentOwnedReply({...conversation(),created_by_id:'other'},user,r,naturalVoiceProse),null);
 for(const x of [{role:'system'},{hidden:true},{tool_calls:[{}]},{reasoning:{start_date:'now'}},{id:'stale'},{content:'x'.repeat(701)}]){
   const c=conversation();Object.assign(c.messages[1],x);assert.equal(currentOwnedReply(c,user,r,naturalVoiceProse),null);
 }
 assert.deepEqual(voicePayload('charon',plain,false),{model:'gemini_3_8_flash_tts',voice:'Charon',response_format:'wav',input:plain});
 assert.equal(voicePayload('automatic',plain),null);
 assert.equal(parseCreditUnits('1.23456'),1235);
 for(const v of [undefined,null,'','NaN','-1','1 credit','0'])assert.equal(parseCreditUnits(v),null);
 assert(isWav(wav()));assert(!isWav(new Uint8Array(46)));
 await assert.rejects(()=>boundedBytes(new Response(new Uint8Array(17)).body,16,null));
});
test('75-credit reservation, one flight, durable replay, charged settlement and halt on ambiguity',async()=>{
 const a=await arg(),b=await arg({nonceHash:await sha256('n2'),replyHash:await sha256('r2')});
 const s=reserveNaturalBudget(freshNaturalBudget(),a,1000);assert(s.ok);
 assert.equal(s.state.active.upper,75000);assert.equal(reserveNaturalBudget(s.state,b,2000).reason,'voice_busy');
 const done=settleNaturalBudget(s.state,{leaseId:a.leaseId,kind:'charged',units:2200});assert.equal(done.state.spent,2200);
 assert.equal(reserveNaturalBudget(done.state,a,10000).reason,'voice_already_requested');
 assert.equal(reserveNaturalBudget(done.state,b,1001).reason,'voice_rate');
 const next=reserveNaturalBudget(done.state,b,10000);assert(next.ok);
 const unknown=settleNaturalBudget(next.state,{leaseId:b.leaseId,kind:'ambiguous'});assert.equal(unknown.state.spent,77200);assert(unknown.state.halted);
 const third=await arg();assert.equal(reserveNaturalBudget(unknown.state,third,50000).reason,'budget_paused');
 assert.equal(reserveNaturalBudget({...done.state,spent:25001},b,50000).reason,'budget_paused');
 const over=settleNaturalBudget(s.state,{leaseId:a.leaseId,kind:'charged',units:76000});assert(over.state.halted);
});
function moduleWithStubs(pth,replacements){
 let s=read(pth);
 for(const [old,newText] of replacements){assert(s.includes(old),old);s=s.replace(old,newText);}
 return import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
}
test('actual quota actor service identity + concurrent check/persist + no grant on storage rejection',async()=>{
 let stored,fail=false,calls=0;
 globalThis.__noVoicePaidTestActorBase=class {
  constructor(){this.storage={get:async()=>stored,put:async(_key,value)=>{calls++;await new Promise(r=>setTimeout(r,4));if(fail)throw Error('synthetic storage failure');stored=structuredClone(value);}};}
 };
 globalThis.__noVoicePaidTestActorError=class extends Error{constructor(status,msg){super(msg);this.status=status;}};
 const {default:Actor}=await moduleWithStubs('base44/actors/NaturalVoiceBudget/entry.ts',[
  ["import {Actor,ActorError} from 'base44:runtime/actors';","const Actor=globalThis.__noVoicePaidTestActorBase,ActorError=globalThis.__noVoicePaidTestActorError;"],
  ["'../../shared/naturalVoiceBudget.ts'","'"+file('base44/shared/naturalVoiceBudget.ts').href+"'"],
  ["'../../shared/naturalVoicePolicy.ts'","'"+file('base44/shared/naturalVoicePolicy.ts').href+"'"]
 ]);
 const a=await arg(),b=await arg({nonceHash:await sha256('nonce2'),replyHash:await sha256('reply2')});
 const actor=new Actor();await actor.handleStart();
 assert.equal((await actor.status({},{identity:{type:'service'}})).available,true);
 await assert.rejects(actor.status({},{identity:{type:'authenticated'}}),{status:403});
 await assert.rejects(actor.reserve(a,{identity:{type:'authenticated',userId:'any'}}),{status:403});
 const x=await Promise.all([actor.reserve(a,{identity:{type:'service'}}),actor.reserve(b,{identity:{type:'service'}})]);
 assert.equal(x.filter(r=>r.ok).length,1);assert.equal(calls,1);assert.equal(stored.active.leaseId,a.leaseId);
 assert.equal((await actor.status({},{identity:{type:'service'}})).available,false);
 const reopened=new Actor();await reopened.handleStart();assert.equal((await reopened.reserve(b,{identity:{type:'service'}})).reason,'voice_busy');
 assert((await reopened.settle({leaseId:a.leaseId,kind:'charged',units:1500},{identity:{type:'service'}})).ok);
 assert.equal(stored.spent,1500);
 assert.equal((await reopened.reserve(a,{identity:{type:'service'}})).reason,'voice_already_requested');
 const c=await arg({userHash:await sha256('other'),nonceHash:await sha256('n3'),replyHash:await sha256('r3')});fail=true;
 assert.equal((await reopened.reserve(c,{identity:{type:'service'}})).ok,false);
 assert.equal((await reopened.reserve(c,{identity:{type:'service'}})).ok,false);
});
test('actual request handler mocked through user-only SDK and fake gateway: verify, reserve, estimate, verify again, charge, return bytes',async()=>{
 const {default:handler}=await moduleWithStubs('base44/functions/naturalDialogueVoice/entry.ts',[
  ["import {createClientFromRequest} from 'npm:@base44/sdk@0.8.76';","const createClientFromRequest=(r)=>globalThis.__naturalVoiceTestClient(r);"],
  ["'../../shared/naturalVoiceProse.ts'","'"+file('base44/shared/naturalVoiceProse.ts').href+"'"],
  ["'../../shared/naturalVoicePolicy.ts'","'"+file('base44/shared/naturalVoicePolicy.ts').href+"'"],
  ['return fetch(c.baseURL','return globalThis.__naturalVoiceTestFetch(c.baseURL']
 ]);
 const origFetch=globalThis.__naturalVoiceTestFetch,origClient=globalThis.__naturalVoiceTestClient;
 const r=await request();
 const setup=(opts={})=>{
  let budget=freshNaturalBudget(),reads=0,paid=0;const calls=[],phases=[];
  globalThis.__naturalVoiceTestClient=()=>({
   auth:{me:async()=>opts.anon?null:{id:user}},
   agents:{getConversation:async()=>{reads++;phases.push('verify');const c=conversation();if(opts.other)c.created_by_id='wrong';if(opts.changed&&reads>1)c.messages[1].content='different';return c;}},
   asServiceRole:{
    actors:{NaturalVoiceBudget:room=>{assert.equal(room,p.room);return {status:async()=>({available:!opts.unavailable}),reserve:async(a)=>{phases.push('reserve');let v=reserveNaturalBudget(budget,a,1000);if(v.ok)budget=v.state;return {ok:v.ok,reason:v.reason}},settle:async(a)=>{phases.push('settle:'+a.kind);let v=settleNaturalBudget(budget,a);if(v.ok)budget=v.state;return {ok:v.ok}}}}},
    aiGateway:{connection:()=>({baseURL:'https://fake.invalid',token:'synthetic',headers:{}})}
   }
  });
  globalThis.__naturalVoiceTestFetch=async(url,init)=>{
   assert.equal(url,'https://fake.invalid/audio/speech');let body=JSON.parse(init.body);calls.push(body);
   if(body.dry_run){phases.push('estimate');return Response.json({dry_run:!opts.badEstimate,model:opts.wrongModel?'automatic':p.model,usage:{base44_credits:1.2}});}
   paid++;phases.push('paid');
   if(opts.timeout)throw Error('synthetic failure');
   return new Response(wav(),{headers:{'Content-Type':'audio/wav',...(opts.missingHeader?{}:{'x-base44-credits':'1.42'})}});
  };
  return {calls,phases,get budget(){return budget},get paid(){return paid}};
 };
 const invoke=body=>handler(new Request('https://fake.invalid/functions/naturalDialogueVoice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));
 try{
  let x=setup(),status=await handler(new Request('https://fake.invalid/functions/naturalDialogueVoice'));
  assert.deepEqual(await status.json(),{available:true});assert.equal(x.paid,0);assert.equal(x.calls.length,0);
  x=setup({anon:true});status=await handler(new Request('https://fake.invalid/functions/naturalDialogueVoice'));assert.equal(status.status,401);assert.equal(x.calls.length,0);
  x=setup({unavailable:true});status=await handler(new Request('https://fake.invalid/functions/naturalDialogueVoice'));assert.deepEqual(await status.json(),{available:false});assert.equal(x.calls.length,0);
  x=setup();let res=await invoke(r);
  assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'audio/wav');assert.match(res.headers.get('cache-control'),/no-store/);
  assert(isWav(new Uint8Array(await res.arrayBuffer())));assert.equal(x.budget.spent,1420);
  assert.deepEqual(x.phases,['verify','reserve','estimate','verify','paid','settle:charged']);
  assert.deepEqual(x.calls,[{model:p.model,voice:'Kore',response_format:'wav',input:plain,dry_run:true},{model:p.model,voice:'Kore',response_format:'wav',input:plain}]);
  for(const opts of [{anon:true},{other:true},{badEstimate:true},{wrongModel:true},{changed:true}]){
   x=setup(opts);res=await invoke(r);assert.notEqual(res.status,200);assert.equal(x.paid,0);assert.match(res.headers.get('cache-control'),/no-store/);
  }
  for(const opts of [{missingHeader:true},{timeout:true}]){
   x=setup(opts);res=await invoke(r);assert.notEqual(res.status,200);assert.equal(x.paid,1);assert.equal(x.budget.spent,75000);assert(x.budget.halted);
  }
 }finally{globalThis.__naturalVoiceTestFetch=origFetch;globalThis.__naturalVoiceTestClient=origClient;}
});
