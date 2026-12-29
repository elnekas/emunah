import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash,webcrypto} from 'node:crypto';
import {EDITION,WORKS,NODES,COUNTS,TOPICS,isKedushatLeviOrdinary,readKedushatLeviCorpus,loadKedushatLeviCorpus,expandKedushatLeviShelf,selectKedushatLeviTurn,wrapKedushatLeviTurn} from '../src/lib/olam-reviewed-study/kedushat-levi-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const f=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>f('../public'+w.path)),rows=await readKedushatLeviCorpus(raws);
const byRef=new Map();for(const r of rows){if(!byRef.has(r.ref))byRef.set(r.ref,[]);byRef.get(r.ref).push(r);}
const ref=s=>'Kedushat Levi, '+s,ids=t=>t.sources.map(r=>r.id),refs=t=>[...new Set(t.sources.map(r=>r.ref))];
const sel=(q,prior=null)=>{const t=selectKedushatLeviTurn(rows,q,prior,{id:1});assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.kedushatLeviCorpus&&r.personaIds.join()==='kedushat-levi'));return t};
const only=(q,s,p=null)=>{const t=sel(q,p);assert.deepEqual(refs(t),[ref(s)],q);return t};
test('One immutable named Hebrew Munkatch edition: exact 1482 paragraphs, 1676 parts, 85 nodes and 18 local source files',()=>{
 assert.equal(EDITION.exportSha256,'f867a640d6c3048cf789db93a353d0a198b5392749cddd609340ae3dcf13d291');assert.equal(EDITION.version,'Kedushat Levi - Munkatch 1939');assert.equal(EDITION.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH001224946');assert.equal(WORKS.length,18);assert.equal(rows.length,1676);assert.equal(byRef.size,1482);assert.equal(Object.keys(NODES).length,85);assert.equal(COUNTS.heldMatchesAfterSmallRemoval,1430);assert.equal(COUNTS.extraNewEditionRefs,51);
 let roles={},nodes={};for(const [k,rr]of byRef){let r=rr[0];roles[r.kedushatLeviRole]=(roles[r.kedushatLeviRole]||0)+1;nodes[r.nodeKey]=(nodes[r.nodeKey]||0)+1;for(const [i,p]of rr.entries()){assert.equal(p.ref,k);assert.equal(p.canonicalRef,k);assert.equal(p.excerptPart,i+1);assert.equal(p.excerptParts,rr.length);assert.equal(p.version,EDITION.version);assert.equal(p.license,'Public Domain');assert.ok(Object.isFrozen(p));assert.match(p.hebrew,/[א-ת]/u);assert.equal(p.chapter,null);}}
 assert.deepEqual(roles,COUNTS.roleRefs);assert.deepEqual(nodes,Object.fromEntries(Object.entries(NODES).map(([k,n])=>[k,n.refs])));assert.equal(roles.teaching,23);
 for(const [i,w]of WORKS.entries())assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);
});
test('Every canonical paragraph and all trilingual fragment selections are exact without crossing sections or paragraphs',()=>{
 for(const [ref_,rr] of byRef){const t=sel(ref_);assert.deepEqual(refs(t),[ref_],ref_);assert.equal(t.sources[0].id,rr[0].id);for(const [i,r]of rr.entries())for(const label of ['Part ','Fragmento ','קטע '])assert.deepEqual(ids(sel(label+(i+1),t.scope)),[r.id],ref_+' '+label+(i+1));}
 const target='Exodus, Shemot 14',arr=byRef.get(ref(target));assert.ok(arr.length>=2);const first=only(target+' part 1',target);const n=sel('next excerpt',first.scope);assert.equal(n.sources[0].id,arr[1].id);const last=only(target+' part '+arr.length,target);assert.equal(sel('next excerpt',last.scope).available,false);
});
test('All 54 actual Torah parsha sections match catalog Hebrew and canonical source paths, independent of season or cycle',()=>{
 const d=JSON.parse(f('../public/olam-katan/dialogue-catalog.json'));for(const p of d.parshiyot){const candidates=Object.values(NODES).filter(n=>n.parshaId===p.id);assert.equal(candidates.length,1,p.name);const n=candidates[0];assert.deepEqual(refs(sel('קרא '+p.hebrew+' 1')),[n.stem+' 1'],p.name);}
 const pur=only('Kedushot for Purim, Kedusha Rishona 1','Kedushot for Purim, Kedusha Rishona 1');
 only('קדושות לחנוכה קדושה ראשונה א','Kedushot for Chanukah, Kedusha Rishona 1',pur.scope);assert.equal(sel('Kedusha Rishona 1',pur.scope).available,false);assert.equal(sel('קדושה ראשונה א',pur.scope).available,false);
 only('Haftarah of Nitzavim 1','Deuteronomy, Haftarah of Nitzavim 1');only('Nitzavim 1','Deuteronomy, Nitzavim 1');
});
test('Distinct ancillary, quoted, uncertain attribution and edition variants never become the main speaker',()=>{
 for(const r of rows.filter(r=>r.kedushatLeviRole!=='teaching'||r.kedushatLeviAncillary))assert.notEqual(r.author,EDITION.authorLabel,r.ref);
 for(const k of ['Letters of Approbation 1','Kedushot for Purim, Introduction 1','Explanations of Aggadot 1']){const t=only(k,k);assert.ok(t.sources.every(r=>r.kedushatLeviAncillary&&r.kedushatLeviRole!=='teaching'))}
 const variant=only('Genesis, Homilies for Chanukah 24','Genesis, Homilies for Chanukah 24');assert.equal(variant.sources[0].kedushatLeviRole,'editorial');assert.match(variant.sources[0].sourceSpeaker,/one Hebrew letter/);
 const held=only('Kedushot for Purim, Kedusha Shlishit 6','Kedushot for Purim, Kedusha Shlishit 6');assert.equal(held.sources[0].kedushatLeviRole,'quoted');
 const missing=rows.find(r=>r.kedushatLeviSubrole==='missing-ending-not-reconstructed');assert.ok(missing&&missing.kedushatLeviRole==='editorial');
});
test('Trilingual ordinary natural followup, explicit scope switch, bad editions/locators/works and failed pin do not substitute',()=>{
 const a='Genesis, Lech Lecha 12',start=only('What does Kedushat Levi Lech Lecha 12 say?',a);
 for(const q of ['Can you explain further?','¿Podrías explicarme un poco más?','מה הכוונה?'])only(q,a,start.scope);
 for(const q of ['Lee Lej Leja párrafo 12','קדושת לוי לך לך יב','Read Lech Lecha paragraph 12'])only(q,a);
 for(const q of ['Read Likutim 56','Lee Likutim párrafo 56','קרא ליקוטים נו'])only(q,'Likutim 56',start.scope);
 for(const q of ['Lech Lecha verse 12','Lech Lecha 12:1','Lech Lecha year 1939','Bamidbar 999','Kedusha Rishona 1','Lech Lecha 12 and Shemot 1','Read Lech Lecha 12 in the Jerusalem 2001 edition','Read Lech Lecha 12, then compare with Golden Lamp','קרא לך לך יב והשווה עם ספר דמיוני','Read paragraph 1 of Unknown Book','Read Mesillat Yesharim paragraph 1','Read Lech Lecha 12 according to Rashi','Lech Lecha 0','Lech Lecha 1-3','קרא בראשית 1 ושמות 1','Lee introducción de Génesis 1','What does Rashi say in Barashit 1?','מה רש״י אומר בבראשית 1?','Lee el Libro de Manzanas 2','Lee cartas de aprobación 11']){const t=sel(q,start.scope);assert.deepEqual(ids(t),[],q);assert.equal(t.scope.mode,'unavailable',q);assert.deepEqual(ids(sel('Can you elaborate?',t.scope)),[],q);}
 only('Read Lech Lecha 12 from the Munkatch 1939 edition',a);assert.equal(sel('Kedushat Levi 12').available,false);
});
test('Eight practical themes offer only eleven independently reviewed anchor passages in three languages; no forced guess',()=>{
 const cases=[['How do love and awe of Hashem work together?','¿Cómo se relacionan el amor y la reverencia a Hashem?','איך יראת ה׳ ואהבת ה׳ משתלבות?'],['Why express joy through words and song?','¿Por qué expresar la alegría con palabras y canto?','מדוע לבטא שמחה בדיבור ובשירה?','איך אפשר לחזק את השמחה בדיבור ובשירה?'],['Can I aspire to be righteous even now?','¿Puedo aspirar a ser justo?','אני רוצה להיות צדיק'],['How can I redirect desire to serve Hashem?','¿Puedo transformar el deseo?','איך להפנות את התאווה?'],['What helps with clarity when uncertain?','¿Cómo lograr claridad cuando dudo?','מה לעשות כשאני מסופק?'],['What is the joy of Shabbat itself?','¿Qué es el deleite del Shabat?','מהו עונג השבת?'],['How does intention in giving matter?','¿Cómo importa la intención al dar?','מהי הכוונה בנתינה?'],['What is divine concealment?','¿Qué es el ocultamiento divino?','מהו צמצום?']];
 for(const [i,qs]of cases.entries())for(const q of qs){const t=sel(q);assert.deepEqual(new Set(refs(t)),new Set(TOPICS[i].refs),q);assert.ok(t.sources.every(r=>r.kedushatLeviRole==='teaching'&&r.kedushatLeviSubrole==='commentary-context'));}
 assert.equal(sel('What is my wifi password?').available,false);
});
test('Native role isolation, warm no-source fallback, exact invisible source offers and all immutable local-cache failures',async()=>{
 const fig=resolveMefaresh(JSON.parse(f('../public/olam-katan/dialogue-catalog.json')),'kedushat-levi');assert.ok(isKedushatLeviOrdinary('mefaresh',fig));assert.equal(isKedushatLeviOrdinary('character',fig),false);assert.equal(isKedushatLeviOrdinary('mefaresh',{...fig,id:'rashi'}),false);
 const seed=[{id:'prior',author:'Kedushat Levi',personaIds:['kedushat-levi']},{id:'foreign',author:'Rashi',personaIds:['rashi']}],shelf=expandKedushatLeviShelf(seed,rows);assert.ok(shelf.includes(seed[0])&&!shelf.includes(seed[1]));assert.equal(shelf,expandKedushatLeviShelf(seed,rows));assert.equal(selectKedushatLeviTurn([...rows],'Lech Lecha 12').available,false);
 const grounding=buildGroundingPayload({mode:'mefaresh',figure:fig,parsha:{id:1},lang:'en'}),q='How do love and awe work together?',t=sel(q),v=wrapKedushatLeviTurn({grounding,message:q,turn:t});assert.equal(extractDisplayMessage(v),q);assert.deepEqual(offeredLedgerIds(v),ids(t));assert.match(v,/warm ordinary conversation/);
 const an=annotateLedgerMessages([{role:'user',content:v},{role:'assistant',content:'A reflection. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:invented]]'}],shelf)[1];assert.deepEqual(an.ledgerSources.map(r=>r.id),[t.sources[0].id]);assert.ok(!an.content.includes('OK_SRC'));
 const miss=wrapKedushatLeviTurn({grounding,message:'Kedusha Rishona 1',turn:sel('Kedusha Rishona 1')});assert.deepEqual(offeredLedgerIds(miss),[]);assert.match(miss,/respond warmly/);
 await assert.rejects(readKedushatLeviCorpus(raws.slice(1)));await assert.rejects(readKedushatLeviCorpus([...raws].reverse()));for(let i=0;i<raws.length;i++){const b=raws.slice();b[i]=Buffer.from(b[i]);b[i][20]^=1;await assert.rejects(readKedushatLeviCorpus(b));}
 const map=new Map(WORKS.map((w,i)=>[w.path,raws[i]])),old=globalThis.fetch;let n=0,fail=true;
 try{globalThis.fetch=async(p,o)=>{n++;assert.ok(map.has(p));assert.equal(o.credentials,'omit');assert.equal(o.mode,'same-origin');assert.equal(o.redirect,'error');assert.ok(o.signal);return fail?new Response(null,{status:404}):new Response(map.get(p));};assert.deepEqual(await loadKedushatLeviCorpus(),[]);fail=false;const start=n,[a,b]=await Promise.all([loadKedushatLeviCorpus(),loadKedushatLeviCorpus()]);assert.equal(n-start,WORKS.length);assert.equal(a,b);assert.equal(a.length,1676);assert.equal(await loadKedushatLeviCorpus(),a);}finally{globalThis.fetch=old}
});
