import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voiceEligible,sameVoiceMessage,storedVoiceReply} from '../src/lib/olam-voice-reply.mjs';
const q={id:'q',role:'user',content:'question'}, a={id:'a',role:'assistant',content:'answer'};
test('late final without token usage verified only by matching persisted turn and text',()=>{
  assert.equal(storedVoiceReply([q,a],[q]),null);
  assert.equal(storedVoiceReply([q,a],[{...q},{...a}]).content,'answer');
  assert(sameVoiceMessage(a,{...a}));
  assert.equal(storedVoiceReply([q,a],[{...q,id:'other'},a]),null);
  assert.equal(storedVoiceReply([q,a],[q,{...a,content:'old answer'}]),null);
});
test('only ordinary assistant prose is eligible',()=>{
  for(const m of [{...a,hidden:true},{...a,role:'user'},{...a,role:'system'},{...a,content:{}},{...a,content:' '},{...a,tool_calls:[{}]},{...a,reasoning:{start_date:'now'}}]){
    assert.equal(voiceEligible(m),false);assert.equal(storedVoiceReply([q,m],[q,m]),null);
  }
  assert(voiceEligible({...a,reasoning:{start_date:'before',end_date:'now'}}));
});
