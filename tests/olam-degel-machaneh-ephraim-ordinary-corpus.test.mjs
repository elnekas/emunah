import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {EDITION,WORKS,NODES,COUNTS,TOPICS,isDegelMachanehEphraimOrdinary,readDegelMachanehEphraimCorpus,loadDegelMachanehEphraimCorpus,expandDegelMachanehEphraimShelf,selectDegelMachanehEphraimTurn,wrapDegelMachanehEphraimTurn} from '../src/lib/olam-reviewed-study/degel-machaneh-ephraim-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const f=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>f('../public'+w.path)),rows=await readDegelMachanehEphraimCorpus(raws);
const byRef=new Map();for(const r of rows){if(!byRef.has(r.ref))byRef.set(r.ref,[]);byRef.get(r.ref).push(r);}
const ref=s=>'Degel Machaneh Ephraim, '+s,ids=t=>t.sources.map(r=>r.id),refs=t=>[...new Set(t.sources.map(r=>r.ref))];
const sel=(q,prior=null)=>{const t=selectDegelMachanehEphraimTurn(rows,q,prior,{id:1});assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.degelMachanehEphraimCorpus&&r.personaIds.join()==='degel-machaneh-ephraim'));return t};
const only=(q,s,p=null)=>{const t=sel(q,p);assert.deepEqual(refs(t),[ref(s)],q);return t};
test('One complete named Hebrew Korets 1810 edition: 875 exact canonical text addresses, 84 leaf nodes, source-only image omission',()=>{
 assert.equal(EDITION.exportSha256,'3e70b422edef57f7c6a51811f617c52901558a381d8b446450a61d0d14c7e2cc');assert.equal(EDITION.version,'Degel Machaneh Ephraim, Korets, 1810');assert.equal(EDITION.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH001129557 ');assert.equal(rows.length,COUNTS.parts);assert.equal(byRef.size,875);assert.equal(Object.keys(NODES).length,84);
 let roles={},nodes={};for(const [k,rr]of byRef){let r=rr[0];roles[r.degelMachanehEphraimRole]=(roles[r.degelMachanehEphraimRole]||0)+1;nodes[r.nodeKey]=(nodes[r.nodeKey]||0)+1;for(const [i,p]of rr.entries()){assert.equal(p.ref,k);assert.equal(p.canonicalRef,k);assert.equal(p.excerptPart,i+1);assert.equal(p.excerptParts,rr.length);assert.equal(p.version,EDITION.version);assert.equal(p.license,'Public Domain');assert.equal(p.versionSource,EDITION.versionSource.trim());assert.ok(Object.isFrozen(p));assert.match(p.hebrew,/[א-ת]/u);assert.equal(p.chapter===null,NODES[p.nodeKey].depth===1);}}
 assert.deepEqual(roles,COUNTS.roleRefs);assert.deepEqual(nodes,Object.fromEntries(Object.entries(NODES).map(([k,n])=>[k,n.refs])));
 assert.deepEqual(Object.values(NODES).filter(n=>n.depth===2).map(n=>n.node),['Approbations']);assert.equal(Object.values(NODES).filter(n=>n.pathParts[0]==='Addenda on Torah').length,23);
 for(const [i,w]of WORKS.entries()){assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.doesNotMatch(raws[i].toString('utf8'),/<img|data:image|base64,/i);}
});
test('Every exact named canonical address and trilingual display fragment stays at its own locator',()=>{
 for(const [rname,rr] of byRef){const t=sel(rname);assert.deepEqual(refs(t),[rname],rname);assert.equal(t.sources[0].id,rr[0].id);for(const [i,r]of rr.entries())for(const label of ['Part ','Fragmento ','קטע '])assert.deepEqual(ids(sel(label+(i+1),t.scope)),[r.id],rname+' '+label+(i+1));}
 const target='Tzav 4',arr=byRef.get(ref(target));assert.ok(arr.length>=2);const first=only(target+' part 1',target);const n=sel('next excerpt',first.scope);assert.equal(n.sources[0].id,arr[1].id);const last=only(target+' part '+arr.length,target);assert.equal(sel('next excerpt',last.scope).available,false);
});
test('All 54 main Torah parsha aliases retain their correct section; parent-qualified Addenda and Approbations stay separate',()=>{
 const d=JSON.parse(f('../public/olam-katan/dialogue-catalog.json'));for(const p of d.parshiyot){const candidates=Object.values(NODES).filter(n=>n.parshaId===p.id&&n.pathParts.length===1);assert.equal(candidates.length,1,p.name);const n=candidates[0];assert.deepEqual(refs(sel('קרא '+p.hebrew+' 1')),[n.stem+' 1'],p.name);}
 for(const q of ['Approbations 1:1','Read Approbations chapter 1 paragraph 1','Lee Aprobaciones capítulo 1 párrafo 1','קרא הסכמות פרק א פסקה א','קרא הסכמות א:א'])only(q,'Approbations 1:1');
 const a=only('Addenda on Torah, Lech Lecha 1','Addenda on Torah, Lech Lecha 1');assert.match(a.sources[0].sourceSpeaker,/not the main parsha text/);
 only('Lech Lecha 1','Lech Lecha 1',a.scope);only('Addenda 1','Addenda 1',a.scope);only('לקוטים על התורה לך לך א','Addenda on Torah, Lech Lecha 1');
});
test('Approbations, title, transmitted and dream notebook material, editorial variants and diagram-dependent Yitro10 never become authorial speech',()=>{
 for(const r of rows.filter(r=>r.degelMachanehEphraimRole!=='teaching'||r.degelMachanehEphraimAncillary))assert.notEqual(r.author,EDITION.authorLabel,r.ref);
 const app=only('Approbations 1:1','Approbations 1:1');assert.ok(app.sources.every(r=>r.degelMachanehEphraimAncillary&&r.degelMachanehEphraimRole!=='teaching'));assert.match(app.sources[0].sourceSpeaker,/separate contributor/);
 for(const k of ['Title 1','Addenda 67','Addenda 68','Addenda 81','Addenda 82','Addenda 99']){const t=only(k,k);assert.ok(t.sources.every(r=>r.degelMachanehEphraimRole!=='teaching'));}
 const diag=only('Yitro 10','Yitro 10');assert.ok(diag.sources.every(r=>r.degelMachanehEphraimRole==='editorial'&&r.degelMachanehEphraimSubrole==='diagram-dependent-source-only'));assert.match(diag.sources[0].sourceSpeaker,/two diagrams/);assert.ok(diag.sources.every(r=>!/<img|data:image|base64,/i.test(r.hebrew)));
 const v=only('Vayeshev 12','Vayeshev 12');assert.ok(v.sources.every(r=>r.degelMachanehEphraimRole!=='teaching'));
});
test('Trilingual followup and switching pin exact source coordinates; unsupported editions, foreign works, verse or ambiguous addenda never substitute',()=>{
 const a='Lech Lecha 1',start=only('What does Degel Machaneh Ephraim Lech Lecha 1 say?',a);
 for(const q of ['Can you explain further?','¿Podrías explicarme un poco más?','מה הכוונה?'])only(q,a,start.scope);
 for(const q of ['Lee Lej Leja párrafo 1','דגל מחנה אפרים לך לך א','Read Lech Lecha paragraph 1'])only(q,a);
 const s=only('Approbations 1:1','Approbations 1:1',start.scope);only('paragraph 2','Approbations 1:2',s.scope);only('Bereshit 1','Bereshit 1',s.scope);
 for(const q of ['Lech Lecha verse 1','Lech Lecha 1:1','Addenda on Torah Lech Lecha 1:1','Lech Lecha year 1939','Bereshit 999','Approbations 1:999','Approbations 999:1','Approbations verse 1','Read Approbations paragraph 1','Read Addenda on Torah','Read Addenda on Torah Bereshit 1','Lech Lecha 1 and Shemot 1','Read Lech Lecha 1 in the Jerusalem 2001 edition','Read Lech Lecha 1, then compare with Golden Lamp','קרא לך לך א והשווה עם ספר דמיוני','Read paragraph 1 of Unknown Book','Read Mesillat Yesharim paragraph 1','Read Lech Lecha 1 according to Rashi','Lech Lecha 0','Lech Lecha chapter 1','Lech Lecha 1-3','קרא בראשית 1 ושמות 1','Lee introducción de Génesis 1','What does Rashi say in Bereshit 1?','מה רש״י אומר בבראשית 1?','Lee el Libro de Manzanas 2','Approbations 0:1']){const t=sel(q,start.scope);assert.deepEqual(ids(t),[],q);assert.equal(t.scope.mode,'unavailable',q);assert.deepEqual(ids(sel('Can you elaborate?',t.scope)),[],q);}
 only('Read Lech Lecha 1 from the Korets 1810 edition',a);assert.equal(sel('Degel Machaneh Ephraim 12').available,false);
});
test('Warm ordinary practical themes are limited to reviewed authorial anchored interpretation, never automatically transmit other speakers',()=>{
 for(const topic of TOPICS){assert.ok(topic.phrases.length>=3&&topic.refs.length);for(const q of topic.phrases){const t=sel(q);assert.deepEqual(new Set(refs(t)),new Set(topic.refs),q);assert.ok(t.sources.every(r=>r.degelMachanehEphraimRole==='teaching'&&r.degelMachanehEphraimSubrole==='commentary-context'));}}
 assert.equal(sel('What is my wifi password?').available,false);
});
test('Exact native role, invisible citations and warm fallback; all invalid local immutable shards fail closed',async()=>{
 const fig=resolveMefaresh(JSON.parse(f('../public/olam-katan/dialogue-catalog.json')),'degel-machaneh-ephraim');assert.ok(isDegelMachanehEphraimOrdinary('mefaresh',fig));assert.equal(isDegelMachanehEphraimOrdinary('character',fig),false);assert.equal(isDegelMachanehEphraimOrdinary('mefaresh',{...fig,id:'rashi'}),false);
 const seed=[{id:'prior',author:'Degel Machaneh Ephraim',personaIds:['degel-machaneh-ephraim']},{id:'foreign',author:'Rashi',personaIds:['rashi']}],shelf=expandDegelMachanehEphraimShelf(seed,rows);assert.ok(shelf.includes(seed[0])&&!shelf.includes(seed[1]));assert.equal(shelf,expandDegelMachanehEphraimShelf(seed,rows));assert.equal(selectDegelMachanehEphraimTurn([...rows],'Lech Lecha 1').available,false);
 const grounding=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:1},lang:'en'}),q=TOPICS[0].phrases[0],t=sel(q),v=wrapDegelMachanehEphraimTurn({grounding,message:q,turn:t});assert.equal(extractDisplayMessage(v),q);assert.deepEqual(offeredLedgerIds(v),ids(t));assert.match(v,/warm ordinary conversation/);
 const an=annotateLedgerMessages([{role:'user',content:v},{role:'assistant',content:'A reflection. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:invented]]'}],shelf)[1];assert.deepEqual(an.ledgerSources.map(r=>r.id),[t.sources[0].id]);assert.ok(!an.content.includes('OK_SRC'));
 const miss=wrapDegelMachanehEphraimTurn({grounding,message:'Read Approbations 99:1',turn:sel('Read Approbations 99:1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/respond warmly/);
 await assert.rejects(readDegelMachanehEphraimCorpus(raws.slice(1)));await assert.rejects(readDegelMachanehEphraimCorpus([...raws].reverse()));for(let i=0;i<raws.length;i++){const b=raws.slice();b[i]=Buffer.from(b[i]);b[i][20]^=1;await assert.rejects(readDegelMachanehEphraimCorpus(b));}
 const map=new Map(WORKS.map((w,i)=>[w.path,raws[i]])),old=globalThis.fetch;let n=0,fail=true;
 try{globalThis.fetch=async(p,o)=>{n++;assert.ok(map.has(p));assert.equal(o.credentials,'omit');assert.equal(o.mode,'same-origin');assert.equal(o.redirect,'error');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(map.get(p));};assert.deepEqual(await loadDegelMachanehEphraimCorpus(),[]);fail=false;const start=n,[a,b]=await Promise.all([loadDegelMachanehEphraimCorpus(),loadDegelMachanehEphraimCorpus()]);assert.equal(n-start,WORKS.length);assert.equal(a,b);assert.equal(a.length,COUNTS.parts);assert.equal(await loadDegelMachanehEphraimCorpus(),a);}finally{globalThis.fetch=old}
});
