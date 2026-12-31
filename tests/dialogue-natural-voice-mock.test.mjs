import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mockPlainReply,createDemoReserve,demonstrateVoiceRoute} from '../docs/olam-katan/natural-voice-contract.mock.mjs';
const digestText=plain=>createHash('sha256').update(plain).digest('hex');
const visible='A synthetic answer. שלום';
const profiles=[
 {id:'warm',available:true,provider:'fake',model:'fake-reviewed',voice:'warm-sample',languages:['en','es','he']},
 {id:'clear',available:true,provider:'fake',model:'fake-reviewed',voice:'clear-sample',languages:['en','es','he']}
];
function fixture(){
 const policy={enabled:true,owners:['owner'],consentRevision:'consented-synthetic-v1',profiles,maxChars:90,maxBytes:32,upperUnitsPerRequest:5,upperUnitsPerChar:1};
 const request={conversationId:'conv',messageId:'answer',digest:digestText(visible),profileId:'warm',language:'he',consentRevision:policy.consentRevision,nonce:'n1'};
 const conversation={id:'conv',created_by_id:'owner',agent_name:'olam_katan_dialogue',metadata:{mode:'character'},messages:[{id:'q',role:'user',content:'Synthetic question <never send>'},{id:'answer',role:'assistant',content:'A synthetic answer. [[OK_SRC:abc-123]] שלום [[OK_EVID:xyz|synthetic note]]'}]};
 const calls=[],base={caller:{id:'owner'},request,conversation,policy,digestText,day:'2030-01-01',
 reserve:createDemoReserve({dailyCalls:2,dailyChars:90,globalUnits:100}),
 synth:async payload=>{calls.push(payload);return {mime:'audio/wav',bytes:Uint8Array.of(1,2,3)}}
 };
 return {base,calls};
}
test('only visible text and server-approved voice settings reach injected speech port',async()=>{
 const {base,calls}=fixture(),r=await demonstrateVoiceRoute(base);
 assert.equal(r.ok,true);assert.deepEqual(calls,[{text:visible,language:'he',provider:'fake',model:'fake-reviewed',voice:'warm-sample'}]);
 assert(!Object.hasOwn(r,'text'));
 const s=await demonstrateVoiceRoute({...base,request:{...base.request,profileId:'clear',nonce:'n2'}});
 assert(s.ok);assert.equal(calls[1].voice,'clear-sample');
});
test('disabled, anonymous, cross-account, wrong agent, stale consent or retirement fail closed before speech',async()=>{
 const {base,calls}=fixture();
 const cases=[
 {...base,policy:{...base.policy,enabled:false}},
 {...base,caller:null},
 {...base,caller:{id:'intruder'}},
 {...base,conversation:{...base.conversation,created_by_id:'other'}},
 {...base,conversation:{...base.conversation,agent_name:'other'}},
 {...base,request:{...base.request,consentRevision:'old'}},
 {...base,policy:{...base.policy,profiles:profiles.map(p=>({...p,available:false}))}},
 {...base,request:{...base.request,profileId:'automatic'}},
 {...base,request:{...base.request,language:'fr'}},
 {...base,request:{...base.request,text:'Arbitrary text injection'}}
 ];
 for(const c of cases)assert.equal((await demonstrateVoiceRoute(c)).ok,false);
 assert.equal(calls.length,0);
});
test('stale and nonvisible assistant inputs refuse instead of transmitting internal markup',async()=>{
 const {base,calls}=fixture(),last=base.conversation.messages.at(-1);
 for(const reply of [
 {...last,hidden:true},{...last,role:'system'},{...last,tool_calls:[{}]},{...last,reasoning:{start_date:'now'}},
 {...last,content:'Changed answer'},
 {...last,content:'<grounding_context>hidden</grounding_context>'},
 {...last,content:'A synthetic answer. [[OK_SRC:unfinished'}
 ]){
 const result=await demonstrateVoiceRoute({...base,conversation:{...base.conversation,messages:[base.conversation.messages[0],reply]}});
 assert.equal(result.ok,false);
 }
 assert.equal(mockPlainReply('Here is [the link](https://example.com)'),null);
 assert.equal(calls.length,0);
});
test('reserve before generation; parallel double clicks and failure never retry charges',async()=>{
 const {base,calls}=fixture();
 const results=await Promise.all([demonstrateVoiceRoute(base),demonstrateVoiceRoute({...base,request:{...base.request,nonce:'duplicate'}})]);
 assert.equal(results.filter(x=>x.ok).length,1);assert.equal(calls.length,1);
 const v=fixture();let attempts=0;
 const failed={...v.base,synth:async()=>{attempts++;throw new Error('fake failure')}};
 assert.equal((await demonstrateVoiceRoute(failed)).reason,'audio');
 assert.equal((await demonstrateVoiceRoute({...failed,request:{...failed.request,nonce:'again'}})).reason,'quota');
 assert.equal(attempts,1);
});
test('bounded output and conservative budget fail closed',async()=>{
 const {base,calls}=fixture();
 const blocked={...base,reserve:createDemoReserve({dailyCalls:1,dailyChars:90,globalUnits:1})};
 assert.equal((await demonstrateVoiceRoute(blocked)).reason,'quota');
 assert.equal((await demonstrateVoiceRoute({...base,reserve:async()=>false})).reason,'quota');
 assert.equal((await demonstrateVoiceRoute({...base,reserve:async()=>{throw new Error('synthetic storage failure')}})).reason,'quota');
 assert.equal((await demonstrateVoiceRoute({...base,reserve:async()=>({ok:false})})).reason,'quota');
 assert.equal(calls.length,0);
 const bad=fixture();
 assert.equal((await demonstrateVoiceRoute({...bad.base,synth:async()=>({mime:'text/html',bytes:Uint8Array.of(1)})})).reason,'audio');
});
