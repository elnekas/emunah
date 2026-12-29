import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,EDITIONS,COUNTS,NODES,isBaalHaTurimOrdinary,loadBaalHaTurimCorpus,readBaalHaTurimCorpus,fetchBaalHaTurimCorpus,selectBaalHaTurimTurn,expandBaalHaTurimShelf,wrapBaalHaTurimTurn} from '../src/lib/olam-reviewed-study/baal-haturim-ordinary-corpus.mjs';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),all=await readBaalHaTurimCorpus(raws),byRef=new Map(),rows=raws.flatMap(b=>JSON.parse(b).segments),byId=new Map(rows.map(r=>['baal-haturim-'+r.id,r]));
const catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=resolveMefaresh(catalog,'baal-haturim');
for(const r of all){const lst=byRef.get(r.ref)||[];lst.push(r);byRef.set(r.ref,lst)}
const pick=(q,p=null)=>{const t=selectBaalHaTurimTurn(all,q,p,{id:24});assert.ok(t.sources.length<=6);assert.ok(t.sources.reduce((a,b)=>a+b.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.baalHaTurimCorpus&&r.personaIds.join(',')==='baal-haturim'));return t};
const k=s=>"Kitzur Ba'al HaTurim on "+s,u=s=>'Tur HaArokh, '+s,ids=t=>t.sources.map(r=>r.id),only=(q,ref,p=null)=>{const t=pick(q,p);assert.ok(t.available,q+': '+t.reason);assert.deepEqual([...new Set(t.sources.map(r=>r.ref))],[ref],q);return t};
test('Baal HaTurim complete exact PD editions, immutable source fragments, no overlap of retired and eligible IDs',()=>{
 assert.equal(byRef.size,5486);assert.equal(all.length,5505);assert.equal(WORKS.length,13);assert.equal(NODES.length,11);assert.equal(EDITIONS.length,6);assert.equal(COUNTS.retiredOldIds,2515);
 const rr={},wr={};for(const a of byRef.values()){const r=a[0];wr[r.baalHaTurimTitle]=(wr[r.baalHaTurimTitle]||0)+1;rr[r.baalHaTurimRole]=(rr[r.baalHaTurimRole]||0)+1;assert.deepEqual(a.map(v=>v.excerptPart),Array.from({length:a.length},(_,i)=>i+1));assert.ok(a.every(v=>v.excerptParts===a.length))}
 assert.deepEqual(rr,COUNTS.roleRefs);assert.deepEqual(wr,{kitzur:2643,tur:2843});assert.ok(rr.structure>=4);
 for(const [i,w] of WORKS.entries()){assert.equal(raws[i].length,w.bytes);assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256)}
 for(const r of all){const a=byId.get(r.id);assert.equal(r.ref,a.ref);assert.equal(r.hebrew,a.hebrew);assert.equal(r.url,a.url);assert.equal(r.baalHaTurimRole,a.role);assert.equal(r.baalHaTurimTitle,a.workKey);assert.equal(r.baalHaTurimSubrole,a.subrole);assert.ok(!r.url.startsWith('http:'));assert.equal(r.license,'Public Domain');assert.ok(Object.isFrozen(r));assert.ok(r.id.startsWith(a.origin==='archived-exact'?'baal-haturim-ok3-':'baal-haturim-restored-'))}
});
test('Every exact native reference is addressable without a cross-title substitution; canonical numerals, intro, editor and quoted roles',()=>{
 for(const [ref,rs] of byRef){const t=only(ref,ref);assert.equal(t.sources[0].id,rs[0].id,ref)}
 for(const q of ['Kitzur, Lev 1:1:1','Kitzur sobre Levítico capítulo 1 versículo 1 comentario 1','קיצור בעל הטורים על ויקרא א׳:א׳:א׳','קיצור בעל הטורים ויקרא פרק א פסוק א פירוש א'])only(q,k('Leviticus 1:1:1'));
 for(const q of ['טור הארוך בראשית א:א:א','Tur HaArokh Genesis 1:1:1','Comentario largo sobre Génesis 1:1:1'])only(q,u('Genesis 1:1:1'));
 const intro=only('הקדמה של טור הארוך',u('Introduction 1'));assert.equal(intro.sources[0].baalHaTurimRole,'preface');assert.match(intro.sources[0].author,/Yaakov/);
 for(const q of ['Tur HaArokh, Introduction 2','Kitzur Introduction 1','Genesis 1:1','Kitzur Genesis 1:1:450'])assert.equal(pick(q).available,false,q);
 const q=only('Tur HaArokh Genesis 28:12:1',u('Genesis 28:12:1')).sources[0];assert.equal(q.baalHaTurimRole,'quoted');assert.notEqual(q.author,'Rabbi Yaakov ben Asher');assert.match(q.sourceSpeaker,/earlier voice/);
 for(const rs of byRef.values())if(rs[0].baalHaTurimRole==='structure'){const r=only(rs[0].ref,rs[0].ref).sources[0];assert.match(r.author,/edition material/);assert.match(r.sourceSpeaker,/Structural/)}
});
test('Requests can explicitly switch, continue or compare across distinct commentaries; unknown and out-of-scope requests cannot inherit stale citations',()=>{
 const first=only('Kitzur Genesis 1:1:1',k('Genesis 1:1:1'));only('Explain it',k('Genesis 1:1:1'),first.scope);
 const other=only('Now the long commentary on the same verse',u('Genesis 1:1:1'),first.scope);only('Come back to the short commentary on the same passage',k('Genesis 1:1:1'),other.scope);
 for(const q of ['both commentaries on Genesis 1:1:1','ambos comentarios sobre Génesis 1:1:1','השווה בין קיצור בעל הטורים וטור הארוך בראשית א:א:א']){const t=pick(q);assert.deepEqual([...new Set(t.sources.map(r=>r.ref))],[k('Genesis 1:1:1'),u('Genesis 1:1:1')],q)}
 const x=only('Tur HaArokh Deuteronomy 30:19:1',u('Deuteronomy 30:19:1'));const switched=pick('Kitzur',x.scope);assert.ok(switched.sources.every(r=>r.baalHaTurimTitle==='kitzur'));assert.equal(switched.scope.targets[0].book,null);
 for(const q of ['Arba’ah Turim chapter 1','Tur Orach Chaim 21','Ba’al HaTurim on Genesis 1:1:1','unabridged Baal HaTurim','Ruth 1:1','Rut 1:1','רות א:א','שמואל א:ב','Sforno on Genesis 1:1','Isaiah 42:1','Read Alien 44:2','Tur HaArokh, Alien 1','Now read chapter 2 of Doughnut','Lee Génesis 1:1:1 en Rashi','What does Rashi say here?','Compare Kitzur and Tur HaArokh on Genesis 1:1:1 and 1:1:999','Compara Kitzur y Tur HaArokh en Génesis 1:1:1 y 1:1:999','השווה קיצור וטור הארוך על בראשית 1:1:1 וגם 1:1:999','Book of Nowhere chapter 1','Kitzur Leviticus 0:1','Kitzur Genesis 999:2','Kitzur Genesis 1:1:1:5','Kitzur Genesis 1:1-2']){
 const bad=pick(q,first.scope);assert.equal(bad.available,false,q);assert.equal(pick('Explain that',bad.scope).available,false,q);
 }
 const tpin=only('Tur HaArokh Genesis 1:1:1',u('Genesis 1:1:1'));only('Now 2:3:2',u('Genesis 2:3:2'),tpin.scope);assert.equal(pick('Now 2:2:2',tpin.scope).available,false);only('What does Rashi say here in your Tur HaArokh?',u('Genesis 1:1:1'),tpin.scope);for(const q of ['In general, what about humility?','En general, ¿cómo cultivar la humildad?','באופן כללי, איך לנהוג בענווה?'])assert.ok(pick(q,tpin.scope).sources.some(r=>r.ref===k('Leviticus 1:1:1')),q);
 assert.equal(pick('Verse 2',{...first.scope,owner:'rashi'}).available,false);
});
test('Personal questions EN ES HE bring relevant, attributed local evidence independently of scene; no decorative unsupported citations',()=>{
 const sets=[
 [k('Leviticus 1:1:1'),'How do I practice humility at my job?','¿Cómo puedo cultivar la humildad?','איך מטפחים ענווה?','איך לשמור על ענווה כשמשבחים אותי?','כשמשבחים אותו, איך לשמור על ענווה?','אני רוצה ללמוד להיות בענווה כשאנשים מבקרים אותי'],
 [k('Deuteronomy 15:8:1'),'Someone is embarrassed to accept my help','¿Cómo ayudar a alguien que siente vergüenza?','איך לעזור לאדם שמתבייש לקחת צדקה?'],
 [k('Numbers 1:1:1'),'What does the desert teach a student?','¿Qué nos enseña el desierto?','מה הקשר בין מדבר ללימוד תורה?'],
 [u('Deuteronomy 30:19:1'),'How do I choose life?','¿Cómo elegir la vida?','איך לבחור בחיים?']];
 for(const [wanted,...qs] of sets)for(const q of qs){const t=pick(q);assert.ok(t.sources.some(r=>r.ref===wanted),q+' '+t.sources.map(r=>r.ref));assert.ok(t.sources.every(r=>r.baalHaTurimTitle===t.sources[0].baalHaTurimTitle));assert.deepEqual(ids(pick('tell me more',t.scope)),ids(t))}
 const c=pick('How does justice work?');assert.ok(c.sources.some(r=>r.ref===u('Deuteronomy 16:20:1')&&r.baalHaTurimRole==='quoted'&&r.author!=='Rabbi Yaakov ben Asher'));
 assert.equal(pick('Discuss rocket engines').available,false);
});
test('Exact per-fragment pagination, truthful speaker cards, invisible offered IDs and ordinary fallback with no fabricated study claim',()=>{
 for(const [ref,rs] of byRef){if(rs.length<2)continue;const f=only(ref+' fragment 1',ref);assert.deepEqual(ids(f),[rs[0].id]);assert.deepEqual(ids(pick('next excerpt',f.scope)),[rs[1].id]);assert.deepEqual(ids(pick('הקטע הבא',f.scope)),[rs[1].id]);assert.deepEqual(ids(pick('siguiente fragmento',f.scope)),[rs[1].id]);assert.equal(pick('fragment 3',f.scope).available,false)}
 assert.ok(isBaalHaTurimOrdinary('mefaresh',figure));for(const [mode,wrong] of [['character',figure],['mefaresh',{...figure,id:'tur'}],['mefaresh',{...figure,name:'Kitzur'}]])assert.ok(!isBaalHaTurimOrdinary(mode,wrong));
 const seed=[{id:'role-old-reading',personaIds:['baal-haturim'],author:'Baal HaTurim'},{id:'wrong-persona',personaIds:['rashi'],author:'Rashi'}],s=expandBaalHaTurimShelf(seed,all);assert.ok(s.includes(seed[0])&&!s.includes(seed[1]));assert.equal(s,expandBaalHaTurimShelf(seed,all));
 const q='What do you say about humility?',t=pick(q),g=buildGroundingPayload({mode:'mefaresh',figure,parsha:{id:24},lang:'en'}),wrapper=wrapBaalHaTurimTurn({grounding:g,message:q,turn:t});assert.deepEqual(offeredLedgerIds(wrapper),ids(t));assert.equal(extractDisplayMessage(wrapper),q);
 const resp=annotateLedgerMessages([{role:'user',content:wrapper},{role:'assistant',content:'A reading. [[OK_SRC:'+t.sources[0].id+']] [[OK_SRC:rashi-foreign]]'}],all)[1];
 assert.deepEqual(resp.ledgerSources.map(x=>x.id),[t.sources[0].id]);assert.ok(!resp.content.includes('OK_SRC'));
 const missing=wrapBaalHaTurimTurn({grounding:g,message:'Ruth 5',turn:pick('Ruth 5')});assert.match(missing,/warm conversation/);assert.deepEqual(offeredLedgerIds(missing),[]);assert.ok(!missing.includes('Not enough evidence to attribute this answer'));
});
test('Same-origin bounded immutable filing rejects tampering or missing bytes, retries after failure and coalesces concurrent loads',async()=>{
 const bad=raws.map((b,i)=>i===0?Buffer.from(b):b);bad[0][44]^=1;await assert.rejects(()=>readBaalHaTurimCorpus(bad),/Wrong Baal HaTurim source bytes/);await assert.rejects(()=>readBaalHaTurimCorpus(raws.slice(1)),/Incomplete/);
 const original=globalThis.fetch,seen=[];let fail=true;try{globalThis.fetch=async(p,o)=>{const i=WORKS.findIndex(w=>w.path===p);assert.ok(i>=0);assert.equal(o.redirect,'error');assert.equal(o.credentials,'omit');assert.equal(o.mode,'same-origin');assert.ok(o.signal);seen.push(p);return fail&&i===0?{ok:false,headers:new Headers()}:new Response(raws[i])};
 assert.deepEqual(await loadBaalHaTurimCorpus(),[]);fail=false;const [a,b]=await Promise.all([loadBaalHaTurimCorpus(),loadBaalHaTurimCorpus()]);assert.equal(a,b);assert.equal(a.length,5505);assert.equal(a,await loadBaalHaTurimCorpus());assert.equal(seen.length,2*WORKS.length);
 }finally{globalThis.fetch=original}
});
