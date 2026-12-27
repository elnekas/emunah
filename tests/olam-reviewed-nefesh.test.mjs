import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {readEdition,sliceOriginal} from '../src/lib/olam-reviewed-study/nefesh-edition.mjs';
import {loadNefeshEdition,hasNefeshStudyOwner,createSageScope} from '../src/lib/olam-reviewed-study/nefesh-scope.mjs';
import {createStudyTransport} from '../src/lib/olam-reviewed-study/reviewed-study-transport.mjs';
import {wrapLedgerCitationTurn} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const prefix='/olam-katan/nefesh-study-v1/',get=f=>readFileSync(new URL('../public'+prefix+f,import.meta.url)),source=get('source-he.json'),edition=get('edition.json'),records=JSON.parse(source),meta=JSON.parse(edition);
const sectionNames=['Gate I','Gate II','Gate III','Chapters','Gate IV'],profile={id:'nefesh-hachaim',name:'Nefesh HaChaim'};
const role={mode:'mefaresh',persona:profile.id,account:'reader',session:'browser'},query={author:'chaim-of-volozhin',work:'nefesh-hachayim'};
const trace=[];globalThis.fetch=async (url,opts)=>{assert.equal(opts.credentials,'omit');assert.equal(opts.mode,'same-origin');assert.equal(opts.redirect,'error');assert.equal(opts.referrerPolicy,'no-referrer');assert([prefix+'source-he.json',prefix+'edition.json'].includes(url));trace.push(url);return new Response(get(url.slice(prefix.length)))};
const sample=(t)=>t.match(/(?:^|(?<=\s))(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+(?=\s|$)/u)?.[0];
const sha=t=>createHash('sha256').update(t).digest('hex');
test('Actual named sage and five canonical sections: every local locator and excerpt reconstructs archived original words exactly',async()=>{
 assert(hasNefeshStudyOwner({mefarshim:[profile]},'beit-midrash',profile.id,profile));
 for(const [catalog,mode,id,fig] of [[{mefarshim:[profile]},'character',profile.id,profile],[{mefarshim:[profile]},'beit-midrash','Nefesh HaChaim',profile],[{mefarshim:[profile]},'beit-midrash',profile.id,{...profile}],[{mefarshim:[]},'beit-midrash',profile.id,profile]])assert(!hasNefeshStudyOwner(catalog,mode,id,fig));
 assert.equal(meta.editionTitle,'Vilna, 1874');assert.equal(meta.license,'Public Domain');assert.equal(records.length,meta.exactRefs);
 const r=await readEdition(source,edition);assert.deepEqual(r.sections.map(x=>x.key),sectionNames);let scope=r.newSession(),t=scope.enter(role),count=0,eligible=0;
 for(const row of records){
   const route={...query,section:row.section,chapter:row.chapter,paragraph:row.paragraph};
   const result=scope.select(t,route);assert.equal(result.status,'reading',row.ref);
   assert.equal(result.reading.url,row.url);assert.equal(result.reading.ref,row.ref);
   const tokens=[],parts=[];
   for(let w=1;w<=result.reading.windowCount;w++){
    const get=scope.select(t,{...route,window:w}),reading=get.reading;assert.equal(get.status,'reading');assert.equal(reading.text,row.he.slice(reading.start,reading.end));assert.equal(reading.window,w);
    if(reading.studyEligible){const offer=scope.submit(t,reading,'explicit-study-submit'),phrase=sample(reading.text);assert(phrase&&offer);assert.equal(scope.verify(t,offer,reading.id,phrase).quote,phrase);assert.equal(scope.verify(t,offer,'bad-id',phrase),null);assert.equal(scope.verify(t,offer,reading.id,'ביטוי שאין כאן כלל'),null);eligible++;}
    else assert.equal(scope.submit(t,reading,'explicit-study-submit'),null);
    tokens.push(...reading.text.matchAll(/\S+/gu));parts.push(reading.text);count++;
   }
   assert.deepEqual(tokens.map(x=>x[0]),[...row.he.matchAll(/\S+/gu)].map(x=>x[0]),row.ref);
   assert.equal(scope.select(t,{...route,window:9999}).status,'invalid-window');
 }
 for(const s of sectionNames){
  const avail=records.filter(x=>x.section===s),expected=[...new Set(avail.map(x=>x.chapter))].sort((a,b)=>a-b);
  assert.deepEqual(scope.select(t,{...query,section:s}).chapters,expected);
  for(const c of expected){const actual=avail.filter(x=>x.chapter===c).map(x=>x.paragraph).sort((a,b)=>a-b);
   assert.deepEqual(scope.select(t,{...query,section:s,chapter:c}).options,actual);
   const gap=Array.from({length:Math.max(...actual)},(_,i)=>i+1).find(n=>!actual.includes(n));
   if(gap)assert.equal(scope.select(t,{...query,section:s,chapter:c,paragraph:gap}).status,'invalid-reference');
  }
 }
 const good=records[0],sel=scope.select(t,{...query,section:good.section,chapter:good.chapter,paragraph:good.paragraph}).reading,receipt=scope.submit(t,sel,'explicit-study-submit');scope.select(t,{...query,section:'Gate IV',chapter:1,paragraph:1});assert.equal(scope.verify(t,receipt,sel.id,sample(sel.text)),null);
 for(const wrong of [{...query,work:'Resisei Layla'},{...query,author:'tzadok-hakohen-of-lublin'}])assert.equal(scope.select(t,wrong).status,'choose-work');
 scope.leave();assert.equal(scope.select(t,query).status,'unavailable');
 console.log(JSON.stringify({refs:records.length,sections:sectionNames.length,windows:count,eligible}));
});
test('Exact digest pin refuses altered input; anonymous/wrong sage/author/selection/session and foreign owner cannot create chat',async()=>{
 const bad=new Uint8Array(source);bad[10]^=1;await assert.rejects(readEdition(bad,edition),/Wrong source or edition/);
 const badE=new Uint8Array(edition);badE[10]^=1;await assert.rejects(readEdition(source,badE),/Wrong source or edition/);
 const e=await loadNefeshEdition(),r=e.newSession();
 for(const delta of [{persona:'rabbi-tzadok'},{persona:'Nefesh HaChaim'}, {mode:'character'}, {account:''},{session:''}])assert.equal(r.enter({...role,...delta}),null);
 let t=r.enter(role),reading=r.select(t,{...query,section:records[0].section,chapter:records[0].chapter,paragraph:records[0].paragraph}).reading;
 assert.equal(createSageScope({reader:r,ticket:t,reading,accountId:'another-user',lang:'en'}),null);
 const badSource={...reading,meta:{...reading.meta,authorId:'unknown'}};assert.equal(createSageScope({reader:r,ticket:t,reading:badSource,accountId:role.account,lang:'en'}),null);
 assert.equal(r.submit(t,{...reading},'explicit-study-submit'),null);assert.equal(r.submit(t,reading,'browse'),null);
 const old=t;t=r.enter(role);assert.equal(createSageScope({reader:r,ticket:old,reading,accountId:role.account,lang:'en'}),null);
 r.leave();assert.deepEqual(trace,[prefix+'source-he.json',prefix+'edition.json']);
});
for(const lang of ['en','es','he'])test(lang+' exact selected gate/author/work and phrase marker only, separate thread and late reply rejected',async()=>{
 const ed=await loadNefeshEdition(),reader=ed.newSession(),ticket=reader.enter(role),rec=records.find(x=>x.section==='Gate III'),read=reader.select(ticket,{...query,section:rec.section,chapter:rec.chapter,paragraph:rec.paragraph}).reading;
 const {scope,epoch}=createSageScope({reader,ticket,reading:read,accountId:role.account,lang});const phrase=sample(read.text);
 assert.equal(epoch.selection.section,rec.section);assert.equal(epoch.selection.ref,rec.ref);
 let updates=[],created,subscription,committed,adds=0;
 const api={auth:{me:async()=>({id:role.account})},agents:{createConversation:async o=>(created={...o,id:'s',created_by_id:role.account,messages:[]}),subscribeToConversation:(id,fn)=>(subscription=fn,()=>{}),addMessage:async(c,msg)=>{adds++;committed={...msg,id:'U'+adds};},getConversation:async()=>({...created,messages:[committed]})}};
 const tr=createStudyTransport({scope,epoch,accountId:role.account,api,grounding:'',identity:profile,wrap:wrapLedgerCitationTurn,onState:s=>updates.push(s)});
 assert.equal(await tr.send('Please explain the passage'),true);assert.equal(adds,1);assert.equal(created.metadata.study_work,'nefesh-hachayim');assert.equal(created.metadata.study_section,rec.section);assert.equal(created.metadata.figure_id,profile.id);
 assert.match(committed.content,/Rabbi Chaim of Volozhin/);assert(committed.content.includes('[[NH_QUOTE:'));assert(committed.content.includes(rec.ref));assert(!committed.content.includes('Resisei Layla'));
 const reply={role:'assistant',id:'A1',content:'Interpretation. [[RL_QUOTE:'+phrase+']] [[NH_QUOTE:made up]] [[NH_QUOTE:'+phrase+']] [[OK_SRC:invented]]',additional_message_params:{finish_reason:'stop'}};
 subscription({...created,messages:[committed,reply]});const visible=updates.at(-1).messages.at(-1);assert(!visible.content.includes('[['));assert.deepEqual(visible.ledgerSources.map(x=>[x.ref,x.hebrew]),[[rec.ref,phrase]]);assert.equal(updates.at(-1).pending,false);
 const n=updates.length;tr.close();subscription({...created,messages:[committed,reply]});assert.equal(updates.length,n);
});
test('Wider authored-reader transport still only accepts two exact work-owner keys; unrelated sages or wrong gate fail',()=>{
 const epoch={kind:'study-passage',identity:{mode:'mefaresh',id:profile.id,accountId:'reader'},selection:{work:'nefesh-hachayim',window:1,section:'invalid'}};
 for(const delta of [{}, {work:'resisei-layla'}, {work:'arbitrary-work',section:'Gate I'}])assert.throws(()=>createStudyTransport({scope:{},epoch:{...epoch,selection:{...epoch.selection,...delta}},accountId:'reader',api:{},identity:profile,wrap:()=>{},onState:()=>{}}));
});
