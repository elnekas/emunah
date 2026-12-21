import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeRamchalShard,selectScopedRamchalTurn} from '../src/lib/olam-katan-ramchal-corpus.js';
import {wrapRamchalTurn,readRamchalScopeHistory,readRamchalReply,ramchalBadge} from '../src/lib/olam-katan-ramchal-grounding.js';
import {offeredLedgerIds} from '../src/lib/olam-katan-ledger-citations.js';
import {extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
const dir=new URL('../public/olam-katan/ramchal/',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,dir),'utf8'));
const manifest=read('manifest.json');
const rows=manifest.books.flatMap(b=>b.shards.flatMap(sh=>decodeRamchalShard(b,read(sh.path))));
const run=(q,prior)=>selectScopedRamchalTurn(rows,q,prior?.sources.map(s=>s.id)||[],prior?.scope);
const first= 'Derekh Hashem, Part One, On the Creator', second='Derekh Hashem, Part One, On the Purpose of Creation';
function only(t,stem){assert(t.sources.length>0,stem);assert(t.sources.every(s=>s.ref.startsWith(stem+' ')),t.sources.map(s=>s.ref).join(', '));}
for(const [lang,q,follow] of [
 ['EN','What is the first chapter of the Derech Hashem about?','go deeper'],
 ['ES','¿Qué enseña el primer capítulo de Derej Hashem?','¿Cómo puedo aplicarlo en mi vida?'],
 ['HE','מה עוסק הפרק הראשון של דרך השם?','מה זה אומר בשבילי?']
])test(lang+' actual selected works + recap are stable across a natural follow-up',()=>{
 const one=run(q);only(one,first);assert.equal(one.sources[0].ref,first+' 7');only(run(follow,one),first);
});
test('correcting the topic immediately overrides unrelated model history; rejecting chapter two is not a request to move',()=>{
 const other=run('Now read Mesillat Yesharim chapter 1');assert(other.sources.every(s=>s.ref.startsWith('Mesillat Yesharim 1:')));
 let state=run('The first chapter of the Derech Hashem, please.',other);only(state,first);
 for(const q of ['look there specifically','No, look there specifically. Are you saying the book starts in chapter 2?','I didn’t ask for the second chapter.','How could this help me in my own life?']){state=run(q,state);only(state,first);}
 const two=run('now read the second chapter',state);only(two,second);
 const part=run('Start Part Two chapter one',two);only(part,'Derekh Hashem, Part Two, On Divine Providence in General');
 const restored=run('I meant the first chapter of Derech Hashem, Part One',part);only(restored,first);
 assert(run('now switch to Mesillat Yesharim chapter one',restored).sources.every(s=>s.ref.startsWith('Mesillat Yesharim 1:')));
});
test('invalid addresses and unsupported personal history are not sent a replacement shelf; compound questions keep their supported part',()=>{
 for(const q of ['Explain Da’at Tevunot 999','Mesillat Yesharim 99:99','Did you visit Madrid as a child?','Why did you invent the zeppelin?']){
  const t=run(q);assert.equal(t.sources.length,0,q);
  const p=wrapRamchalTurn({message:q,scope:t.scope,sources:t.sources});
  assert.deepEqual(offeredLedgerIds(p),[]);assert.match(p,/No blanket refusal/);assert.equal(extractDisplayMessage(p),q);
 }
 const compound=run('Did you visit Madrid as a child? Why does it feel embarrassing to receive a gift I have not earned?');
 assert(compound.sources.some(x=>x.ref==="Da'at Tevunot 18"));
});
test('native turn envelopes recover last structural pin; other personas or assistant narration are not reading state',()=>{
 const q='What is the first chapter of the Derech Hashem about?',t=run(q);
 const envelope=wrapRamchalTurn({message:q,scope:t.scope,sources:t.sources});
 assert.deepEqual(offeredLedgerIds(envelope),t.sources.map(s=>s.id));assert.equal(extractDisplayMessage(envelope),q);
 const meta=JSON.parse(envelope.match(/^<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);
 assert.equal(meta.edition_order.first_numbered_chapter,first);assert.equal(meta.edition_order.second_numbered_chapter,second);
 const history=[{role:'user',content:envelope},{role:'assistant',content:'It starts in chapter 2.'}];
 const restored=readRamchalScopeHistory(history);assert.equal(restored.found,true);assert.deepEqual(restored.scope,t.scope);
 only(selectScopedRamchalTurn(rows,'look there specifically',[],restored.scope),first);
 assert.equal(readRamchalScopeHistory([{role:'assistant',content:envelope}]).found,false);
});
test('only a Hebrew phrase from the offered edition fragment opens a local source panel; inventions and streamed markers stay out',()=>{
 const t=run('First chapter of Derech Hashem'),s=t.sources[0];
 const words=s.hebrew.trim().split(/\s+/).slice(0,6).join(' '),id=s.id;
 const supported='A reading. [[OK_EVID:'+id+'|'+words+']]';
 assert.equal(readRamchalReply(supported,[s]).text,'A reading.');assert.deepEqual(readRamchalReply(supported,[s]).sources,[s]);
 assert.deepEqual(readRamchalReply(supported,[]).sources,[]);
 for(const marker of ['[[OK_SRC:'+id+']]','[[OK_EVID:'+id+'|מבחן טקסט שאיננו קיים]]','[[OK_EVID:'+id+'|'+words,'[[OK_EVI','[[OK_S']){
  const x=readRamchalReply('One way to apply it. '+marker,[s]);assert.deepEqual(x.sources,[]);assert.equal(x.text,'One way to apply it.');
 }
 for(const lang of ['en','es','he'])assert.notEqual(ramchalBadge([s],lang),ramchalBadge([],lang));
});

