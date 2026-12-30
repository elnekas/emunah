import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {EDITION,WORKS,NODES,COUNTS,TOPICS,isNefeshOrdinary,readNefeshCorpus,loadNefeshCorpus,expandNefeshShelf,selectNefeshTurn,wrapNefeshTurn} from '../src/lib/olam-reviewed-study/nefesh-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto});
const f=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>f('../public'+w.path)),rows=await readNefeshCorpus(raws),ref=s=>'Nefesh HaChayim, '+s,refs=t=>t.sources.map(r=>r.ref),ids=t=>t.sources.map(r=>r.id),a='Gate I 4:2',b='Gate III 2:2';
const sel=(q,p=null)=>{const t=selectNefeshTurn(rows,q,p,{id:2});assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.nefeshCorpus&&r.personaIds.join()==='nefesh-hachaim'));return t};
const only=(q,s,p=null)=>{const t=sel(q,p);assert.deepEqual(refs(t),[ref(s)],q);return t};
test('Seven pin-verified current named nodes: 1102 exact nonempty addresses, 124 separately attributed ancillary, preserved distinct bulk witness',()=>{
 assert.equal(WORKS.length,7);assert.equal(COUNTS.refs,1102);assert.equal(rows.length,1102);assert.equal(new Set(rows.map(r=>r.id)).size,1102);assert.equal(COUNTS.heldVerifiedRefs,825);assert.equal(COUNTS.currentVsBulkDifferences,78);assert.equal(EDITION.currentNodeSetSha256,'580ac3ea401ecd0272834b7c98e2c44066bed8a64d47d74eaf3f9d22d2d97c5c');
 let nodes={},roles={};for(const r of rows){nodes[r.nodeKey]=(nodes[r.nodeKey]||0)+1;roles[r.nefeshRole]=(roles[r.nefeshRole]||0)+1;assert.equal(r.license,'Public Domain');assert.equal(r.version,'Vilna, 1874');assert.ok(Object.isFrozen(r));assert.match(r.hebrew,/[א-ת]/u);}
 assert.deepEqual(nodes,NODES);assert.deepEqual(roles,COUNTS.roleRefs);assert.equal(rows.filter(r=>r.nefeshAncillary).length,124);assert.equal(rows.filter(r=>r.nefeshRole==='teaching').length,35);
 for(const [i,w] of WORKS.entries())assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);
});
test('Every canonical paragraph obtainable by exact address, with named source and no nonexistent pages',()=>{
 for(const r of rows){const t=sel(r.ref);assert.deepEqual(ids(t),[r.id],r.ref);assert.deepEqual(ids(sel('Part 1',t.scope)),[r.id]);assert.deepEqual(ids(sel('Fragmento 1',t.scope)),[r.id]);assert.deepEqual(ids(sel('קטע 1',t.scope)),[r.id]);assert.deepEqual(ids(sel('next excerpt',t.scope)),[],r.ref);}
});
test('Ancillary voices, disputed propositions, opening quotations, and note material never credited as the main author',()=>{
 for(const r of rows.filter(r=>r.nefeshAncillary||r.nefeshRole!=='teaching')){assert.notEqual(r.author,EDITION.authorLabel);assert.ok(r.sourceSpeaker);const t=sel(r.ref);assert.ok(t.reason,r.ref);}
 const main=only('Gate I 4:2',a);assert.equal(main.sources[0].author,EDITION.authorLabel);assert.equal(only('Gate I 4:1','Gate I 4:1').sources[0].nefeshRole,'structure');
 const intro=only("An Introduction by the Author's Son 1","An Introduction by the Author's Son 1");assert.match(intro.reason,/not the main author/);
 const itzele=only("Reb Itzele's Long Annotation 1","Reb Itzele's Long Annotation 1");assert.match(itzele.reason,/separately attributed/);
});
test('Trilingual pins and exact section switches; unrelated works and editions never silently substituted',()=>{
 const start=only('Gate I 4:2',a);only('What does Nefesh HaChayim, Gate I 1:1 say?','Gate I 1:1');only('What does Gate I 1:1 say?','Gate I 1:1');
 for(const q of ['Can you explain further?','Could you elaborate?','¿Podrías explicarme un poco más?','מה זה אומר בעצם?'])only(q,a,start.scope);
 for(const q of ['Gate III chapter 2 paragraph 2','Puerta III capítulo 2 párrafo 2','שער ג פרק ב פסקה ב'])only(q,b,start.scope);
 for(const q of ['Read Gate I verse 4','Lee Puerta I versículo 4','קרא שער א פסוק ד','Gate I 4:200','Gate V chapter 1','Read Gate I 4:2 (Jerusalem 1980 edition)','Lee Puerta I 4:2 según Sforno','Read Gate I 4:2, then compare with Golden Lamp','קרא שער ב 1:3 והשווה עם ספר מנורת הזהב','Read Chapter 3 of Imaginary Book','Read Gate I 4:2 and Gate II 1:3','Read Mesillat Yesharim 1:2']){const t=sel(q,start.scope);assert.deepEqual(ids(t),[],q);assert.deepEqual(ids(sel('Can you explain further?',t.scope)),[],q)}
 only('Read Gate I 4:2 from the Vilna 1874 edition',a);
 assert.equal(sel('Nefesh HaChayim 1:2').available,false);
});
test('Seven narrow practical themes only offer positively reviewed matching exact sources',()=>{
 const practice=[['Do my small actions matter?','¿Importan mis pequeños actos?','האם למעשים הקטנים שלי יש משמעות?'],['What does it mean that Hashem is the place of the world?','¿Qué significa que Hashem es el lugar del mundo?','מה פירוש שהקב״ה הוא מקומו של עולם?','מה הכוונה שמקומו של עולם הוא הקב״ה?'],['How should I pray with my heart?','¿Cómo rezar de corazón?','איך להתפלל בכוונה?'],['How should I study Torah?','¿Cómo estudiar Torá?','איך ללמוד תורה?'],['My imperfect intention','Mi intención imperfecta','¿Debo estudiar aunque mi intención sea imperfecta?','אין לי כוונה מושלמת'],['I struggle with spiritual pride','Tengo orgullo espiritual','גאווה רוחנית','איך אפשר להתרחק מגאווה רוחנית?'],['How can I approach repentance?','¿Qué es el arrepentimiento?','איך לחזור בתשובה?']];
 for(const [i,list] of practice.entries())for(const q of list){const t=sel(q);assert.deepEqual(refs(t),TOPICS[i].refs,q);assert.ok(t.sources.every(r=>r.nefeshRole==='teaching'&&r.nefeshSubrole==='commentary-context'));}
 assert.equal(sel('What is my wifi password?').available,false);
});
test('Native roster role, warm turn, exact hidden markers and no leakage of other personae',()=>{
 const fig=resolveMefaresh(JSON.parse(f('../public/olam-katan/dialogue-catalog.json')),'nefesh-hachaim');assert.ok(isNefeshOrdinary('mefaresh',fig));assert.equal(isNefeshOrdinary('character',fig),false);assert.equal(isNefeshOrdinary('mefaresh',{...fig,id:'rashi'}),false);
 const seed=[{id:'prior',author:'Nefesh HaChaim',personaIds:['nefesh-hachaim']},{id:'foreign',author:'Rashi',personaIds:['rashi']}],shelf=expandNefeshShelf(seed,rows);assert.ok(shelf.includes(seed[0])&&!shelf.includes(seed[1]));assert.equal(shelf,expandNefeshShelf(seed,rows));assert.equal(selectNefeshTurn([...rows],'Gate I 4:2').available,false);
 const grounding=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:1},lang:'en'}),q='Do my small actions matter?',t=sel(q),v=wrapNefeshTurn({grounding,message:q,turn:t});
 assert.equal(extractDisplayMessage(v),q);assert.deepEqual(offeredLedgerIds(v),ids(t));assert.match(v,/conversation warm/);
 const m=annotateLedgerMessages([{role:'user',content:v},{role:'assistant',content:'A reflection. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:made-up]]'}],shelf)[1];assert.deepEqual(m.ledgerSources.map(r=>r.id),ids(t));assert.ok(!m.content.includes('OK_SRC'));
 const miss=wrapNefeshTurn({grounding,message:'Gate V 1:1',turn:sel('Gate V 1:1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/respond helpfully/);
});
test('No missing/mixed/altered files can be treated as the current whole named edition; retry/cache behavior stays local',async()=>{
 await assert.rejects(readNefeshCorpus(raws.slice(1)));await assert.rejects(readNefeshCorpus([...raws].reverse()));
 for(let i=0;i<raws.length;i++){const x=raws.slice();x[i]=Buffer.from(x[i]);x[i][20]^=1;await assert.rejects(readNefeshCorpus(x));}
 const map=new Map(WORKS.map((w,i)=>[w.path,raws[i]])),old=globalThis.fetch;let n=0,fail=true;
 try{globalThis.fetch=async(p,o)=>{n++;assert.ok(map.has(p));assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.equal(o.mode,'same-origin');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(map.get(p))};assert.deepEqual(await loadNefeshCorpus(),[]);fail=false;const start=n,[x,y]=await Promise.all([loadNefeshCorpus(),loadNefeshCorpus()]);assert.equal(n-start,7);assert.equal(x,y);assert.equal(x.length,1102);assert.equal(await loadNefeshCorpus(),x);}finally{globalThis.fetch=old}
});
