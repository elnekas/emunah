import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {EDITION,WORKS,NODES,COUNTS,TOPICS,isMaorVaShemeshOrdinary,readMaorVaShemeshCorpus,loadMaorVaShemeshCorpus,expandMaorVaShemeshShelf,selectMaorVaShemeshTurn,wrapMaorVaShemeshTurn} from '../src/lib/olam-reviewed-study/maor-vashemesh-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const f=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>f('../public'+w.path)),rows=await readMaorVaShemeshCorpus(raws);
const byRef=new Map();for(const r of rows){if(!byRef.has(r.ref))byRef.set(r.ref,[]);byRef.get(r.ref).push(r);}
const ref=s=>'Maor VaShemesh, '+s,ids=t=>t.sources.map(r=>r.id),refs=t=>[...new Set(t.sources.map(r=>r.ref))];
const sel=(q,prior=null)=>{const t=selectMaorVaShemeshTurn(rows,q,prior,{id:1});assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.maorVaShemeshCorpus&&r.personaIds.join()==='maor-vashemesh'));return t};
const only=(q,s,p=null)=>{const t=sel(q,p);assert.deepEqual(refs(t),[ref(s)],q);return t};
test('One complete named Hebrew Breslau 1842 edition preserves 917 exact nonempty sources in 82 nodes and only two nested chapter groups',()=>{
 assert.equal(EDITION.exportSha256,'77a0697f4768adbe05a94df804e330661c1e8a17e9d5093aae7810f55727e281');assert.equal(EDITION.version,'Maor Vashemesh, Breslau, 1842');assert.equal(EDITION.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH001799135');assert.equal(rows.length,COUNTS.parts);assert.equal(byRef.size,917);assert.equal(Object.keys(NODES).length,82);
 let roles={},nodes={};for(const [k,rr]of byRef){let r=rr[0];roles[r.maorVaShemeshRole]=(roles[r.maorVaShemeshRole]||0)+1;nodes[r.nodeKey]=(nodes[r.nodeKey]||0)+1;for(const [i,p]of rr.entries()){assert.equal(p.ref,k);assert.equal(p.canonicalRef,k);assert.equal(p.excerptPart,i+1);assert.equal(p.excerptParts,rr.length);assert.equal(p.version,EDITION.version);assert.equal(p.license,'Public Domain');assert.ok(Object.isFrozen(p));assert.match(p.hebrew,/[א-ת]/u);assert.equal(p.chapter===null,NODES[p.nodeKey].depth===1);}}
 assert.deepEqual(roles,COUNTS.roleRefs);assert.deepEqual(nodes,Object.fromEntries(Object.entries(NODES).map(([k,n])=>[k,n.refs])));
 assert.deepEqual(Object.values(NODES).filter(n=>n.depth===2).map(n=>n.node),['Sukkot','Additions']);
 for(const [i,w]of WORKS.entries())assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);
});
test('All 917 exact coordinates and all trilingual display fragment selectors never cross their source address',()=>{
 for(const [rname,rr] of byRef){const t=sel(rname);assert.deepEqual(refs(t),[rname],rname);assert.equal(t.sources[0].id,rr[0].id);for(const [i,r]of rr.entries())for(const label of ['Part ','Fragmento ','קטע '])assert.deepEqual(ids(sel(label+(i+1),t.scope)),[r.id],rname+' '+label+(i+1));}
 const target='Yitro 17',arr=byRef.get(ref(target));assert.ok(arr.length>=2);const first=only(target+' part 1',target);const n=sel('next excerpt',first.scope);assert.equal(n.sources[0].id,arr[1].id);const last=only(target+' part '+arr.length,target);assert.equal(sel('next excerpt',last.scope).available,false);
});
test('All 54 Torah parshiot retain canonical catalog and Hebrew aliases; named two-depth nodes retain their chapter and paragraph',()=>{
 const d=JSON.parse(f('../public/olam-katan/dialogue-catalog.json'));for(const p of d.parshiyot){const candidates=Object.values(NODES).filter(n=>n.parshaId===p.id);assert.equal(candidates.length,1,p.name);const n=candidates[0];assert.deepEqual(refs(sel('קרא '+p.hebrew+' 1')),[n.stem+' 1'],p.name);}
 for(const q of ['Sukkot 1:1','Read Sukkot chapter 1 paragraph 1','Lee Sucot capítulo 1 párrafo 1','קרא סוכות פרק א פסקה א','קרא סוכות א:א'])only(q,'Sukkot 1:1');
 const s=only('Sukkot 5:1','Sukkot 5:1');assert.match(s.sources[0].sourceSpeaker,/printed heading identifies day six/);
 only('Additions 6:3','Additions 6:3',s.scope);only('Additions 8:1','Additions 8:1');
 assert.equal(byRef.get(ref('Additions 6:3'))[0].hebrew,byRef.get(ref('Additions 8:1'))[0].hebrew);
});
test('Son’s introduction, printed omissions/additions, quoted or uncertain voices and exact editorial corrections are never main author speech',()=>{
 for(const r of rows.filter(r=>r.maorVaShemeshRole!=='teaching'||r.maorVaShemeshAncillary))assert.notEqual(r.author,EDITION.authorLabel,r.ref);
 const intro=only("Introduction by the Author's Son 1","Introduction by the Author's Son 1");assert.ok(intro.sources.every(r=>r.maorVaShemeshAncillary&&r.maorVaShemeshRole!=='teaching'));assert.match(intro.sources[0].sourceSpeaker,/author’s son/);
 for(const k of ['Omissions 1','Additions 1:1']){const t=only(k,k);assert.ok(t.sources.every(r=>r.maorVaShemeshAncillary&&r.maorVaShemeshRole!=='teaching'));}
 assert.equal(only('Ki Teitzei 3','Ki Teitzei 3').sources[0].maorVaShemeshRole,'editorial');
});
test('Trilingual followup and switch, two levels only where valid, refuse unrelated work or unsupported edition/range without substitution',()=>{
 const a='Lech Lecha 7',start=only('What does Maor VaShemesh Lech Lecha 7 say?',a);
 for(const q of ['Can you explain further?','¿Podrías explicarme un poco más?','מה הכוונה?'])only(q,a,start.scope);
 for(const q of ['Lee Lej Leja párrafo 7','מאור ושמש לך לך ז','Read Lech Lecha paragraph 7'])only(q,a);
 const s=only('Sukkot 2:1','Sukkot 2:1',start.scope);only('paragraph 2','Sukkot 2:2',s.scope);only('Bereshit 1','Bereshit 1',s.scope);
 for(const q of ['Lech Lecha verse 12','Lech Lecha 12:1','Lech Lecha year 1939','Bereshit 999','Sukkot day five 1','Sukkot 1:999','Sukkot 9:1','Additions 99:1','Sukkot verse 1','Read Sukkot paragraph 1','Lech Lecha 7 and Shemot 1','Read Lech Lecha 7 in the Jerusalem 2001 edition','Read Lech Lecha 7, then compare with Golden Lamp','קרא לך לך ז והשווה עם ספר דמיוני','Read paragraph 1 of Unknown Book','Read Mesillat Yesharim paragraph 1','Read Lech Lecha 7 according to Rashi','Lech Lecha 0','Lech Lecha chapter 1','Lech Lecha 1-3','קרא בראשית 1 ושמות 1','Lee introducción de Génesis 1','What does Rashi say in Bereshit 1?','מה רש״י אומר בבראשית 1?','Lee el Libro de Manzanas 2','Additions 0:1']){const t=sel(q,start.scope);assert.deepEqual(ids(t),[],q);assert.equal(t.scope.mode,'unavailable',q);assert.deepEqual(ids(sel('Can you elaborate?',t.scope)),[],q);}
 only('Read Lech Lecha 7 from the Breslau 1842 edition',a);assert.equal(sel('Maor VaShemesh 12').available,false);
});
test('Warm ordinary practical themes stay within reviewed positive authorial anchors, never force guesses',()=>{
 for(const topic of TOPICS){assert.ok(topic.phrases.length>=3&&topic.refs.length);for(const q of topic.phrases){const t=sel(q);assert.deepEqual(new Set(refs(t)),new Set(topic.refs),q);assert.ok(t.sources.every(r=>r.maorVaShemeshRole==='teaching'&&r.maorVaShemeshSubrole==='commentary-context'));}}
 assert.equal(sel('What is my wifi password?').available,false);
});
test('Exact native role, invisible citations and warm fallback; immutable local cache validates and rejects every bad shard',async()=>{
 const fig=resolveMefaresh(JSON.parse(f('../public/olam-katan/dialogue-catalog.json')),'maor-vashemesh');assert.ok(isMaorVaShemeshOrdinary('mefaresh',fig));assert.equal(isMaorVaShemeshOrdinary('character',fig),false);assert.equal(isMaorVaShemeshOrdinary('mefaresh',{...fig,id:'rashi'}),false);
 const seed=[{id:'prior',author:'Maor VaShemesh',personaIds:['maor-vashemesh']},{id:'foreign',author:'Rashi',personaIds:['rashi']}],shelf=expandMaorVaShemeshShelf(seed,rows);assert.ok(shelf.includes(seed[0])&&!shelf.includes(seed[1]));assert.equal(shelf,expandMaorVaShemeshShelf(seed,rows));assert.equal(selectMaorVaShemeshTurn([...rows],'Lech Lecha 7').available,false);
 const grounding=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:1},lang:'en'}),q=TOPICS[0].phrases[0],t=sel(q),v=wrapMaorVaShemeshTurn({grounding,message:q,turn:t});assert.equal(extractDisplayMessage(v),q);assert.deepEqual(offeredLedgerIds(v),ids(t));assert.match(v,/warm ordinary conversation/);
 const an=annotateLedgerMessages([{role:'user',content:v},{role:'assistant',content:'A reflection. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:invented]]'}],shelf)[1];assert.deepEqual(an.ledgerSources.map(r=>r.id),[t.sources[0].id]);assert.ok(!an.content.includes('OK_SRC'));
 const miss=wrapMaorVaShemeshTurn({grounding,message:'Read Sukkot 99:1',turn:sel('Read Sukkot 99:1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/respond warmly/);
 await assert.rejects(readMaorVaShemeshCorpus(raws.slice(1)));await assert.rejects(readMaorVaShemeshCorpus([...raws].reverse()));for(let i=0;i<raws.length;i++){const b=raws.slice();b[i]=Buffer.from(b[i]);b[i][20]^=1;await assert.rejects(readMaorVaShemeshCorpus(b));}
 const map=new Map(WORKS.map((w,i)=>[w.path,raws[i]])),old=globalThis.fetch;let n=0,fail=true;
 try{globalThis.fetch=async(p,o)=>{n++;assert.ok(map.has(p));assert.equal(o.credentials,'omit');assert.equal(o.mode,'same-origin');assert.equal(o.redirect,'error');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(map.get(p));};assert.deepEqual(await loadMaorVaShemeshCorpus(),[]);fail=false;const start=n,[a,b]=await Promise.all([loadMaorVaShemeshCorpus(),loadMaorVaShemeshCorpus()]);assert.equal(n-start,WORKS.length);assert.equal(a,b);assert.equal(a.length,COUNTS.parts);assert.equal(await loadMaorVaShemeshCorpus(),a);}finally{globalThis.fetch=old}
});
