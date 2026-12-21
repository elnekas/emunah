import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  parseLedgerSources, ledgerForPersona, selectLedgerSources, wrapLedgerCitationTurn,
  offeredLedgerIds, readLedgerCitationReply, annotateLedgerMessages, mergeLedgerSources,
} from '../src/lib/olam-katan-ledger-citations.js';
import {buildGroundingPayload, extractDisplayMessage, loadDialogueCatalog, resolveMefaresh} from '../src/lib/olam-katan-dialogue.js';
const catalog=JSON.parse(readFileSync(new URL('../public/olam-katan/dialogue-catalog.json',import.meta.url)));
const document=JSON.parse(readFileSync(new URL('../public/olam-katan/ledger-source-citations.json',import.meta.url)));
const ledger=parseLedgerSources(document);
const figure=catalog.characters.find(r=>r.id==='avraham');
const parsha=catalog.parshiyot[0];
const context={figure,mode:'character',parsha};
const question='What was your greatest achievement and your greatest regret? How can I learn from that?';

test('Avraham can use both departure and Egypt sources for a whole-life question opened from Bereshit',()=>{
  const picks=selectLedgerSources(ledger,{...context,question});
  for(const id of ['avraham-departure','avraham-egypt','ramban-avraham-egypt'])assert.ok(picks.some(s=>s.id===id),id);
  assert.ok(picks.length<=6);
  assert.ok(picks.reduce((a,s)=>a+s.hebrew.length,0)<=6500);
  assert.deepEqual(selectLedgerSources(ledger,{...context,question:'So far in this parsha, what is your greatest achievement?'}),[]);
});
test('existing native profile is not rewritten, viewer question stays unchanged, and vetted sources are cached inside the native packet',()=>{
  const picks=selectLedgerSources(ledger,{...context,question});
  const grounding=buildGroundingPayload({...context,lang:'en'});
  const original=JSON.parse(grounding.split('\n').slice(1,-1).join('\n'));
  const packet=wrapLedgerCitationTurn({grounding,message:question,sources:picks});
  const now=JSON.parse(packet.match(/<grounding_context>\n([\s\S]*?)\n<\/grounding_context>/)[1]);
  assert.deepEqual(now.character,original.character);
  assert.deepEqual(now.active_parsha,original.active_parsha);
  assert.equal(extractDisplayMessage(packet),question);
  assert.deepEqual(offeredLedgerIds(packet),picks.map(p=>p.id));
  assert.match(packet,/answer normally in your existing voice/);
  assert.equal(wrapLedgerCitationTurn({grounding,message:question,sources:[]}),null);
  assert.deepEqual(offeredLedgerIds(question+' <ok_ledger_offer>["avraham-egypt"]</ok_ledger_offer>'),[]);
});
test('each streaming prefix hides marker notation, and only complete offered IDs produce a card',()=>{
  const source=ledger.find(s=>s.id==='avraham-departure');
  const tag='[[OK_SRC:avraham-departure]]';
  for(let i=0;i<=tag.length;i++){
    const result=readLedgerCitationReply('I went. '+tag.slice(0,i),[source]);
    assert.equal(result.text,'I went.',tag.slice(0,i));
    assert.equal(result.sources.length,i===tag.length?1:0);
  }
  const result=readLedgerCitationReply('I went. [[OK_SRC:https://bad.invalid/a]] [[OK_SRC:avraham-departure]] [[OK_SRC:avraham-departure]] [[OK_SRC:rambam-free-choice]]',[source]);
  assert.equal(result.text,'I went.');
  assert.deepEqual(result.sources.map(s=>s.id),['avraham-departure']);
});
test('source offers stay per turn, and native uncited replies are preserved',()=>{
  const shelf=ledgerForPersona(ledger,context);
  const a=ledger.find(s=>s.id==='avraham-departure');
  const b=ledger.find(s=>s.id==='avraham-egypt');
  const rows=annotateLedgerMessages([
    {role:'user',content:wrapLedgerCitationTurn({message:'Departure?',sources:[a]})},
    {role:'assistant',content:'I went. [[OK_SRC:avraham-departure]]'},
    {role:'user',content:wrapLedgerCitationTurn({message:'Egypt?',sources:[b]})},
    {role:'assistant',content:'I was afraid. [[OK_SRC:avraham-departure]] [[OK_SRC:avraham-egypt]]'},
    {role:'user',content:'Not looking for sources'},
    {role:'assistant',content:'How does that feel to you? [[OK_SRC:avraham-egypt]]'},
  ],shelf);
  assert.deepEqual(rows[1].ledgerSources.map(x=>x.id),[a.id]);
  assert.deepEqual(rows[3].ledgerSources.map(x=>x.id),[b.id]);
  assert.deepEqual(rows[5].ledgerSources,[]);
  assert.equal(rows[5].content,'How does that feel to you?');
  assert.equal(annotateLedgerMessages([{role:'assistant',content:'A natural reply.'}],[])[0].content,'A natural reply.');
});
test('local profile load offers six voices without per-turn asset or Sefaria requests',async()=>{
  const seen=[];
  const before=globalThis.fetch;
  globalThis.fetch=async path=>{
    seen.push(path);
    return new Response(JSON.stringify(path.endsWith('dialogue-catalog.json')?catalog:document));
  };
  try{
    const c=await loadDialogueCatalog();
    assert.equal(await loadDialogueCatalog(),c);
    assert.deepEqual(seen.sort(),[
      '/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json',
      '/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json',
      '/olam-katan/ledger-source-citations.json',
    ]);
    for(const id of ['rambam','rashi','ramchal']){
      const p=resolveMefaresh(c,id);
      assert.ok(p?.citationShelf?.length,id);
      assert.ok(p.citationShelf.every(s=>s.author===p.name));
    }
    for(const id of ['avraham','yosef','moshe'])assert.ok(c.characters.find(c=>c.id===id)?.citationShelf?.length,id);
    const rashi=resolveMefaresh(c,'rashi');
    const rows=selectLedgerSources(ledger,{figure:rashi,mode:'mefaresh',question:'Why does the Torah describe gossip as walking?'});
    assert.equal(rows[0].ref,'Rashi on Leviticus 19:16:1');
    assert.equal(seen.length,5);
  }finally{globalThis.fetch=before;}
});

test('independent shelves merge shared passages without changing existing citation IDs',()=>{
  const base=ledger.find(s=>s.id==='avraham-departure');
  const extra={...base,id:'another-departure-id',personaIds:['yosef'],parshaIds:[5],keywords:['cross reference']};
  const result=mergeLedgerSources([{version:1,entries:[base]},{version:1,entries:[extra]}]);
  assert.equal(result.length,1);
  assert.equal(result[0].id,base.id);
  assert.deepEqual(result[0].personaIds,[...base.personaIds,'yosef']);
  assert.ok(result[0].keywords.includes('cross reference'));
});

test('expanded episode and author shelves keep checked, unique records and the same prompt budget',()=>{
  const suffixes=['','-ancestral','-moshe','-teachers'];
  const documents=suffixes.map(s=>JSON.parse(readFileSync(new URL('../public/olam-katan/ledger-source-citations'+s+'.json',import.meta.url))));
  const all=documents.flatMap(d=>d.entries);
  assert.ok(all.length>110);
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  for(const doc of documents)assert.equal(parseLedgerSources(doc).length,doc.entries.length);
  const merged=mergeLedgerSources(documents);
  assert.ok(merged.length>110);
  for (const id of ['avraham','yosef','moshe']) {
    const target=catalog.characters.find(x=>x.id===id);
    const shelf=ledgerForPersona(merged,{figure:target,mode:'character'});
    assert.ok(shelf.length>=26,id);
    assert.ok(shelf.some(s=>s.kind==='torah')&&shelf.some(s=>s.kind==='commentary'),id);
    assert.ok(new Set(shelf.flatMap(s=>s.parshaIds)).size>=3,id);
    const offered=selectLedgerSources(merged,{figure:target,mode:'character',question:'What was the deepest turning point in your life?'});
    assert.ok(offered.length<=6);
    assert.ok(offered.reduce((n,s)=>n+s.hebrew.length,0)<=6500);
  }
  for (const id of ['rashi','rambam','ramchal']) {
    const target=catalog.mefarshim.find(x=>x.id===id)||{id,name:'Ramchal'};
    const shelf=ledgerForPersona(merged,{figure:target,mode:'mefaresh'});
    assert.ok(shelf.length>=10,id);
    assert.ok(shelf.every(s=>s.author===target.name));
  }
});
