import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {isTzadokOrdinary,loadTzadokCorpus,readTzadokCorpus,selectTzadokTurn,wrapTzadokTurn,expandTzadokShelf,WORKS} from '../src/lib/olam-reviewed-study/tzadok-ordinary-corpus.mjs';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)), filepaths=Object.values(WORKS).map(w=>['source-he.json','edition.json'].map(f=>w.dir+f)),raws=filepaths.map(ps=>ps.map(f=>read('../public'+f))), rows=await readTzadokCorpus(raws);
const fig=resolveMefaresh(JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),'rabbi-tzadok');
const byRef=new Map();for(const r of rows){const a=byRef.get(r.ref)||[];a.push(r);byRef.set(r.ref,a)}
const sel=(q,p=null)=>{const t=selectTzadokTurn(rows,q,p,{id:9});assert.ok(t.sources.every(r=>r.tzadokCorpus&&r.personaIds.join(',')==='rabbi-tzadok'));assert.ok(t.sources.length<=6&&t.sources.reduce((a,r)=>a+r.hebrew.length,0)<=6500);return t};
const ids=t=>t.sources.map(r=>r.id),only=(q,ref,p=null)=>{const t=sel(q,p);assert.ok(t.available,q+': '+t.reason);assert.deepEqual([...new Set(t.sources.map(r=>r.ref))],[ref],q);return t};
const a='Resisei Layla ',b='Tzidkat HaTzadik ',words=s=>s.replace(/[\s]+/gu,' ').trim();
test('Two separately named PD editions reconstruct all 420 exact sources from 846 immutable display fragments without touching explicit reader files',()=>{
 assert.equal(byRef.size,420);assert.equal(rows.length,846);assert.equal(new Set(rows.map(r=>r.id)).size,846);
 const byRole={},wh={},special=[];for(const [ref,rr] of byRef){const r=rr[0];wh[r.tzadokTitle]=(wh[r.tzadokTitle]||0)+1;if(rr.every(x=>!['teaching','quoted'].includes(x.tzadokRole)))special.push(ref);for(const x of rr)byRole[x.tzadokRole]=(byRole[x.tzadokRole]||0)+1}assert.deepEqual(wh,{resisei:149,tzidkat:271});assert.equal(special.length,15);assert.equal(byRole.quoted,615);assert.equal(byRole.teaching,216);
 for(const [i,w] of Object.values(WORKS).entries()){
  assert.equal(createHash('sha256').update(raws[i][0]).digest('hex'),w.sourceSHA);assert.equal(createHash('sha256').update(raws[i][1]).digest('hex'),w.metaSHA);
  const original=JSON.parse(raws[i][0]),edition=JSON.parse(raws[i][1]);assert.equal(edition.editionTitle,w.version);
  for(const x of original){const rr=byRef.get(x.ref),clear=x.he.replace(/<\/?(?:b|small|i)>/gu,'');
   assert.equal(words(rr.map(r=>r.hebrew).join(' ')),words(clear),x.ref);let p=0;
   for(const [i,r] of rr.entries()){assert.ok(!clear.slice(p,r.offsetStart).trim());assert.equal(r.hebrew,clear.slice(r.offsetStart,r.offsetEnd));assert.equal(r.excerptPart,i+1);assert.equal(r.excerptParts,rr.length);assert.equal(r.url,x.url);assert.equal(r.versionSource,w.versionSource);assert.equal(r.version,w.version);assert.equal(r.license,'Public Domain');assert.ok(Object.isFrozen(r));p=r.offsetEnd}
  }
 }});
test('Every exact canonical locator is retrievable, even the eight marked omissions, two distinct editor voices and colophons',()=>{
 for(const [ref,rr] of byRef){const t=only(ref,ref);assert.equal(t.sources[0].id,rr[0].id)}
 for(const q of ['Tzidkat HaTzadick 1:3','Tzidkat HaTzadik chapter 1 verse 3','צדקת הצדיק פרק א פסוק ג','צדקת הצדיק א׳:ג׳','Tzidkat HaTzadik capítulo 1 versículo 3'])only(q,b+'1:3');
 for(const q of ['Resisei Layla chapter 2 paragraph 1','capítulo dos de Resisei Layla','רסיסי לילה פרק ב פסקה א'])only(q,a+'2:1');
 for(const [ref,role] of [[b+'1:1','structure'],[b+'1:2','structure'],[b+'264:2','structure'],[b+'264:3','editorial'],[b+'264:4','editorial'],[a+'58:7','structure'],[b+'54:1','editorial'],...([69,74,75,103,105,146,162,163].map(c=>[b+c+':1','missing']))]){const r=only(ref,ref).sources[0];assert.equal(r.tzadokRole,role,ref);assert.notEqual(r.author,'Rabbi Tzadok');if(ref===b+'54:1')assert.match(r.sourceSpeaker,/continues into exposition/)}
 assert.match(only(b+'264:3',b+'264:3').sources[0].sourceSpeaker,/round-parenthetical.*square brackets/);
});
test('Pin, follow up, explicitly switch, page, reset or hold an unknown title without silently crossing work or role',()=>{
 const fst=only(a+'2:1',a+'2:1');for(const q of ['Explain it','Can you explain that further?','¿Podrías explicarme un poco más?','מה זה אומר בעצם?'])only(q,a+'2:1',fst.scope);
 for(const q of ['Now the same place in Tzidkat HaTzadik','Now the same location in Tzidkat HaTzadik','Ahora el mismo lugar en Tzidkat HaTzadik','עכשיו אותו מקום בצדקת הצדיק'])only(q,b+'2:1',fst.scope);
 for(const q of ['Chapter 3 of Imaginary Book','Resisei Layla, Fantasy 2','Tzidkat HaTzadik Frogbible 1:3','Resisei Layla 1:1 of Walrus','Read Unknown 4','פרק ב בספר דמיוני','ספר דמיוני פרק ב','Pri Tzadik 2','Libro de la luna capítulo 2','chapter -1','Lee capítulo menos 1 de Resisei Layla','Resisei Layla 1:1-2','Resisei Layla 1:1:7','Resisei Layla 100:1','Tzidkat HaTzadik 1:4','Resisei Layla 1:1 and 2:2','Resisei Layla and Tzidkat HaTzadik 2:1']){const bad=sel(q,fst.scope);assert.equal(bad.available,false,q);assert.equal(sel('Explain that',bad.scope).available,false,q)}
 assert.equal(sel('chapter 3',{...fst.scope,owner:'rashi'}).available,false);assert.equal(sel('אותי',fst.scope).scope.mode,'broad');assert.equal(sel('באופן כללי',fst.scope).scope.mode,'broad');
 const concrete=Object.keys(WORKS).map(k=>[...byRef.values()].find(rr=>rr[0].tzadokTitle===k&&rr.length>2));for(const rr of concrete){
  const r=rr[0],f=only(r.ref+' excerpt 1',r.ref);assert.deepEqual(ids(f),[r.id]);
  for(const q of ['next excerpt','siguiente fragmento','הקטע הבא']){const p=only(q,r.ref,f.scope);assert.equal(p.sources[0].id,rr[1].id);assert.deepEqual(ids(only('previous excerpt',r.ref,p.scope)),[r.id]);}
  assert.equal(sel('excerpt 999',f.scope).available,false);const fin=only(r.ref+' excerpt '+rr.length,r.ref);assert.equal(sel('next excerpt',fin.scope).available,false);
 }
});
test('Warm practical EN ES HE retrieval uses source-bearing exposition and context, never a decorative citation or editor note',()=>{
 for(const [w,...qs] of [[b+'1:3','How can I take the first step?','¿Cómo doy el primer paso?','איך לתפוס רגע של התעוררות ולהתחיל בעבודת השם?'],[a+'1:1','When I feel lonely, how can Torah study be a companion?','Me siento sola, ¿qué hago?','כשאני מרגיש בודד איך לימוד תורה יכול לתת לי חברה?'],[b+'154:1','Is it wrong to believe in myself?','¿Cómo puedo creer en mí?','איך ללמוד להאמין בעצמי?','באופן כללי, אני לא מאמין בעצמי','אני לא מאמינה בעצמי'],[b+'12:1','How can I start again after I failed?','¿Cómo volver a empezar?','איך להתחיל מחדש אחרי שנכשלתי?'],[a+'12:1','How can I pray?','¿Cómo puedo rezar?','איך אני יכול להתפלל?']]){
  for(const q of qs){const t=sel(q);assert.ok(t.sources.some(r=>r.ref===w),q+' '+t.sources.map(r=>r.ref));assert.ok(t.sources.every(r=>['teaching','quoted'].includes(r.tzadokRole)),q);assert.deepEqual(ids(sel('go on',t.scope)),ids(t));}}
 assert.equal(sel('What is my wifi passphrase?').available,false);
 const old=only(b+'154:1',b+'154:1');const fresh=sel('In general, I feel lonely',old.scope);assert.equal(fresh.scope.mode,'broad');assert.equal(fresh.sources[0].ref,a+'1:1');
});
test('Strict native sage identity, scoped historical offers, source card provenance, warmth when a source is unavailable',()=>{
 assert.ok(isTzadokOrdinary('mefaresh',fig));for(const [m,f] of [['character',fig],['mefaresh',{...fig,name:'Tzadok'}],['mefaresh',{...fig,id:'zadok'}]])assert.equal(isTzadokOrdinary(m,f),false);
 const seed=[{id:'tz-prior',author:'Rabbi Tzadok',personaIds:['rabbi-tzadok']},{id:'fake',author:'Rashi',personaIds:['rashi']}],s=expandTzadokShelf(seed,rows);assert.ok(s.includes(seed[0])&&!s.includes(seed[1]));assert.equal(s,expandTzadokShelf(seed,rows));assert.equal(selectTzadokTurn([...rows],'Resisei Layla 1:1').available,false);
 const g=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:9},lang:'en'}),q='I feel alone',t=sel(q),v=wrapTzadokTurn({grounding:g,message:q,turn:t});assert.equal(extractDisplayMessage(v),q);assert.deepEqual(offeredLedgerIds(v),ids(t));assert.match(v,/warm ordinary/);assert.match(v,/round-parenthetical/);
 const annotated=annotateLedgerMessages([{role:'user',content:v},{role:'assistant',content:'An interpretation. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:made-up]]'}],rows)[1];assert.deepEqual(annotated.ledgerSources.map(r=>r.id),[t.sources[0].id]);assert.ok(!annotated.content.includes('OK_SRC'));
 const miss=wrapTzadokTurn({grounding:g,message:'Pri Tzadik 3:1',turn:sel('Pri Tzadik 3:1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/answer helpfully/);assert.doesNotMatch(miss,/Not enough evidence to attribute/);
});
test('Hash-pinned four same-origin files: fail closed on mixed editions, retry after load failure, coalesce successful loads',async()=>{
 const altered=raws.map(([a,e])=>[Buffer.from(a),Buffer.from(e)]);altered[1][0][41]^=1;await assert.rejects(readTzadokCorpus(altered),/Wrong local/);await assert.rejects(readTzadokCorpus([raws[0],raws[0]]),/Wrong local/);
 const files=new Map(filepaths.flatMap((ps,i)=>ps.map((p,j)=>[p,raws[i][j]])));let n=0,fail=true;const orig=globalThis.fetch;
 try{globalThis.fetch=async(p,o)=>{n++;assert.ok(files.has(p));assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.equal(o.mode,'same-origin');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(files.get(p))};assert.deepEqual(await loadTzadokCorpus(),[]);fail=false;const [a,b]=await Promise.all([loadTzadokCorpus(),loadTzadokCorpus()]);assert.equal(a,b);assert.equal(a,await loadTzadokCorpus());assert.equal(n,8);assert.equal(a.length,846)}finally{globalThis.fetch=orig}
});
