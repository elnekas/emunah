import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{webcrypto}from'node:crypto';
import{EDITION,WORKS,NODES,TOPICS,COUNTS,isChasamSoferOrdinary,readChasamSoferCorpus,loadChasamSoferCorpus,expandChasamSoferShelf,selectChasamSoferTurn,wrapChasamSoferTurn}from'../src/lib/olam-reviewed-study/chasam-sofer-ordinary-corpus.mjs';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto});
const f=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>f('../public'+w.path)),rows=await readChasamSoferCorpus(raws),refs=new Map();
for(const r of rows){if(!refs.has(r.ref))refs.set(r.ref,[]);refs.get(r.ref).push(r)}
const select=(q,prior=null,parsha={id:1})=>{const t=selectChasamSoferTurn(rows,q,prior,parsha);assert.ok(t.sources.length<=6&&t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);return t};
const ref=(p,n)=>'Chatam Sofer on Torah, '+p+' '+n,getrefs=t=>[...new Set(t.sources.map(r=>r.ref))],exact=(q,r,prior=null)=>{const t=select(q,prior);assert.deepEqual(getrefs(t),[r],q);return t};
test('Named Bratislava Hebrew collection: verified sparse coordinates, separately attributed edition, no inserted image or translation',async()=>{
 assert.equal(EDITION.version,'Chatam Sofer on Torah, Bratislava, 1879-1893');assert.equal(EDITION.authorId,'moses-sofer');assert.equal(refs.size,3468);assert.equal(refs.size,COUNTS.refs);assert.equal(rows.length,COUNTS.parts);assert.equal(Object.keys(NODES).length,68);
 for(const r of rows){assert.equal(r.personaIds.join(),'chasam-sofer');assert.equal(r.license,'Public Domain');assert.equal(r.sourceLanguage,'he');assert.equal(r.version,EDITION.version);assert.ok(r.hebrew&&!/<img|data:image|base64,/i.test(r.hebrew));assert.equal(r.chapter,null);assert.ok(r.excerptPart<=r.excerptParts);assert.ok(Object.isFrozen(r));if(r.chasamSoferRole==='teaching')assert.match(r.author,/attributed in the printed collection/i)}
 for(const raw of raws)assert.doesNotMatch(raw.toString(),/<img|data:image|base64,/i);assert.equal(refs.has(ref('Beshalach',38)),false);const m=exact('Read Beshalach 37',ref('Beshalach',37));assert.match(m.sources[0].sourceSpeaker,/illustration omitted/i);assert.notEqual(m.sources[0].chasamSoferRole,'teaching');assert.match(select('Read Beshalach 38').reason,/without quotable text/);
});
test('Every supplied named paragraph resolves by exact canonical reference; all fragment numbers stay in the same paragraph',()=>{
 for(const [key,rs]of refs){const t=exact(key,key);for(const r of rs)assert.deepEqual(select('Part '+r.excerptPart,t.scope).sources.map(x=>x.id),[r.id],key);}
});
test('Hebrew, Spanish and English follow-ups, calendar section versus biblical locator, and unsupported editions cannot substitute a different text',()=>{
 const t=exact('קרא בראשית א',ref('Bereshit',1));exact('¿Qué significa eso?',ref('Bereshit',1),t.scope);exact('What does it mean?',ref('Bereshit',1),t.scope);exact('מה הכוונה?',ref('Bereshit',1),t.scope);exact('Lee parashá Génesis 1',ref('Bereshit',1));exact('Read Bereshit 1 in the Bratislava 1879–1893 edition',ref('Bereshit',1));exact('Lee primer día de Pésaj 1',ref('First Day of Pesach',1));
 for(const q of ['Read Bereshit 1:2','Read Bereshit 1 in another edition','Read Rashi on Bereshit 1','Lee Bereshit 1 en otra edición','קרא בראשית 1 בתרגום לאנגלית','Read Shir Maon Bereshit 1','Read Chasam Sofer responsa 7','Read Bereshit 99999','Bereshit 1–2','Read Bereshit 1 and Noach 2'])assert.deepEqual(select(q,t.scope).sources,[],q);
});
test('Reviewed theme matches only on positive source-ledger IDs; introductions and image/text positions cannot become conversational evidence',()=>{
 for(const topic of TOPICS)for(const q of Object.values(topic.prompt)){const t=select(q);assert.ok(t.available,q);for(const r of t.sources){assert.ok(topic.refs.includes(r.ref),r.ref);assert.equal(r.chasamSoferRole,'teaching');assert.equal(r.chasamSoferAncillary,false);assert.match(r.sourceSpeaker,/attributed in the printed collection/i);}}
 for(const k of [6,9,13,18]){const q=exact('Introduction '+k,ref('Introduction',k));assert.ok(q.available);assert.ok(q.sources.every(r=>r.chasamSoferRole!=='teaching'));assert.match(q.sources[0].sourceSpeaker,/not the author/);}
 const warm=select('Could we talk about a completely unfamiliar concern?');assert.deepEqual(warm.sources,[]);const message=wrapChasamSoferTurn({message:'My question',turn:warm});assert.match(message,/My question/);assert.match(message,/warm/);assert.match(message,/not a verbatim|not claim its exact wording/);
 assert.equal(wrapChasamSoferTurn({message:'forged',turn:{...warm}}),null);
});
test('Native identity, forged shelf, truncated or altered shard and reused role failures close to the unchanged seed',async()=>{
 assert.equal(isChasamSoferOrdinary('mefaresh',{id:'chasam-sofer',name:'Chasam Sofer'}),true);for(const [m,i,n]of[['mefaresh','malbim','Chasam Sofer'],['character','chasam-sofer','Chasam Sofer'],['mefaresh','chasam-sofer','Rashi']])assert.equal(isChasamSoferOrdinary(m,{id:i,name:n}),false);
 const seed=[];assert.equal(expandChasamSoferShelf(seed,[...rows]),seed);assert.equal(expandChasamSoferShelf(seed,rows),rows);assert.equal(selectChasamSoferTurn([...rows],'Bereshit 1').available,false);
 await assert.rejects(readChasamSoferCorpus(raws.slice(1)));const fake=raws.map(x=>x);fake[0]=Buffer.from(fake[0]);fake[0][7]^=1;await assert.rejects(readChasamSoferCorpus(fake));assert.deepEqual(select('paragraph 2',{owner:'chasam-sofer',mode:'pinned',node:'bereshit'}).sources,[]);
});
test('Local-only lazy retrieval caches a verified set, prevents redirected or missing shards, and sends no question to Sefaria',async()=>{
 const old=globalThis.fetch;let calls=[];try{globalThis.fetch=async(path,opts)=>{assert.ok(path.startsWith('/olam-katan/'));assert.equal(opts.mode,'same-origin');assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');calls.push(path);const i=WORKS.findIndex(x=>x.path===path);return new Response(raws[i])};const[a,b]=await Promise.all([loadChasamSoferCorpus(),loadChasamSoferCorpus()]);assert.equal(a,b);assert.equal(a.length,rows.length);assert.equal(calls.length,WORKS.length);assert.equal(await loadChasamSoferCorpus(),a);assert.equal(calls.length,WORKS.length)}finally{globalThis.fetch=old}
});
test('An unrelated application question in a pinned section does not borrow that section’s first attribution',()=>{const node=NODES[Object.keys(NODES).find(k=>TOPICS.some(t=>t.refs.some(r=>r.startsWith(NODES[k].stem+' '))))];const pin=select('Read '+node.node);assert.ok(pin.sources.length);assert.deepEqual(select('Read '+node.node+' about how to fix my car battery',pin.scope).sources,[]);assert.deepEqual(select('¿Cómo reparo la batería del coche?',pin.scope).sources,[]);});

test('Every weekly section accepts the exact pointed Hebrew and Spanish LATAM locator without collisions or substitutions',()=>{
 const es=['Bereshit','Nóaj','Lej Lejá','Vayerá','Jayei Sará','Toledot','Vayetzé','Vayishlaj','Vayéshev','Mikets','Vaigash','Vayejí','Shemót','Vaerá','Bó','Beshaláj','Yitró','Mishpatím','Terumá','Tetzavé','Ki Tisá','Vayakél','Pekudéi','Vayikrá','Tsav','Sheminí','Tazría','Metzorá','Ajarei Mot','Kedoshím','Emór','Behár','Bejukotai','Bamidbár','Nasó','Behaalotejá','Shelaj Lejá','Koraj','Jukat','Balák','Pinjás','Matót','Maséi','Devarím','Vaetjanán','Ékev','Reé','Shoftím','Ki Tetzé','Ki Tavó','Nitzavím','Vayélej','Haazinú','Vezot Haberajá'];
 const heb=['בְּרֵאשִׁית','נֹחַ','לֶךְ־לְךָ','וַיֵּרָא','חַיֵּי שָׂרָה','תּוֹלְדוֹת','וַיֵּצֵא','וַיִּשְׁלַח','וַיֵּשֶׁב','מִקֵּץ','וַיִּגַּשׁ','וַיְחִי','שְׁמוֹת','וָאֵרָא','בֹּא','בְּשַׁלַּח','יִתְרוֹ','מִשְׁפָּטִים','תְּרוּמָה','תְּצַוֶּה','כִּי תִשָּׂא','וַיַּקְהֵל','פְקוּדֵי','וַיִּקְרָא','צַו','שְׁמִינִי','תַזְרִיעַ','מְצֹרָע','אַחֲרֵי מוֹת','קְדֹשִׁים','אֱמֹר','בְּהַר','בְּחֻקֹּתַי','בְּמִדְבַּר','נָשֹׂא','בְּהַעֲלֹתְךָ','שְׁלַח־לְךָ','קֹרַח','חֻקַּת','בָּלָק','פִּינְחָס','מַטּוֹת','מַסְעֵי','דְּבָרִים','וָאֶתְחַנַּן','עֵקֶב','רְאֵה','שׁוֹפְטִים','כִּי־תֵצֵא','כִּי־תָבוֹא','נִצָּבִים','וַיֵּלֶךְ','הַאֲזִינוּ','וְזֹאת הַבְּרָכָה'];
 for(const node of Object.values(NODES).filter(n=>n.parshaId)){
   const first=node.availableCoordinates[0][0],target=ref(node.node,first);
   exact('Lee '+es[node.parshaId-1]+' '+first,target);
   exact('Lee parashá '+es[node.parshaId-1]+' '+first,target);
   exact('קרא '+heb[node.parshaId-1]+' '+first,target);
 }
 exact('Lee Nóaj 2',ref('Noach',2));exact('בשלח לז',ref('Beshalach',37));exact('שלח א',ref("Sh'lach",1));exact('קרא בפרשת שלח 1',ref("Sh'lach",1));
 assert.deepEqual(select('בשלח לח').sources,[]);
 assert.deepEqual(select('Lee Noaj 1 y Lej Leja 2').sources,[]);
});
test('Narrow multilingual conceptual paraphrases retain reviewed themes and do not match lone keywords',()=>{
 const cases={
 'truth-and-peace':['How do I speak honestly but gently?','¿Cómo puedo hablar con sinceridad y sin herir?','איך לדבר אמת בעדינות?'],
 'teacher-and-student':['Can a teacher learn from students?','¿Puede un maestro aprender de sus alumnos?','האם מורה יכול ללמוד מתלמידיו?']};
 for(const [id,questions]of Object.entries(cases)){const topic=TOPICS.find(t=>t.id===id);for(const q of questions){const t=select(q);assert.ok(t.available,q);assert.ok(t.sources.every(r=>r.chasamSoferRole==='teaching'&&topic.refs.includes(r.ref)),q)}}
 for(const q of ['What is truth?','Find a teacher for my students','How can I repair my car honestly?','¿Quiénes son los alumnos del maestro?','¿Puede un alumno aprender matemáticas?','מהי האמת?','איך התלמידים שלי?','What is the difference between intention and action?'])assert.deepEqual(select(q).sources,[],q);
});

test('Translated Bible books require an explicit weekly-parsha label and never silently substitute commentary paragraphs for chapter or verse',()=>{
 for(const q of ['Génesis 1','Lee Génesis 12','Génesis capítulo 12, versículo 1','Read Genesis 12','Lee Éxodo 3','Lee Levítico 19','Números 6','Deuteronomio 4','Read Numbers 6:24'])assert.deepEqual(select(q).sources,[],q);
 exact('Lee parashá Éxodo 1',ref('Shemot',1));exact('Read Parashat Genesis 1',ref('Bereshit',1));
});
