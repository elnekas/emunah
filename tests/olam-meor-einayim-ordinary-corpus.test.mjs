import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,NODES,COUNTS,isMeorEinayimOrdinary,readMeorEinayimCorpus,fetchMeorEinayimCorpus,loadMeorEinayimCorpus,expandMeorEinayimShelf,selectMeorEinayimTurn,wrapMeorEinayimTurn} from '../src/lib/olam-reviewed-study/meor-einayim-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),all=await readMeorEinayimCorpus(raws),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json')),figure=resolveMefaresh(catalog,'me-or-einayim');
const work="Me'or Einayim",full=v=>work+', '+v,groups=new Map(),rows=raws.flatMap(b=>JSON.parse(b).segments),byId=new Map(rows.map(r=>['me-or-einayim-'+r.id,r]));
for(const r of all){const xs=groups.get(r.ref)||[];xs.push(r);groups.set(r.ref,xs)}
const ids=x=>x.sources.map(r=>r.id),bounded=t=>{assert.ok(t.sources.length<=6);assert.ok(t.sources.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert.ok(t.sources.every(r=>r.meorEinayimCorpus));};
const pick=(q,p=null,scene={id:14,name:'Vaera'})=>{const t=selectMeorEinayimTurn(all,q,p,scene);bounded(t);return t},only=(q,loc,p=null)=>{const t=pick(q,p);assert.ok(t.available,q);assert.ok(t.sources.every(r=>r.ref===full(loc)),q);return t};
test('Meor Einayim archives exactly 734 unique canonical paragraphs and 886 preserved display parts; each local byte, source role and locator',()=>{
 assert.equal(all.length,886);assert.equal(groups.size,734);assert.equal(WORKS.length,4);assert.equal(NODES.length,49);assert.equal(NODES.filter(n=>n.parshaId).length,45);assert.equal(new Set(all.map(r=>r.id)).size,886);
 const cnt={};for(const g of groups.values())cnt[g[0].meorEinayimRole]=(cnt[g[0].meorEinayimRole]||0)+1;
 assert.deepEqual(cnt,{teaching:580,appendix:80,quoted:40,structure:14,editorial:16,missing:4});
 for(const [i,w]of WORKS.entries()){assert.equal(raws[i].length,w.bytes);assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256)}
 for(const r of all){const raw=byId.get(r.id);assert.ok(raw);assert.equal(raw.ref,r.ref);assert.equal(raw.hebrew,r.hebrew);assert.equal(r.url,raw.url);assert.equal(r.meorEinayimRole,raw.role);assert.equal(r.meorEinayimSubrole,raw.subrole);assert.equal(r.excerptPart,raw.part);assert.equal(r.excerptParts,raw.parts);assert.equal(r.version,"Me'or Einayim -- OYW");assert.equal(r.license,'Public Domain');assert.equal(r.personaIds.join(),'me-or-einayim');assert.ok(Object.isFrozen(r));}
 assert.equal(rows.filter(r=>r.id.startsWith('ok3-')).length,717);assert.equal(rows.filter(r=>r.id.startsWith('restored-')).length,169);
});
test('Meor Einayim corpus-wide personal prompts locate the same exact trilingual practical evidence across unrelated stages, including native wells',()=>{
 const qs=[
 ['Toldot 19','Why did Isaac have to dig his father’s wells all over again?','¿Por qué volvió Isaac a cavar los pozos de su padre?','למה יצחק חפר שוב את בארות אביו?'],
 ['Bereshit 33','How can I practice humility?','¿Cómo practicar la humildad?','איך לומדים ענווה?'],
 ['Lech Lecha 27','How do I work on my habits?','¿Cómo mejorar mis hábitos?','כיצד אעבוד על תיקון המידות?'],
 ['Yitro 23','How could faith inform my learning?','¿Qué aporta la fe al estudiar?','מה הקשר בין אמונה בלימוד ליראה?'],
 ['Emor 6','What if I feel distant when I want to grow?','¿Cómo seguir si siento lejanía?','מה אפשר ללמוד מתחושת ריחוק?'],
 ['Ki Tisa 4','What if I get distracted when I pray?','¿Qué hago si me distraigo durante la oración?','מה לעשות עם מחשבות זרות בתפילה?'],
 ['Vaetchanan 41','How do I think about trust and livelihood?','¿Cómo pensar en la confianza y el sustento?','מה הקשר בין בטחון לפרנסה?'],
 ['Bereshit 1','What does Torah and creation mean?','¿Cómo entender la Torá y creación?','מה הקשר בין תורה ובריאה?'],
 ['Lech Lecha 33','How do I stop gossip?','¿Cómo dejar los chismes?','כיצד להימנע מלשון הרע או רכילות?'],
 ];
 for(const [wanted,...questions]of qs)for(const q of questions){const t=pick(q);assert.ok(t.sources.some(r=>r.ref===full(wanted)),q+': '+t.sources.map(x=>x.ref));assert.ok(t.sources.every(r=>r.meorEinayimRole==='teaching'));assert.equal(t.scope.mode,'broad')}
 for(const q of ['What can charity do?','¿Qué significa tzedaká?','Where is the menorah discussed?','¿Cómo entender la redención?','What should I know about repentance?']){const t=pick(q);assert.ok(t.available,q);assert.ok(t.sources.every(r=>r.meorEinayimRole==='teaching'))}
 assert.deepEqual(ids(pick('What is triangular arbitrage?')),[]);
 const h=pick('בכל הספר, איך אפשר לשנות הרגלים?');assert.ok(h.sources.some(r=>r.ref===full('Lech Lecha 27')));
 const p=only('Vayigash 2','Vayigash 2');const supp=only('קרא השמטות פסקה 83','Additions 83',p.scope);only('עכשיו פסקה ב׳','Additions 2',supp.scope);const bad=pick('קרא מספרלאקיים פסקה 83',p.scope);assert.equal(bad.available,false);assert.equal(pick('עכשיו פסקה ב׳',bad.scope).available,false);
});
test('Meor Einayim exact for every named section and all 734 locators; role ownership, missing and adjacent-source boundaries',()=>{
 for(const n of NODES){const t=pick(work+', '+n.node);assert.ok(t.available,n.node);assert.ok(t.sources.every(x=>x.meorEinayimNode===n.node));if(n.parshaId)assert.ok(t.sources.every(x=>x.meorEinayimRole==='teaching'))}
 for(const [ref,group]of groups){const t=pick(ref);assert.ok(t.available,ref);assert.ok(t.sources.every(r=>r.ref===ref),ref);assert.equal(t.sources[0].id,group[0].id)}
 const p=only('יתרו פסקה ג׳','Yitro 3');
 only('Ahora párrafo dos','Yitro 2',p.scope);only('עכשיו פסקה ד','Yitro 4',p.scope);
 only('Toldot 19','Toldot 19',p.scope);
 for(const q of ['Derekh Hashem chapter one','Me’or Einayim, made up 2','Azariah de Rossi','Toldot 19:1','Toldot 0','Toldot 999','Vayechi 1','Korach 3','Yismach Lev','Genesis 24:41','עכשיו פסוק ג'])assert.equal(pick(q,p.scope).available,false,q);
 const bad=pick('Toldot 999');assert.equal(pick('Explain that',bad.scope).available,false);assert.ok(pick('Across the whole work, why practice humility?',bad.scope).available);
 for(const q of ['Read paragraph 3 of Nowhere','Lee el párrafo 3 de un libro inventado','קרא פסקה ג מתוך ספר מומצא','Lee Vayejí párrafo 1','Read Alien 1','Read Doughnut section paragraph 1.']){const miss=pick(q,p.scope);assert.equal(miss.available,false,q);assert.equal(pick('Tell me more',miss.scope).available,false,q)}
 assert.equal(pick('Now paragraph 3',{...p.scope,owner:'rashi'}).available,false);
 const a=only('Toldot 17','Toldot 17');assert.equal(a.sources[0].meorEinayimRole,'quoted');const b=only('Approbations 8','Approbations 8');assert.match(b.sources[0].author,/Levi Yitzchak/);assert.match(b.sources[0].sourceSpeaker,/signed by Levi Yitzchak/);
 for(const [loc,role]of [['Additions 2','appendix'],['Title 1','editorial'],['Introduction 1','editorial'],['Matot 21','structure'],['Vayigash 2','missing'],['Pekudei 2','missing'],['Shmini 2','missing'],["Re'eh 7",'missing'],['Vaetchanan 42','quoted']]){
  const t=only(loc,loc);assert.equal(t.sources[0].meorEinayimRole,role);assert.notEqual(t.sources[0].author,'Menachem Nachum of Chernobyl');assert.ok(t.reason);
 }
 assert.deepEqual(pick('this parsha',null,{id:12}).sources,[]);assert.ok(pick('esta parashá',null,{id:6}).sources.every(r=>r.meorEinayimNode==='Toldot'));
});
test('Meor Einayim preserves exact pages for every multipart paragraph, explicitly bounded comparisons and prior follow-up',()=>{
 const largest=[...groups.values()].sort((a,b)=>b.length-a.length)[0];assert.equal(largest.length,7);
 for(const rs of groups.values()){if(rs.length===1)continue;const ref=rs[0].ref;for(const i of [1,rs.length]){const t=pick(ref+' part '+i);assert.deepEqual(ids(t),[rs[i-1].id],ref);assert.deepEqual(ids(pick('Can you explain that?',t.scope)),ids(t))}}
 for(const [part,forward,back]of [['part','next part','previous part'],['fragmento','siguiente fragmento','fragmento anterior'],['קטע','הקטע הבא','הקטע הקודם']]){let t=pick(largest[0].ref+' '+part+' 1');let collected=new Set(ids(t));for(let i=0;i<10&&t.pages[0]?.nextPart!==null;i++){t=pick(forward,t.scope);assert.ok(t.available);for(const id of ids(t))collected.add(id)}assert.equal(collected.size,7);assert.equal(pick(forward,t.scope).available,false);assert.ok(pick(back,t.scope).available);}
 for(const q of ['Compare Toldot 19 and Bereshit 33','Compara Toldot 19 con Bereshit 33','השווה תולדות פסקה יט ובראשית פסקה לג']){const t=pick(q);assert.deepEqual([...new Set(t.sources.map(r=>r.ref))],[full('Toldot 19'),full('Bereshit 33')],q);assert.equal(pick('next part',t.scope).available,false)}
 const t=pick('How should I think about humility?');assert.deepEqual(ids(pick('Tell me more',t.scope)),ids(t));assert.deepEqual(ids(pick('Explícame más',t.scope)).sort(),ids(t).sort());
});
test('Meor Einayim source-only citation and author ownership, optional markers and natural fallback, no cross-role history',()=>{
 assert.ok(isMeorEinayimOrdinary('mefaresh',figure));assert.ok(!isMeorEinayimOrdinary('character',figure));assert.ok(!isMeorEinayimOrdinary('mefaresh',{...figure,id:'rashi'}));assert.ok(!isMeorEinayimOrdinary('mefaresh',{...figure,name:'Azariah de Rossi'}));
 const seed=[{id:'old-meor-ledger',personaIds:['me-or-einayim'],author:work},{id:'foreign',personaIds:['rashi'],author:'Rashi'}],s=expandMeorEinayimShelf(seed,all);assert.ok(s.some(r=>r.id===seed[0].id));assert.ok(!s.some(r=>r.id==='foreign'));assert.equal(expandMeorEinayimShelf(seed,all),s);
 const q='Read Approbations 8.',t=pick(q),g=buildGroundingPayload({mode:'mefaresh',figure,parsha:{id:14},lang:'en'}),body=wrapMeorEinayimTurn({grounding:g,message:q,turn:t});assert.equal(extractDisplayMessage(body),q);assert.deepEqual(offeredLedgerIds(body),ids(t));assert.match(body,/Levi Yitzchak \(signed approbation\)/);
 const reply=annotateLedgerMessages([{role:'user',content:body},{role:'assistant',content:'A note. [[OK_SRC:'+ids(t)[0]+']] [[OK_SRC:rashi-fake-id]]'}],all)[1];assert.equal(reply.ledgerSources.length,1);assert.equal(reply.ledgerSources[0].id,ids(t)[0]);assert.ok(!reply.content.includes('OK_SRC'));
 const missing=wrapMeorEinayimTurn({grounding:g,message:'Toldot 999',turn:pick('Toldot 999')});assert.deepEqual(offeredLedgerIds(missing),[]);assert.match(missing,/Preserve warmth/);assert.ok(!missing.includes('Not enough evidence to attribute this answer'));
});
test('Meor Einayim immutable same-origin local fetch, content mismatch fails closed, failure retry & concurrent memo',async()=>{
 const damaged=raws.map((b,i)=>i===0?Buffer.from(b):b);damaged[0][40]^=1;await assert.rejects(()=>readMeorEinayimCorpus(damaged),/Wrong Meor Einayim source asset bytes/);await assert.rejects(()=>readMeorEinayimCorpus(raws.slice(1)),/Incomplete/);
 const old=globalThis.fetch;let fail=true;const seen=[];try{globalThis.fetch=async(p,o)=>{const i=WORKS.findIndex(x=>x.path===p);assert.ok(i>=0);assert.equal(o.mode,'same-origin');assert.equal(o.redirect,'error');assert.equal(o.credentials,'omit');seen.push(p);return fail&&i===1?{ok:false,headers:new Headers()}:new Response(raws[i])};assert.deepEqual(await loadMeorEinayimCorpus(),[]);fail=false;const a=loadMeorEinayimCorpus(),b=loadMeorEinayimCorpus();assert.equal(a,b);const x=await a;assert.equal(x.length,886);assert.equal(await loadMeorEinayimCorpus(),x);assert.equal(seen.length,8)}finally{globalThis.fetch=old}
});
