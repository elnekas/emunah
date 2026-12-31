import test from 'node:test';
import assert from 'node:assert/strict';
import { createDialogueVoice, voiceLocale, localVoiceFor, spokenChunks } from '../src/lib/olam-dialogue-voice.mjs';
const v=(name,lang='en-US',localService=true)=>({name,lang,localService,voiceURI:name});
const records=(...rows)=>({results:rows.map(([transcript,isFinal])=>Object.assign([{transcript}],{isFinal}))});
function setup({lang='en',voices=[v('a')],noRec=false,secure=true,options={}}={}){
 const host=new EventTarget(), doc=new EventTarget(), syn=new EventTarget(), utterances=[], mics=[], timers=new Map(), draft=[], notices=[], states=[];
 let idx=0, stops=0;
 Object.assign(host,{isSecureContext:secure,document:doc,speechSynthesis:syn,setTimeout:(fn,ms)=>{timers.set(++idx,{fn,ms});return idx;},clearTimeout:id=>timers.delete(id),SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}});
 doc.visibilityState='visible';
 Object.assign(syn,{voices,getVoices(){return this.voices;},speak(u){utterances.push(u);},cancel(){stops++;}});
 if(!noRec)host.webkitSpeechRecognition=class{constructor(){mics.push(this);}start(){this.started=true;}stop(){this.stopped=true;}abort(){this.aborted=true;}};
 const api=createDialogueVoice({host,lang,speakerId:'Rashi',onState:s=>states.push(s),onNotice:m=>notices.push(m),onDraft:d=>draft.push(d),...options});
 return {api,host,doc,syn,utterances,mics,timers,draft,notices,states,cancels:()=>stops,fire:ms=>[...timers.values()].find(x=>x.ms===ms)?.fn()};
}
test('explicit opt-in: open and idle disposal never start a mic, synthesize or cancel unrelated narration',()=>{
 const z=setup();
 assert.deepEqual(z.states[0],{listening:false,speaking:false,canDictate:true,canSpeak:true});
 z.api.stop();z.api.dispose();z.api.dispose();
 assert.equal(z.cancels(),0);assert.equal(z.mics.length,0);assert.equal(z.utterances.length,0);assert.equal(z.timers.size,0);
});
test('language normalization; only matching local engines, no wrong-language fallback or remote audio',()=>{
 assert.equal(voiceLocale('es-AR'),'es-MX');assert.equal(voiceLocale('iw_IL'),'he-IL');assert.equal(voiceLocale('constructor'),null);
 assert.equal(localVoiceFor([v('wrong'),v('remote','he-IL',false)],'he','rashi'),null);
 const h=v('ליאה','iw_IL');assert.equal(localVoiceFor([v('wrong'),h],'he-IL','rashi'),h);
 const a=v('a'),b=v('b'),gb=v('gb','en-GB');
 assert.equal(localVoiceFor([gb,a,b],'en','Yosef'),localVoiceFor([b,gb,a],'en','Yosef'));
 assert.notEqual(localVoiceFor([gb,a,b],'en','Yosef'),gb);
});
test('initially unavailable voices: no silent substitution, late inventory refresh, stably selected actual voice',()=>{
 const z=setup({lang:'he',voices:[v('en'),v('online','he-IL',false)]});
 assert.equal(z.states.at(-1).canSpeak,false);assert.equal(z.api.speak('שלום'),false);assert.equal(z.notices.at(-1),'noVoice');
 const good=v('Leah','he-IL');z.syn.voices.push(good);z.syn.dispatchEvent(new Event('voiceschanged'));
 assert.ok(z.states.at(-1).canSpeak);assert.ok(z.api.speak('שלום'));assert.equal(z.utterances[0].voice,good);assert.equal(z.utterances[0].lang,'he-IL');
 z.utterances[0].onend();assert.equal(z.states.at(-1).speaking,false);assert.equal(z.timers.size,0);
});
test('interim results omitted, final transcript emitted once, separate from Send, preserve Hebrew',()=>{
 const z=setup({lang:'he'});assert.ok(z.api.startDictation());assert.equal(z.api.startDictation(),false);
 const m=z.mics[0];assert.equal(m.lang,'he-IL');assert.equal(m.interimResults,false);assert.ok(m.started);
 m.onresult(records(['מה',false]));m.onresult(records(['מה למדנו?',true],['היום',false]));m.onresult(records(['מה למדנו?',true],['היום',true]));
 assert.deepEqual(z.draft,[]);z.api.finishDictation();assert.ok(m.stopped);
 const end=m.onend;end();end();assert.deepEqual(z.draft,['מה למדנו? היום']);assert.deepEqual(z.notices,['review']);assert.equal(z.timers.size,0);
});
test('cancel, stale callbacks, scope or panel exit cannot populate another figure',()=>{
 const z=setup();z.api.startDictation();const before=z.mics[0],late=before.onend,result=before.onresult,timeout=[...z.timers.values()][0].fn;
 before.onresult(records(['not sent',true]));z.api.cancelDictation();assert.ok(before.aborted);z.api.startDictation();
 timeout();assert.notEqual(z.mics[1].stopped,true);late();result(records(['stale',true]));assert.deepEqual(z.draft,[]);
 const last=z.mics[1],lastEnd=last.onend;z.api.dispose();assert.ok(last.aborted);lastEnd();assert.deepEqual(z.draft,[]);assert.equal(z.api.startDictation(),false);
});
test('permission denial / unavailable recognition / timeout all end with typed-input path intact',()=>{
 for(const [opts,key] of [[{noRec:true},'noMic'],[{secure:false},'noMic']]){
  const z=setup(opts);assert.equal(z.api.startDictation(),false);assert.deepEqual(z.notices,[key]);assert.equal(z.states[0].canDictate,false);
 }
 for(const [err,key] of [['not-allowed','denied'],['service-not-allowed','denied'],['no-speech','noSpeech'],['network','noMic']]){
  const z=setup();z.api.startDictation();z.mics[0].onerror({error:err});assert.equal(z.notices.at(-1),key);assert.equal(z.states.at(-1).listening,false);assert.equal(z.timers.size,0);
 }
 const z=setup();z.api.startDictation();z.fire(60000);assert.ok(z.mics[0].stopped);z.fire(2500);assert.ok(z.mics[0].aborted);assert.deepEqual(z.notices,['noSpeech']);assert.equal(z.timers.size,0);
});
test('defense in depth strips internal markers and URLs, never reads source drawer markup or loses long reply',()=>{
 const ordinary='Words around. '.repeat(31).trim();const z=setup();
 assert.deepEqual(spokenChunks('Before [[OK_SRC:r1]] after [[OK_EVID:unfinished'),['Before after']);
 assert.deepEqual(spokenChunks('Hello https://example.org/citation bye'),['Hello bye']);assert.deepEqual(spokenChunks(null),[]);
 assert.ok(z.api.speak(ordinary));let i=0;while(i<z.utterances.length)z.utterances[i++].onend();
 assert.ok(z.utterances.length>1);assert.equal(z.utterances.map(u=>u.text).join(' '),ordinary.replace(/\s+/g,' '));
 assert.ok(z.utterances.every(u=>u.text.length<=180));assert.equal(z.timers.size,0);
});
test('rapid switch read aloud → mic → read aloud has precisely one active session, stale completion ignored',()=>{
 const z=setup();z.api.speak('First');const late=z.utterances[0].onend;z.api.startDictation();assert.equal(z.cancels(),1);
 late();assert.equal(z.states.at(-1).listening,true);z.mics[0].onresult(records(['partial draft',true]));
 z.api.speak('Second');assert.ok(z.mics[0].aborted);assert.deepEqual(z.draft,[]);assert.equal(z.utterances.length,2);
 z.utterances[1].onerror();assert.equal(z.notices.at(-1),'playFailed');assert.equal(z.timers.size,0);
});
test('paused or broken Web Speech does not hang forever, and a stale chunk timeout cannot interrupt a later chunk',()=>{
 const z=setup();z.api.speak('x '.repeat(215));const stale=[...z.timers.values()][0].fn;z.utterances[0].onend();stale();assert.ok(z.states.at(-1).speaking);assert.deepEqual(z.notices,[]);z.fire(35000);assert.equal(z.notices.at(-1),'playFailed');assert.ok(!z.states.at(-1).speaking);
});
test('document hide or page exit aborts active voice and never restarts it',()=>{
 const z=setup();z.api.startDictation();z.doc.visibilityState='hidden';z.doc.dispatchEvent(new Event('visibilitychange'));assert.ok(z.mics[0].aborted);
 z.doc.visibilityState='visible';z.doc.dispatchEvent(new Event('visibilitychange'));assert.equal(z.mics.length,1);z.api.speak('test');
 z.host.dispatchEvent(new Event('pagehide'));assert.equal(z.cancels(),1);assert.ok(!z.states.at(-1).speaking);assert.equal(z.timers.size,0);
});

test('picker enumerates only real same-language local voices including alternate dialects, without changing Auto',()=>{
 const usa=v('US'), uk=v('UK','en-GB'), remote=v('Cloud','en-US',false), es=v('Spanish','es-MX'), opts=[];
 const z=setup({voices:[uk,usa,{...usa},remote,es],options:{onVoiceOptions:x=>opts.push(x)}});
 assert.deepEqual(opts.at(-1).options.map(x=>x.name),['US','UK']);
 assert.equal(opts.at(-1).selectedId,'');assert.equal(opts.at(-1).activeName,'US');
 const id=opts.at(-1).options.find(x=>x.name==='UK').id;
 assert.equal(z.api.selectVoice(JSON.stringify(['Cloud','Cloud','en-US'])),false);
 assert.equal(z.api.selectVoice(id),true);assert.equal(opts.at(-1).selectedId,id);assert.equal(z.utterances.length,0);
 assert.equal(z.api.setRate(1.2),true);assert.equal(opts.at(-1).rate,1.2);
 assert.equal(z.api.setRate(99),false);assert.equal(z.api.setRate(NaN),false);
 assert.equal(z.api.preview(),true);assert.equal(z.mics.length,0);assert.deepEqual(z.draft,[]);
 const sample=z.utterances[0];assert.match(sample.text,/Take a moment/);assert.equal(sample.voice,uk);assert.equal(sample.rate,1.2);assert.equal(sample.pitch,1);
 assert.equal(z.api.selectVoice(''),false);assert.equal(z.api.setRate(1),false);sample.onend();
 assert.equal(z.api.resetVoice(),true);assert.equal(opts.at(-1).rate,1);assert.equal(opts.at(-1).selectedId,'');assert.equal(opts.at(-1).activeName,'US');
 assert.equal(z.api.speak('The actual reply'),true);assert.equal(z.utterances.at(-1).text,'The actual reply');assert.equal(z.utterances.at(-1).voice,usa);
});
test('preferences survive an empty inventory on reopen, resolve on enumeration and fall back safely after deletion',()=>{
 const es=v('Pablo','es-MX'), es2=v('Jorge','es-ES'), remote=v('Cloud','es-MX',false), opts=[];
 const remembered=JSON.stringify(['Jorge','Jorge','es-ES']);
 const z=setup({lang:'es',voices:[],options:{onVoiceOptions:x=>opts.push(x),preference:{id:remembered,rate:1.15}}});
 assert.equal(opts.at(-1).preferredId,remembered);assert.equal(opts.at(-1).selectedId,'');assert.equal(z.api.preview(),false);
 z.syn.voices=[es,es2,remote];z.syn.dispatchEvent(new Event('voiceschanged'));assert.equal(opts.at(-1).selectedId,remembered);
 z.api.preview();let i=0;while(i<z.utterances.length)z.utterances[i++].onend();
 assert.match(z.utterances[0].text,/Hola/);assert.equal(z.utterances[0].voice,es2);
 z.syn.voices=[es,remote,v('Wrong','en-US')];z.syn.dispatchEvent(new Event('voiceschanged'));
 assert.equal(opts.at(-1).selectedId,'');assert.equal(opts.at(-1).preferredId,'');assert.equal(z.notices.at(-1),'voiceChanged');
 assert.ok(z.api.speak('Respuesta'));assert.equal(z.utterances.at(-1).voice,es);
});
test('no voice except remote or other language cannot be previewed; losing chosen local voice mid-reply does not fall through',()=>{
 const h=v('David','he-IL'), opts=[];
 const z=setup({lang:'he',voices:[v('English'),v('Cloud','he-IL',false)],options:{onVoiceOptions:x=>opts.push(x)}});
 assert.deepEqual(opts.at(-1).options,[]);assert.equal(z.api.preview(),false);assert.equal(z.utterances.length,0);assert.equal(z.notices.at(-1),'noVoice');
 z.syn.voices.push(h);z.syn.dispatchEvent(new Event('voiceschanged'));
 assert.ok(z.api.preview());assert.match(z.utterances[0].text,/שלום/);z.utterances[0].onend();
 z.api.startDictation();assert.equal(z.api.preview(),false);assert.equal(z.mics[0].aborted,undefined);z.api.cancelDictation();
 z.api.speak('hello '.repeat(120));const late=z.utterances.at(-1).onend;
 z.syn.voices=z.syn.voices.filter(x=>x!==h);late();
 assert.equal(z.utterances.length,2);assert.equal(z.notices.at(-1),'noVoice');assert.equal(z.states.at(-1).speaking,false);
 assert.equal(z.timers.size,0);assert.equal(z.api.preview(),false);assert.equal(z.utterances.length,2);
});
