import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {webcrypto} from 'node:crypto';
import {EDITION,WORKS,NODES,TOPICS,COUNTS,isBaalShemTovOrdinary,readBaalShemTovCorpus,loadBaalShemTovCorpus,expandBaalShemTovShelf,selectBaalShemTovTurn,wrapBaalShemTovTurn} from '../src/lib/olam-reviewed-study/baal-shem-tov-ordinary-corpus.mjs';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto});
const f=p=>readFileSync(new URL(p,import.meta.url)), raws=WORKS.map(w=>f('../public'+w.path)), rows=await readBaalShemTovCorpus(raws), name="Ba'al Shem Tov, ", references=new Map();
for(const r of rows){if(!references.has(r.ref))references.set(r.ref,[]);references.get(r.ref).push(r);}
const sel=(q,prior=null,stage=null)=>{const t=selectBaalShemTovTurn(rows,q,prior,stage);assert.ok(t.sources.length<=6 && t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);return t};
const refs=t=>[...new Set(t.sources.map(r=>r.ref))], exact=(q,local,prior=null,stage=null)=>{const t=sel(q,prior,stage);assert.deepEqual(refs(t),[name+local],q);return t;};
const wrapped=t=>wrapBaalShemTovTurn({grounding:'<grounding_context>{"profile":"retained"}</grounding_context>',message:'personal question',turn:t});
test('Named Lodz anthology, sparse coordinates, URL and published chain, not a book authored by the historical Besht',()=>{
 assert.equal(EDITION.version,'Sefer Baal Shem Tov. Lodz, 1938');assert.equal(references.size,1715);assert.equal(rows.length,1739);assert.equal(WORKS.length,5);assert.equal(Object.keys(NODES).length,65);assert.equal(COUNTS.emptyArrayCount,1);assert.equal(TOPICS.length,8);
 for(const r of rows){assert.ok(Object.isFrozen(r)&&r.hebrew.length);assert.equal(r.personaIds.join(),'baal-shem-tov');assert.match(r.url,/^https:\/\/www\.sefaria\.org\/Ba%27al_Shem_Tov,_/);assert.equal(r.sourceLanguage,'he');assert.equal(r.version,EDITION.version);assert.equal(r.license,'Public Domain');assert.notEqual(r.author,'Baal Shem Tov');if(r.baalShemTovRole==='teaching'){assert.ok(Object.isFrozen(r.baalShemTovChain));assert.ok(r.sourceSpeaker.includes(r.baalShemTovChain.printedSource));assert.ok(r.sourceSpeaker.includes(r.baalShemTovChain.reporter));}else assert.equal(r.baalShemTovChain,null);}
});
test('All 1,715 canonical references and every separately displayed fragment stay at their printed address',()=>{
 for(const [ref,parts] of references){const t=sel(ref);assert.deepEqual(refs(t),[ref],ref);for(const r of parts)assert.deepEqual(sel('Part '+r.excerptPart,t.scope).sources.map(x=>x.id),[r.id],ref);}
});
test('Eight positive thematic records in three languages pass transmission and exact quoted source to hidden citation metadata',()=>{
 for(const t of TOPICS){for(const q of Object.values(t.prompt)){const v=sel(q);assert.deepEqual(refs(v),t.refs,q);const w=wrapped(v);assert.ok(w.includes(t.paraphrase));assert.ok(w.includes(t.chain.printedSource));assert.ok(w.includes('personal question'));assert.match(w,/NOT a book he composed/);assert.ok(w.includes('retained'));}}
});
test('Natural theme variants are source-grounded; arbitrary personal questions stay warm without false attribution',()=>{
 for(const q of ['Can you help my Torah study feel fresh?','¿Es posible renovar el estudio de Torá?','איך לגלות התחדשות בלימוד התורה?'])exact(q,'Vaetchanan 29:1');
 for(const q of ['Can a word of prayer be a window?','¿Hay una ventana en cada palabra de oración?','מה הקשר בין צוהר לבין תיבה של תפילה?'])exact(q,'Noach 19:1');
 for(const q of ['I need help with my car battery','What is truth?','¿Hay alguna palabra?','מה זה חלון?']){const t=sel(q);assert.deepEqual(t.sources,[]);assert.match(wrapped(t),/warm ordinary conversation/);assert.match(wrapped(t),/reflection/i);}
});
test('Unlike procedural labels, source context, quoted reports, prefatory voices and ancillary Kuntres do not constitute teaching',()=>{
 for(const role of ['context','quoted','preface']){const r=rows.find(r=>r.baalShemTovRole===role),t=sel(r.ref);assert.equal(t.sources[0].baalShemTovRole,role);assert.deepEqual(t.sources[0].baalShemTovChain,null);assert.ok(t.reason);assert.match(wrapped(t),/"reviewedReadings": \[\]/);}
 const k=rows.find(r=>r.baalShemTovSubrole==='ancillary-kuntres');assert.ok(k.baalShemTovAncillary);assert.match(sel(k.ref).reason,/ancillary/i);
});
test('Explicit mixed addresses, cross-author or wrong edition fails closed; no sibling from empty Vaera 8',()=>{
 const pin=exact('Read Noach 19:1','Noach 19:1');
 for(const q of ['Vaera 8','Vaera 8:1','Read Noach 999:1','Read Keter Shem Tov Noach 1:1','Read Rashi on Noach 19:1','Noach 19:1 and Vaetchanan 29:1','Read Noach 19:1–2','Read Noach 19:1:3','Read Introduction 1:1','Read Noach 19:1 in the New York edition','Read Noach 19:1 in another translation','Génesis 1:1','Read Numbers 6:24','Read Noach 19:1 or 20:1'])assert.deepEqual(sel(q,pin.scope).sources,[],q);
 exact('Read Noach 19:1 in the Lodz 1938 edition','Noach 19:1');exact('קרא הקדמה א','Introduction 1');
});
test('Hebrew and Spanish addresses, chapter/paragraph, stage and followups preserve exact pin',()=>{
 const t=exact('נח י״ט:א','Noach 19:1');exact('נח יט:א','Noach 19:1');exact('קרא נח י״ט:א','Noach 19:1');exact('Lee Nóaj comentario 19 párrafo 1','Noach 19:1');exact('Read this parsha 19:1','Noach 19:1',null,{id:2});assert.deepEqual(sel('Read this parsha 19:1').sources,[]);
 for(const q of ['What does it mean?','¿Qué significa eso?','מה הכוונה?'])exact(q,'Noach 19:1',t.scope);
 for(const n of Object.values(NODES).filter(r=>r.parshaId)){const loc=n.availableCoordinates[0].join(':');exact('קרא '+n.canonicalHebrewTitle+' '+loc,n.node+' '+loc);exact('Lee '+n.node+' '+loc,n.node+' '+loc);}
});
test('Untrusted shard, fabricated rows, forged turn or state, and other persona cannot select this work',async()=>{
 assert.equal(isBaalShemTovOrdinary('mefaresh',{id:'baal-shem-tov',name:'Baal Shem Tov'}),true);for(const [mode,id,name] of [['character','baal-shem-tov','Baal Shem Tov'],['mefaresh','ramchal','Baal Shem Tov'],['mefaresh','baal-shem-tov','Rashi']])assert.equal(isBaalShemTovOrdinary(mode,{id,name}),false);
 assert.deepEqual(selectBaalShemTovTurn([...rows],'Noach 19:1').sources,[]);assert.equal(wrapBaalShemTovTurn({message:'x',turn:{...sel('Noach 19:1')}}),null);
 assert.deepEqual(sel('paragraph 1',{mode:'pinned',node:'noach',chapter:19}).sources,[]);const seed=[];assert.equal(expandBaalShemTovShelf(seed,[...rows]),seed);assert.equal(expandBaalShemTovShelf(seed,rows),rows);
 await assert.rejects(readBaalShemTovCorpus(raws.slice(1)));const bad=raws.slice();bad[0]=Buffer.from(bad[0]);bad[0][7]^=1;await assert.rejects(readBaalShemTovCorpus(bad));
});
test('Lazy local verified loading handles outage and deduplicates in-flight work without live Sefaria or provider calls',async()=>{
 const original=globalThis.fetch;try{globalThis.fetch=async()=>new Response(null,{status:404});assert.deepEqual(await loadBaalShemTovCorpus(),[]);const hits=[];globalThis.fetch=async(path,opts)=>{assert.equal(opts.mode,'same-origin');assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');const i=WORKS.findIndex(w=>w.path===path);assert.notEqual(i,-1);hits.push(i);return new Response(raws[i]);};const [a,b]=await Promise.all([loadBaalShemTovCorpus(),loadBaalShemTovCorpus()]);assert.equal(a,b);assert.equal(a.length,rows.length);assert.equal(await loadBaalShemTovCorpus(),a);assert.equal(hits.length,WORKS.length);}finally{globalThis.fetch=original;}
});
