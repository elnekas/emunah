import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,webcrypto} from 'node:crypto';
import {WORKS,EDITION,NODES,COUNTS,isAbarbanelOrdinary,readAbarbanelCorpus,loadAbarbanelCorpus,expandAbarbanelShelf,selectAbarbanelTurn,wrapAbarbanelTurn} from '../src/lib/olam-reviewed-study/abarbanel-ordinary-corpus.mjs';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const f=p=>readFileSync(new URL(p,import.meta.url));
const blobs=WORKS.map(w=>f('../public'+w.path)),rows=await readAbarbanelCorpus(blobs), byRef=Map.groupBy?Map.groupBy(rows,r=>r.ref):rows.reduce((m,r)=>(m.has(r.ref)||m.set(r.ref,[]),m.get(r.ref).push(r),m),new Map());
const fig=resolveMefaresh(JSON.parse(f('../public/olam-katan/dialogue-catalog.json')),'abarbanel');
const sel=(q,prior=null)=>{const t=selectAbarbanelTurn(rows,q,prior,{id:2});assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.abarbanelCorpus&&r.personaIds.join()==='abarbanel'));return t};
const ref=s=>'Abarbanel on Torah, '+s, values=t=>t.sources.map(r=>r.id), only=(q,s,prior=null)=>{const t=sel(q,prior);assert.deepEqual([...new Set(t.sources.map(r=>r.ref))],[ref(s)],q);return t};
test('Exact Torah edition, five books with nine populated nodes; each immutable fragment has its actual locator and edition',()=>{
 assert.equal(WORKS.length,33);assert.equal(COUNTS.refs,3512);assert.equal(byRef.size,3512);assert.equal(rows.length,5757);assert.equal(new Set(rows.map(r=>r.id)).size,5757);assert.equal(NODES['genesis-introduction'],0);assert.ok(Object.isFrozen(rows));
 assert.equal(EDITION.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH001088711');
 const tally={},roles={};
 for(const [id,rr] of byRef){const fst=rr[0];tally[fst.nodeKey]=(tally[fst.nodeKey]||0)+1;roles[fst.abarbanelRole]=(roles[fst.abarbanelRole]||0)+1;for(const [i,r] of rr.entries()){assert.equal(r.canonicalRef,id);assert.equal(r.excerptPart,i+1);assert.equal(r.excerptParts,rr.length);assert.equal(r.version,EDITION.version);assert.equal(r.license,'Public Domain');assert.match(r.hebrew,/[א-ת]/u);assert.match(r.url,/^https:\/\/www\.sefaria\.org\//);assert.ok(Object.isFrozen(r));}}
 assert.deepEqual({...tally,'genesis-introduction':0},{...NODES});assert.deepEqual(roles,{...COUNTS.roleRefs});
 for(const [i,w] of WORKS.entries())assert.equal(createHash('sha256').update(blobs[i]).digest('hex'),w.sha256);
});
test('Every published reference returns only that actual paragraph; every fragment can be selected without crossing paragraphs',()=>{
 for(const [id,rr] of byRef){const result=sel(id);assert.ok(result.available,id);assert.ok(result.sources.every(r=>r.ref===id),id);assert.equal(result.sources[0].id,rr[0].id,id);
 for(const [i,r] of rr.entries())assert.deepEqual(values(sel('Fragmento '+(i+1),result.scope)),[r.id],r.ref);}
});
test('The displaced Deuteronomy preface, book introductions, edition omission and author questions keep their voices distinct',()=>{
 for(let n=13;n<=33;n++){const s='Numbers 35:1:'+n,t=only(s,s);assert.ok(t.sources.every(r=>r.abarbanelSubrole==='repeated-deuteronomy-introduction-at-numbers-locator'&&r.abarbanelRole==='preface'));assert.match(t.reason,/not commentary on Numbers/);}
 for(const [b,n] of [['Exodus',1],['Leviticus',30],['Numbers',1],['Deuteronomy',20]])only(b+' Introduction '+n,b+', Introduction '+n);
 assert.equal(sel('Genesis Introduction 1').available,false);
 const lacuna=rows.find(r=>r.abarbanelRole==='missing');assert.ok(lacuna&&sel(lacuna.ref).reason.includes('missing'));
 const q=rows.find(r=>r.abarbanelSubrole==='author-question-not-assertion');assert.ok(q&&sel(q.ref).reason.includes('question'));
});
test('Trilingual pin, stay, page, switch, and absence do not borrow other chapters, works or versions',()=>{
 const start=only('Genesis 3:22:6','Genesis 3:22:6'), parts=byRef.get(ref('Genesis 3:22:6'));
 for(const q of ['Can you explain that further?','Can you explain further?','Could you elaborate?','Could you go into more detail?','¿Puedes profundizar más?','¿Puedes entrar en más detalle?','תוכל לפרט?','¿Podrías explicarme un poco más?','מה זה אומר בעצם?'])only(q,'Genesis 3:22:6',start.scope);
 for(const [i,word] of ['Part ','Fragmento ','קטע '].entries()){const n=Math.min(i+1,parts.length);assert.deepEqual(values(sel(word+n,start.scope)),[parts[n-1].id]);}
 only('Read Genesis 1:1:1 from the Warsaw 1862 edition','Genesis 1:1:1');only('Lee Éxodo 1:1:1','Exodus 1:1:1',start.scope);only('קרא דברים 34:11:8','Deuteronomy 34:11:8',start.scope);
 for(const q of ['Show me Genesis 1:1:1 (Jerusalem 1980 edition)','Leamos Génesis 1:1:1 según la edición de Jerusalén de 1980','Lee Génesis 1:1:1 según Sforno','קרא בראשית א:א:א לפי ספורנו','Read Genesis 1:1:1 and tell me what the Netziv says','Read Genesis 9:18:1, then compare with Golden Lamp','Genesis 50:1:1','Numbers 36:1:1','Read Genesis 1:1:1 and Exodus 1:1:1','Genesis 1:1:1 from Venice 1579','chapter 1 of Imaginary Book','Read Genesis, Introduction 1']){const miss=sel(q,start.scope);assert.deepEqual(values(miss),[],q);assert.deepEqual(values(sel('Can you explain further?',miss.scope)),[],q);}
});
test('Practical questions in three languages receive relevant grounded offers; mixed voices remain qualified',()=>{
 for(const [near,qs] of [['Deuteronomy 16:18:', ['How do I protect fairness when I judge a disagreement?','¿Cómo protejo la justicia si tengo que juzgar un desacuerdo?','איך אפשר לשמור על צדק כשאני מכריע במחלוקת?']],['Deuteronomy 17:14:', ['When does leadership become a danger?','¿Cuándo se vuelve peligroso el liderazgo?','מתי מנהיגות עלולה להפוך למסוכנת?']]]){
 for(const q of qs){const t=sel(q);assert.ok(t.sources.length>0&&t.sources.every(r=>r.ref.startsWith(ref(near))),q);for(const r of t.sources){if(r.abarbanelRole==='quoted'){assert.equal(r.id,'abarbanel-dcbb93c5e6e04f3d2d29');assert.match(r.sourceSpeaker,/mixed|reported/i);}else assert.equal(r.abarbanelRole,'teaching');}assert.ok(!t.sources.some(r=>r.introduction));}}
 assert.equal(sel('What is my wifi passphrase?').available,false);
});
test('Persona, event-specific offers, bilingual labels and the warm unsupported-response contract',()=>{
 assert.ok(isAbarbanelOrdinary('mefaresh',fig));assert.equal(isAbarbanelOrdinary('character',fig),false);assert.equal(isAbarbanelOrdinary('mefaresh',{...fig,id:'rashi'}),false);
 const seed=[{id:'old',author:'Abarbanel',personaIds:['abarbanel']},{id:'other',personaIds:['rashi'],author:'Rashi'}],shelf=expandAbarbanelShelf(seed,rows);
 assert.ok(shelf.includes(seed[0])&&!shelf.includes(seed[1]));assert.equal(shelf,expandAbarbanelShelf(seed,rows));assert.equal(selectAbarbanelTurn([...rows],'Genesis 1:1:1').available,false);
 const grounding=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:2},lang:'en'}),q='When does leadership become a danger?',t=sel(q),txt=wrapAbarbanelTurn({grounding,message:q,turn:t});assert.equal(extractDisplayMessage(txt),q);assert.deepEqual(offeredLedgerIds(txt),values(t));assert.match(txt,/warm ordinary/i);
 const messages=annotateLedgerMessages([{role:'user',content:txt},{role:'assistant',content:'Study. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:invented]]'}],rows);assert.deepEqual(messages[1].ledgerSources.map(x=>x.id),[t.sources[0].id]);assert.ok(!messages[1].content.includes('OK_SRC'));
 const miss=wrapAbarbanelTurn({grounding,message:'Genesis 50:1:1',turn:sel('Genesis 50:1:1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/helpful reflection/i);
});
test('Missing, altered or reordered shards fail closed; a failed local fetch can retry and concurrent successful loads coalesce',async()=>{
 await assert.rejects(readAbarbanelCorpus(blobs.slice(1)));let damaged=blobs.slice();damaged[0]=Buffer.from(blobs[0]);damaged[0][17]^=1;await assert.rejects(readAbarbanelCorpus(damaged));await assert.rejects(readAbarbanelCorpus([...blobs].reverse()));
 const files=new Map(WORKS.map((w,i)=>[w.path,blobs[i]])), network=globalThis.fetch;let fail=true,calls=0;
 try{globalThis.fetch=async(k,o)=>{calls++;assert.ok(files.has(k));assert.equal(o.mode,'same-origin');assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(files.get(k));};assert.deepEqual(await loadAbarbanelCorpus(),[]);fail=false;const n=calls,[a,b]=await Promise.all([loadAbarbanelCorpus(),loadAbarbanelCorpus()]);assert.equal(calls-n,33);assert.equal(a,b);assert.equal(a.length,5757);assert.equal(await loadAbarbanelCorpus(),a);}finally{globalThis.fetch=network;}
});
