import test from 'node:test';
import assert from 'node:assert/strict';
import { PILOT, sanitizeInput, selection, lookup, answerPilot } from '../base44/functions/olamKatanSourcePilot/logic.mjs';

const input = (personaId, parshaId=null, lang='en') => sanitizeInput({personaId,parshaId,lang,question:'What can we learn?'});
const fixtures = Object.values(PILOT).flatMap(p => p.sources);
const api = async (url, opts) => {
  assert.equal(url.hostname,'www.sefaria.org');
  assert.equal(opts.redirect,'error');
  const slug = decodeURIComponent(url.pathname.split('/').at(-1));
  assert.ok(!url.href.includes('What%20can'));
  const s = fixtures.find(item => item.slug === slug);
  assert.ok(s);
  assert.equal(url.searchParams.get('version'),'hebrew|'+s.version);
  assert.equal(url.searchParams.get('fill_in_missing_segments'),'0');
  return new Response(JSON.stringify({ref:s.ref,versions:[{language:'he',versionTitle:s.version,license:s.license,text:['טקסט בדיקה <i>לב</i>','אמת &thinsp; ודעת']}]}));
};

test('only the exact six personas can be requested', () => {
  assert.deepEqual(Object.keys(PILOT),['avraham','yosef','moshe','rambam','ramchal','rashi']);
  for(const bad of ['constructor','toString','__proto__','yehudah','ramban']) assert.equal(input(bad),null);
  assert.equal(sanitizeInput({personaId:'rashi',question:'x'.repeat(1201)}),null);
  assert.equal(input('rashi','12'),null);
  assert.equal(input('rashi',55),null);
  assert.equal(input('rashi',null,'fr').lang,'en');
});
test('characters are bounded by scene chronology; teachers do not borrow each other’s works', () => {
  assert.deepEqual(selection(input('yosef',9)).map(x=>x.id),['yo1']);
  assert.deepEqual(selection(input('yosef',12)).map(x=>x.id),['yo1','yo2','yo3']);
  assert.deepEqual(selection(input('moshe',12)),[]);
  assert.deepEqual(selection(input('rashi',12)).map(x=>x.id),['ra3']);
  assert.deepEqual(selection(input('rambam',12)).map(x=>x.id),['rm1','rm2']);
  assert.deepEqual(selection(input('ramchal',12)).map(x=>x.id),['rc1','rc2']);
});
test('vendor markup cleaned, exact Hebrew, license, edition and ref checked; no question sent to Sefaria', async () => {
  const s = PILOT.yosef.sources[2];
  const result = await lookup(s,api);
  assert.equal(result.hebrew,'טקסט בדיקה לב\nאמת   ודעת');
  assert.equal(result.url,'https://www.sefaria.org/Genesis.50.19-21');
  const fake = overrides => async () => new Response(JSON.stringify({ref:s.ref,versions:[{language:'he',versionTitle:s.version,license:s.license,text:'אמת',...overrides}]}));
  assert.equal(await lookup(s,fake({license:'unknown'})),null);
  assert.equal(await lookup(s,fake({versionTitle:'Other edition'})),null);
  assert.equal(await lookup(s,fake({language:'en'})),null);
  assert.equal(await lookup(s,fake({text:'English only'})),null);
});
test('sourced answer only emitted after strict review, with exact source artifact', async () => {
  const count=[];
  const invoke = async request => {
    count.push(request);
    assert.equal(request.add_context_from_internet,false);
    if (count.length === 1) return {status:'answered',explanation:'',reflection:'What would reassurance mean here?',sourceIds:[],lines:[{text:'I reassured my brothers.',sourceIds:['yo3']}]};
    return {approved:true};
  };
  const result=await answerPilot(input('yosef',12,'es'),{fetcher:api,invoke});
  assert.equal(result.status,'answered');
  assert.deepEqual(result.sources.map(x=>x.id),['yo3']);
  assert.equal(count.length,2);
  assert.match(count[0].prompt,/Spanish/);
  assert.doesNotMatch(count[0].prompt,/Rashi on Genesis/);
});
test('cross-role citation, semantic disagreement, and missing evidence fail closed', async () => {
  let n=0;
  const generate = (sourceIds) => ({status:'answered',explanation:'',reflection:'',sourceIds:[],lines:[{text:'I reassured them.',sourceIds}]});
  const invented=await answerPilot(input('yosef',12),{fetcher:api,invoke:async()=>{n++;return generate(['ra3']);}});
  assert.equal(invented.status,'no_evidence');
  assert.equal(n,1);
  n=0;
  const rejected=await answerPilot(input('yosef',12),{fetcher:api,invoke:async()=>++n===1?generate(['yo3']):{approved:false}});
  assert.equal(rejected.status,'no_evidence');
  assert.deepEqual(rejected.sources,[]);
  const shouldNotCall = async()=>assert.fail('unexpected generation or retrieval');
  assert.equal((await answerPilot(input('moshe',12),{fetcher:shouldNotCall,invoke:shouldNotCall})).status,'no_evidence');
});

test('Hebrew attribution punctuation works and previous discussion is not evidence', async () => {
  const scenario=sanitizeInput({personaId:'rambam',parshaId:null,lang:'he',question:'למה?',history:[{question:'מה המשמעות?',explanation:'הדיון הקודם'}]});
  let n=0;
  const invoke=async (p)=>{
    n++;
    assert.match(p.prompt,/Hebrew|רמב״ם/);
    if(n===1){
      assert.match(p.prompt,/Earlier questions and explanations are discussion context, not evidence/);
      assert.match(p.prompt,/הדיון הקודם/);
      return {status:'answered',explanation:'הרמב״ם עוסק בבחירה.',reflection:'',sourceIds:['rm1']};
    }
    return {approved:true};
  };
  assert.equal((await answerPilot(scenario,{fetcher:api,invoke})).status,'answered');
});

test('a source outage does not masquerade as textual uncertainty', async () => {
  await assert.rejects(answerPilot(input('rashi',12),{
    fetcher:async()=>new Response('',{status:503}),
    invoke:async()=>assert.fail('must not use the model on outage')
  }),/Sefaria passages unavailable/);
});

test('broader Rashi evidence can drive an answer even though that reference is absent from the original pilot', async () => {
  const hit={ref:'Rashi on Genesis 22:12:1',slug:'Rashi_on_Genesis.22.12.1',work:'Rashi on Genesis',author:'Rashi',kind:'work'};
  assert.ok(!PILOT.rashi.sources.some(s=>s.ref===hit.ref));
  const responses=[];
  const q=sanitizeInput({personaId:'rashi',lang:'en',parshaId:4,question:'How do you explain Hashem saying that now He knows?'});
  const result=await answerPilot(q,{
    fetcher:async (url,opts)=>{
      if(url.pathname.endsWith(hit.slug)){
        assert.equal(url.searchParams.get('version'),'hebrew');
        return new Response(JSON.stringify({ref:hit.ref,versions:[{versionTitle:'Licensed edition',license:'Public Domain',language:'he',text:'מעתה יש לי מה להשיב'}]}));
      }
      return api(url,opts);
    },
    discover:async (args)=>{
      assert.deepEqual(Object.keys(args).sort(),['localQuery','parshaId','personaId','refs','terms']);
      assert.equal(args.personaId,'rashi');
      assert.deepEqual(args.refs,['Genesis 22:12']);
      return [hit];
    },vocabulary:{test:'נסיון'},
    invoke:async payload=>{
      responses.push(payload);
      if(responses.length===1) return {terms:['test'],refs:['Genesis 22:12']};
      if(responses.length===2) {
        assert.match(payload.prompt,/Rashi on Genesis 22:12:1/);
        return {status:'answered',explanation:'Rashi describes what this act now makes possible to answer.',reflection:'',sourceIds:['wide0']};
      }
      return {approved:true};
    },
  });
  assert.equal(result.status,'answered');
  assert.equal(result.sources[0].ref,hit.ref);
  assert.equal(result.sources[0].author,'Rashi');
  assert.equal(result.sources[0].kind,'work');
  assert.equal(responses.length,3);
});

test('broad edition selection bypasses unknown and noncommercial text instead of relabeling', async () => {
  const s={id:'d0',ref:'Sforno on Exodus 2:11:1',slug:'Sforno_on_Exodus.2.11.1',work:'Sforno on Exodus',personaId:'moshe',author:'Sforno',kind:'commentary',baseRef:'Exodus 2:11'};
  const versions=[
    {versionTitle:'Noncommercial edition',license:'CC-BY-NC',language:'he',text:'טקסט אחר'},
    {versionTitle:'Public edition',license:'CC0',language:'he',text:'וירא בסבלותם'},
  ];
  const fetcher=async()=>new Response(JSON.stringify({ref:s.ref,versions}));
  const out=await lookup(s,fetcher);
  assert.equal(out.hebrew,'וירא בסבלותם');
  assert.equal(out.version,'Public edition');
  assert.equal(out.kind,'commentary');
  assert.equal(out.baseRef,'Exodus 2:11');
  versions.pop();
  assert.equal(await lookup(s,fetcher),null);
});

test('story dialogue is first-person text with source handles on each line, never named commentators in the line', async () => {
  const scenario=sanitizeInput({personaId:'yosef',parshaId:12,lang:'en',question:'What was on your mind?'});
  let n=0;
  const good=await answerPilot(scenario,{fetcher:api,invoke:async payload=>{
    if(++n===1) {
      assert.match(payload.prompt,/FIRST-PERSON character voice/);
      return {status:'answered',explanation:'',reflection:'',sourceIds:[],lines:[
        {text:'I wanted my brothers not to be afraid.',sourceIds:['yo3']}
      ]};
    }
    assert.match(payload.prompt,/each line against its own sourceIds/);
    return {approved:true};
  }});
  assert.equal(good.explanation,'');
  assert.deepEqual(good.lines,[{text:'I wanted my brothers not to be afraid.',sourceIds:['yo3']}]);
  assert.deepEqual(good.sources.map(s=>s.id),['yo3']);
  assert.equal(n,2);
  const fake=await answerPilot(scenario,{fetcher:api,invoke:async()=>({
    status:'answered',explanation:'',reflection:'',sourceIds:[],lines:[
      {text:'Rashí says I was afraid.',sourceIds:['yo3']}
    ],
  })});
  assert.equal(fake.status,'no_evidence');
});

test('Avraham answers the exact greatest-achievement question from verified Torah even if the model refuses to rank it', async () => {
  const outcomes = [
    [{ status:'no_evidence', lines:[] }],
    [{status:'answered', explanation:'', reflection:'', lines:[{text:'I would point to the day I left.',sourceIds:['av-departure']}]},{approved:false}],
  ];
  for (const results of outcomes) {
    for (const [lang,question,needle] of [
      ['en','what was your greatest achievement',/I’d point to the moment I left/],
      ['es','¿Cuál fue tu mayor logro?',/Yo señalaría el momento/],
      ['he','מה היה ההישג הגדול ביותר שלך?',/הייתי מצביע על הרגע/],
    ]) {
      const input=sanitizeInput({personaId:'avraham',parshaId:3,lang,question});
      const output=await answerPilot(input,{
        fetcher:async (u,opts)=>{
          if(!u.pathname.endsWith('Genesis.12.1-4')) return api(u,opts);
          assert.equal(u.searchParams.get('version'),'hebrew|Tanach with Text Only');
          return new Response(JSON.stringify({ref:'Genesis 12:1-4',versions:[
            {versionTitle:'Tanach with Text Only',language:'he',license:'Public Domain',text:['לך לך מארצך','ואעשך לגוי גדול','ואברכה מברכיך','וילך אברם כאשר דבר אליו השם']},
          ]}));
        },
        invoke:async ({prompt})=>{
          const i=prompt.includes('Strict evidence reviewer') ? 1 : 0;
          return results[i];
        },
      });
      assert.equal(output.status,'answered');
      assert.equal(output.explanation,'');
      assert.match(output.lines[0].text,needle);
      assert.deepEqual(output.lines[0].sourceIds,['av-departure']);
      assert.equal(output.sources[0].ref,'Genesis 12:1-4');
    }
  }
});
test('no off-topic or early-timeline milestone fallback, and no claim without the exact passage', async () => {
  for (const [parshaId,question] of [[2,'what was your greatest achievement'],[3,'what was your greatest achievement in the Akedah']]) {
    const input=sanitizeInput({personaId:'avraham',parshaId,scopeExplicit:true,question});
    const output=await answerPilot(input,{
      fetcher:async (u,o)=> {
        assert.ok(!u.pathname.endsWith('Genesis.12.1-4'));
        return api(u,o);
      },
      invoke:async()=>({status:'no_evidence'}),
    });
    assert.equal(output.status,'no_evidence');
  }
  const input=sanitizeInput({personaId:'avraham',parshaId:3,question:'what was your greatest achievement'});
  assert.equal((await answerPilot(input,{
    fetcher:async (u,o)=>u.pathname.endsWith('Genesis.12.1-4') ? new Response('',{status:404}) : api(u,o),
    invoke:async()=>({status:'no_evidence'}),
  })).status,'no_evidence');
});

test('a partial start verse alone cannot ground the departure actually happening', async () => {
  const s={id:'av-departure',ref:'Genesis 12:1-4',slug:'Genesis.12.1-4',work:'Genesis',
    version:'Tanach with Text Only',license:'Public Domain'};
  const fetched=await lookup(s,async()=>new Response(JSON.stringify({ref:s.ref,versions:[{
    versionTitle:s.version,license:s.license,language:'he',text:['לך לך','','','']
  }]})));
  assert.equal(fetched,null);
});

test('the live handler’s verified snapshot route needs neither the model nor a network request for the reported prompt', async () => {
  const fail=async()=>assert.fail('a vendor must not be contacted by this reviewed reply');
  const request=sanitizeInput({personaId:'avraham',parshaId:3,lang:'en',question:'what was your greatest achievement'});
  const reply=await answerPilot(request,{fetcher:fail,invoke:fail,discover:fail,verifiedSnapshot:true});
  assert.equal(reply.status,'answered');
  assert.equal(reply.sources[0].ref,'Genesis 12:1-4');
  assert.equal(reply.sources[0].license,'Public Domain');
  assert.equal(reply.sources[0].hebrew.split('\n').length,4);
  assert.match(reply.sources[0].hebrew,/וילך אברם/);
  assert.equal(reply.lines[0].sourceIds[0],reply.sources[0].id);
});

test('the exact multi-part Avraham prompt answers achievement, a choice he would revisit, and personal application', async () => {
  const fail=async()=>assert.fail('the exact reviewed composite should not require a network or model call');
  const q='to avraham whats your greatest achievement and your greatest regret how how can i learn from that in my own life?';
  for(const question of [q,'What was your greatest achievement and your greatest regret, and how can I apply that to my own life?']){
    const input=sanitizeInput({personaId:'avraham',parshaId:3,question,lang:'en'});
    const reply=await answerPilot(input,{fetcher:fail,invoke:fail,discover:fail,verifiedSnapshot:true});
    assert.equal(reply.status,'answered');
    assert.equal(reply.lines.length,2);
    assert.match(reply.lines[0].text,/left the home/);
    assert.match(reply.lines[1].text,/I'd|I’d/);
    assert.match(reply.lines[1].text,/I asked Sarai/);
    assert.doesNotMatch(reply.lines[1].text,/Ramban says|I confessed|I regretted it most/);
    assert.deepEqual(reply.lines[1].sourceIds,['av-egypt','av-ramban']);
    assert.deepEqual(reply.sources.map(s=>s.ref),['Genesis 12:1-4','Genesis 12:10-16','Ramban on Genesis 12:10:1']);
    assert.match(reply.reflection,/who else might pay/);
  }
  const tooSoon=sanitizeInput({personaId:'avraham',parshaId:2,scopeExplicit:true,question:q});
  const no=await answerPilot(tooSoon,{fetcher:fail,invoke:async()=>({status:'no_evidence'}),verifiedSnapshot:true});
  assert.equal(no.status,'reflection_only');
  assert.deepEqual(no.sources,[]);
  assert.doesNotMatch(no.reflection,/Egypt|Sarai/);
});

test('another figure keeps the supported part of a composite and drops unsupported regret and dependent advice', async () => {
  const input=sanitizeInput({personaId:'yosef',parshaId:12,question:'What mattered, what did you regret, and how could I apply it?'});
  let n=0;
  const reply=await answerPilot(input,{fetcher:api,invoke:async payload=>{
    if(++n===1) return {status:'answered',explanation:'',reflection:'Follow the alleged confessed regret.',sourceIds:[],lines:[
      {text:'I reassured my brothers.',sourceIds:['yo3']},
      {text:'I confessed my greatest regret that same day.',sourceIds:['yo3']},
    ]};
    assert.match(payload.prompt,/approvedLineIndices/);
    return {approved:false,approvedLineIndices:[0],reflectionApproved:false};
  }});
  assert.equal(reply.status,'answered');
  assert.deepEqual(reply.lines,[{text:'I reassured my brothers.',sourceIds:['yo3']}]);
  assert.equal(reply.reflection,'');
});

test('implicit stage is widened for whole-life reflections, explicit scene remains protected', async () => {
  const fail=async()=>assert.fail('whole-life snapshot must not require a dependency');
  const prompt='What do you consider your greatest achievement and regret? How would you apply this to my life?';
  for(const parshaId of [1,2,3,12,54]){
    const input=sanitizeInput({personaId:'avraham',parshaId,scopeExplicit:false,question:prompt});
    const traces=[];
    const data=await answerPilot(input,{fetcher:fail,invoke:fail,discover:fail,verifiedSnapshot:true,trace:meta=>traces.push(meta)});
    assert.deepEqual(traces,[{scope:null,expanded:true,intent:'reflective'}]);
    assert.equal(data.status,'answered');
    assert.equal(data.lines.length,2);
    assert.match(data.reflection,/what|ask/i);
  }
  const early=sanitizeInput({personaId:'avraham',parshaId:2,scopeExplicit:true,question:'What was your greatest regret?'});
  assert.equal((await answerPilot(early,{fetcher:fail,invoke:fail,verifiedSnapshot:true})).status,'no_evidence');
});

test('reversed phrasing and regret alone retain the interpretation without inventing confession', async () => {
  const never=async()=>assert.fail('reviewed story sources should be used');
  for(const [question,count] of [
    ['Looking back, what was your biggest regret and proudest achievement?',2],
    ['What was your greatest regret?',1],
  ]) {
    const input=sanitizeInput({personaId:'avraham',parshaId:3,scopeExplicit:false,question});
    const reply=await answerPilot(input,{fetcher:never,invoke:never,discover:never,verifiedSnapshot:true});
    assert.equal(reply.lines.length,count);
    assert.match(reply.lines.at(-1).text,/way into Egypt/);
    assert.doesNotMatch(reply.lines.at(-1).text,/greatest regret|Ramban/);
  }
});

test('personal question can get a conversational reflection even when the model cannot answer factually', async () => {
  const input=sanitizeInput({personaId:'moshe',parshaId:13,question:'I feel overwhelmed. What can I do in my own life?'});
  const data=await answerPilot(input,{fetcher:api,invoke:async()=>({status:'no_evidence'})});
  assert.equal(data.status,'reflection_only');
  assert.match(data.reflection,/burden|lighter/);
  assert.deepEqual(data.lines,[]);
  assert.deepEqual(data.sources,[]);
  const documentary=sanitizeInput({personaId:'moshe',parshaId:13,
    question:'Show me a source for the exact words about your greatest regret and how it applies to my own life'});
  assert.equal((await answerPilot(documentary,{fetcher:api,invoke:async()=>({status:'no_evidence'})})).status,'no_evidence');
});
