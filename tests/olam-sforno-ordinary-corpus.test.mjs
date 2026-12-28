import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,isSfornoOrdinary,readSfornoCorpus,fetchSfornoCorpus,loadSfornoCorpus,expandSfornoShelf,selectSfornoTurn,wrapSfornoTurn} from '../src/lib/olam-reviewed-study/sforno-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,resolveCharacter,loadDialogueCatalog,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const sforno=resolveMefaresh(catalog,'sforno'),context={id:14,name:'Vaera'},all=await readSfornoCorpus(raws);
const caps=s=>{assert(s.length<=6);assert(s.reduce((n,r)=>n+r.hebrew.length,0)<=6500);assert(s.every(r=>r.author==='Sforno'&&r.personaIds.length===1&&r.personaIds[0]==='sforno'));};
const topicCases=[
  [
    "Creation from nothing and beginning of time",
    [
      "Sforno on Genesis 1:1:1",
      "Sforno on Genesis 1:1:2"
    ],
    [
      "How do you understand creation from nothing and the beginning of time?",
      "¿Cómo entiendes la creación de la nada y el comienzo del tiempo?",
      "איך אתה מבין בריאה יש מאין ותחילת הזמן?"
    ]
  ],
  [
    "Divine image and choice",
    [
      "Sforno on Genesis 1:26:4"
    ],
    [
      "What does the likeness of Hashem mean for human free choice, in contrast with angels?",
      "¿Qué significa la semejanza de Hashem para el libre albedrío humano, en contraste con los ángeles?",
      "מה משמעות הדמיון לה׳ בבחירת האדם לעומת המלאכים?"
    ]
  ],
  [
    "Mastery and aid",
    [
      "Sforno on Genesis 4:7:5"
    ],
    [
      "Can a person master the yetzer hara, and why does he need Hashem’s help?",
      "¿Puede el ser humano dominar el yétzer hará, y por qué necesita la ayuda de Hashem?",
      "האם האדם יכול למשול ביצר הרע ולמה צריך את עזרת הקב״ה?"
    ]
  ],
  [
    "Hardening and sincere repentance",
    [
      "Sforno on Exodus 7:3:1"
    ],
    [
      "Did hardening Pharaoh’s heart remove his ability to do genuine teshuvah, or stop him complying out of fear?",
      "¿Endurecer el corazón del faraón quitó la posibilidad de teshuvá sincera o impidió que obedeciera por temor?",
      "האם הכבדת לב פרעה מנעה ממנו תשובה אמיתית או רק כניעה מפחד המכות?"
    ]
  ],
  [
    "Human worth",
    [
      "Sforno on Exodus 19:5:3",
      "Sforno on Exodus 19:5:4"
    ],
    [
      "What does being a treasured people mean, and are righteous members of other nations precious too?",
      "¿Qué significa ser un pueblo especial y también son preciosas las personas justas de otras naciones?",
      "מה פירוש סגולה מכל העמים והאם גם חסידי אומות העולם יקרים?"
    ]
  ],
  [
    "Mishkan dwelling",
    [
      "Sforno on Exodus 25:8:1",
      "Sforno on Exodus 25:8:2"
    ],
    [
      "How does Hashem dwell among Israel through the Mishkan to accept prayer and service?",
      "¿Cómo habita Hashem entre Israel mediante el Mishkán para recibir la oración y el servicio?",
      "איך השכינה במקדש ובמשכן קשורה לקבלת תפילה ועבודה?"
    ]
  ],
  [
    "Holiness imitating Hashem",
    [
      "Sforno on Leviticus 19:2:2"
    ],
    [
      "Why does holiness mean resembling Hashem as far as possible in thought and action?",
      "¿Por qué la santidad significa asemejarse a Hashem en lo posible mediante la reflexión y la acción?",
      "למה קדושה פירושה להידמות לה׳ ככל האפשר בעיון ובמעשה?"
    ]
  ],
  [
    "Mitzvot out of love",
    [
      "Sforno on Leviticus 26:3:2",
      "Sforno on Leviticus 26:3:3"
    ],
    [
      "How do we learn the purpose of mitzvot and do them willingly out of love instead of fear?",
      "¿Cómo aprendemos el propósito de las mitzvot y las hacemos voluntariamente por amor en vez de temor?",
      "איך להבין את תכלית המצוות ולעשות אותן מרצון ומאהבה ולא מיראה?"
    ]
  ],
  [
    "Tzitzit reminder",
    [
      "Sforno on Numbers 15:39:1"
    ],
    [
      "How can looking at tzitzit remind me that I have accepted the King’s mitzvot?",
      "¿Cómo puede mirar los tzitzit recordarme que acepté las mitzvot del Rey?",
      "כיצד ראיית הציצית מזכירה שקיבלנו את מצוות המלך כמו חותם?"
    ]
  ],
  [
    "Justice judge choice",
    [
      "Sforno on Deuteronomy 16:20:1"
    ],
    [
      "When appointing judges, why should we prefer righteousness to wealth or impressive appearance?",
      "Al nombrar jueces, ¿por qué debemos preferir la rectitud a la riqueza o la apariencia impresionante?",
      "במינוי שופטים למה לבחור את היותר שופטי צדק ולא לפי עושר או מראה הגוף?"
    ]
  ],
  [
    "Unity bestower of existence",
    [
      "Sforno on Deuteronomy 6:4:4"
    ],
    [
      "How does Hashem’s unity follow from His giving existence after absolute nonexistence?",
      "¿Cómo se relaciona la unidad de Hashem con que da existencia después de la nada absoluta?",
      "איך אחדות ה׳ מתבארת מכך שהוא נותן מציאות אחר אפיסות מוחלטת?"
    ]
  ],
  [
    "Choosing life without reward",
    [
      "Sforno on Deuteronomy 30:19:2"
    ],
    [
      "What does choosing life mean if we do not serve in order to receive a reward?",
      "¿Qué significa elegir la vida si no servimos para recibir una recompensa?",
      "מה פירוש לבחור בחיים שלא כעובד על מנת לקבל פרס?"
    ]
  ],
  [
    "Love via goodness",
    [
      "Sforno on Deuteronomy 10:12:2",
      "Sforno on Deuteronomy 6:5:1"
    ],
    [
      "How can contemplating the ways of Hashem’s goodness develop love for Him?",
      "¿Cómo puede contemplar los caminos de bondad de Hashem despertar amor hacia Él?",
      "כיצד התבוננות בדרכי טובו של ה׳ מביאה לידי אהבתו?"
    ]
  ]
],exactCases=[
  [
    "Genesis 1:1:2",
    [
      "What do you say in Genesis 1:1:2?",
      "¿Qué enseñas en Génesis 1:1:2?",
      "מה פירשת בבראשית 1:1:2?"
    ]
  ],
  [
    "Exodus 7:3:1",
    [
      "Explain your comment in Exodus chapter 7 verse 3, comment 1.",
      "Explica tu comentario en Éxodo capítulo 7 versículo 3 comentario 1.",
      "תסביר את פירושך בשמות פרק ז׳ פסוק ג׳ פירוש 1."
    ]
  ],
  [
    "Leviticus 19:2:2",
    [
      "In Leviticus 19:2:2, what do you make of holiness?",
      "En Levítico 19:2:2, ¿cómo explicas la santidad?",
      "בויקרא 19:2:2 איך הסברת קדושה?"
    ]
  ],
  [
    "Numbers 15:39:1",
    [
      "Could you explain Numbers 15:39:1?",
      "¿Me explicas Números 15:39:1?",
      "תסביר בבמדבר 15:39:1."
    ]
  ],
  [
    "Deuteronomy 16:20:1",
    [
      "What do you mean in Deuteronomy 16:20:1?",
      "¿Qué quieres decir en Deuteronomio 16:20:1?",
      "מה הכוונה בדברים 16:20:1?"
    ]
  ],
  [
    "Genesis 27:23:1",
    [
      "What do you say about the blessing in Genesis 27:23:1?",
      "¿Qué explicas sobre la bendición en Génesis 27:23:1?",
      "מה פירשת על הברכה בבראשית 27:23:1?"
    ]
  ],
  [
    "Exodus 24:12:5",
    [
      "Please explain your fifth comment on Exodus 24:12:5.",
      "Explica tu quinto comentario de Éxodo 24:12:5.",
      "הסבר את הפירוש החמישי בשמות 24:12:5."
    ]
  ],
  [
    "Deuteronomy 32:39:5",
    [
      "What does your commentary in Deuteronomy 32:39:5 mean?",
      "¿Qué significa tu comentario en Deuteronomio 32:39:5?",
      "מה כוונת הפירוש בדברים 32:39:5?"
    ]
  ]
],scopes={
  "en": [
    [
      "Genesis 1:1:2",
      "Please cite your own Genesis 1:1:2."
    ],
    [
      "Genesis 1:1:2",
      "Can you explain that more?"
    ],
    [
      "Genesis 2",
      "Now chapter 2."
    ],
    [
      "Genesis 2",
      "Could you elaborate on this?"
    ],
    [
      "Exodus 7:3",
      "Now Exodus 7:3, not Genesis."
    ],
    [
      "Exodus 7:3",
      "Can you restate your point?"
    ],
    [
      "INVALID",
      "Look specifically at Exodus 999:999."
    ],
    [
      "INVALID",
      "What does that say?"
    ],
    [
      "Numbers 15:39",
      "Now turn to Numbers 15:39."
    ],
    [
      "Numbers 15:39",
      "Tell me a bit more."
    ],
    [
      "BROAD",
      "Across your whole Torah commentary, what is Divine image and human free choice?"
    ],
    [
      "UNSUPPORTED",
      "Explain chapter 1 of Derekh Hashem."
    ]
  ],
  "es": [
    [
      "Genesis 1:1:2",
      "Cita tu Génesis 1:1:2."
    ],
    [
      "Genesis 1:1:2",
      "¿Me lo explicas mejor?"
    ],
    [
      "Genesis 2",
      "Ahora capítulo 2."
    ],
    [
      "Genesis 2",
      "¿Puedes profundizar?"
    ],
    [
      "Exodus 7:3",
      "Ahora Éxodo 7:3, no Génesis."
    ],
    [
      "Exodus 7:3",
      "¿Puedes reformularlo?"
    ],
    [
      "INVALID",
      "Busca específicamente Éxodo 999:999."
    ],
    [
      "INVALID",
      "¿Qué dice allí?"
    ],
    [
      "Numbers 15:39",
      "Ahora Números 15:39."
    ],
    [
      "Numbers 15:39",
      "Cuéntame más."
    ],
    [
      "BROAD",
      "En toda tu obra de comentarios a la Torá, ¿qué es la semejanza divina y el libre albedrío humano?"
    ],
    [
      "UNSUPPORTED",
      "Explica el capítulo 1 de Derekh Hashem."
    ]
  ],
  "he": [
    [
      "Genesis 1:1:2",
      "תביא את פירושך לבראשית 1:1:2."
    ],
    [
      "Genesis 1:1:2",
      "אפשר להסביר את זה יותר?"
    ],
    [
      "Genesis 2",
      "עכשיו פרק ב׳."
    ],
    [
      "Genesis 2",
      "אפשר להעמיק קצת?"
    ],
    [
      "Exodus 7:3",
      "עכשיו שמות פרק ז׳ פסוק ג׳."
    ],
    [
      "Exodus 7:3",
      "אפשר להסביר שוב?"
    ],
    [
      "INVALID",
      "חפש דווקא בשמות 999:999."
    ],
    [
      "INVALID",
      "מה כתוב שם?"
    ],
    [
      "Numbers 15:39",
      "עכשיו במדבר 15:39."
    ],
    [
      "Numbers 15:39",
      "תגיד עוד על זה."
    ],
    [
      "BROAD",
      "בכל פירושך לתורה, מהי ההידמות לה׳ והבחירה החופשית באדם?"
    ],
    [
      "UNSUPPORTED",
      "תסביר את פרק א׳ בספר דרך ה׳."
    ]
  ]
},compareCases=[
  [
    "en",
    "Compare Genesis 1:26:4 and Exodus 7:3:1 on free will."
  ],
  [
    "es",
    "Compara Génesis 1:26:4 y Éxodo 7:3:1 sobre el libre albedrío."
  ],
  [
    "he",
    "השווה בראשית 1:26:4 ושמות 7:3:1 לגבי בחירה חופשית."
  ]
];
test('Sforno entire archived default commentary corpus exact 5 books, 3790 locators and 3795 display parts, precise rights and scoped identity',()=>{
 assert.equal(WORKS.length,5);assert.deepEqual(WORKS.map(w=>w.parts),[1317,870,336,550,722]);assert.deepEqual(WORKS.map(w=>w.refs),[1317,870,333,548,722]);assert.deepEqual(WORKS.map(w=>w.excludedNamedNodes),[['Introduction'],[],[],[],[]]);
 assert.equal(all.length,3795);assert.equal(new Set(all.map(s=>s.id)).size,3795);assert.equal(new Set(all.map(s=>s.ref)).size,3790);assert(Object.isFrozen(all)&&all.every(Object.isFrozen));
 for(const [i,w] of WORKS.entries()){
  assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.equal(raws[i].length,w.bytes);
  let original=JSON.parse(raws[i]);assert.equal(original.metadata.license,'CC0');assert.equal(original.metadata.version,'Sefaria Vocalized Edition');assert.equal(original.metadata.exportSha256,w.exportSha256);
  for(const r of original.segments){const row=all.find(x=>x.id==='sforno-'+r.id);assert.equal(row.hebrew,r.hebrew);assert.equal(row.ref,r.ref);assert.equal(row.url,r.url);assert.equal(row.excerptPart,r.part);assert.equal(row.excerptParts,r.parts);assert.equal(row.parshaIds[0],r.parshaId);assert.equal(row.version,'Sefaria Vocalized Edition');assert.equal(row.license,'CC0');assert.equal(row.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert.equal(row.evidenceRole,'authored-commentary');}
 }
 assert(isSfornoOrdinary('mefaresh',sforno));assert(!isSfornoOrdinary('character',sforno));assert(!isSfornoOrdinary('mefaresh',{...sforno,name:'Ramban'}));assert(!isSfornoOrdinary('mefaresh',{...sforno,id:'ramban'}));
 for(const role of catalog.mefarshim.filter(r=>r.id!=='sforno'))assert(!isSfornoOrdinary('mefaresh',role));
 for(const role of catalog.characters)assert(!isSfornoOrdinary('character',role));
 assert.equal(expandSfornoShelf([],all),all);assert.equal(expandSfornoShelf([],Object.freeze([...all])).length,0);
});
test('39 natural broad topics in three languages locate verified Sforno sources, no per-turn queries; unknown topic has warm no-source path',()=>{
 for(const [name,refs,questions] of topicCases)for(const q of questions){
  const turn=selectSfornoTurn(all,q,null,context);caps(turn.sources);assert(turn.sources.some(r=>refs.includes(r.ref)),q);assert.equal(turn.scope.mode,'broad');assert(turn.available);
 }
 const base=selectSfornoTurn(all,'How can I plan a trip to Mars?',null,context);assert(!base.available);assert.deepEqual(base.sources,[]);
 const follow=selectSfornoTurn(all,'How do you understand creation from nothing?',null,context),again=selectSfornoTurn(all,'Can you explain that more?',follow.scope,context);assert(again.sources.length);assert(again.sources.every(r=>follow.sources.some(y=>y.id===r.id)));
});
test('24 arbitrary exact refs across all five books and 3 comparisons, exact commentary scope never drifts',()=>{
 for(const [ref,questions] of exactCases)for(const q of questions){const t=selectSfornoTurn(all,q,null,context);caps(t.sources);assert(t.sources.length&&t.sources.every(r=>r.ref==='Sforno on '+ref),q);assert.equal(t.scope.mode,'pinned');}
 for(const [lang,q] of compareCases){const t=selectSfornoTurn(all,q,null,context);caps(t.sources);assert.deepEqual(new Set(t.sources.map(r=>r.ref)),new Set(['Sforno on Genesis 1:26:4','Sforno on Exodus 7:3:1']),lang);}
 const heb=selectSfornoTurn(all,'ספר שמות פרק ז׳ פסוק ג׳',null,context);assert(heb.sources.length&&heb.sources.every(x=>x.ref==='Sforno on Exodus 7:3:1'));
});
test('36 EN/ES/HE explicit scope persistence, switch, invalid and unsupported work and reset, Hebrew ordinary words do not jump books',()=>{
 for(const [lang,steps] of Object.entries(scopes)){
  let prior=null;for(const [want,q] of steps){const t=selectSfornoTurn(all,q,prior,context);caps(t.sources);prior=t.scope;if(['INVALID','UNSUPPORTED'].includes(want)){assert.deepEqual(t.sources,[],lang+': '+q);assert(!t.available);}else if(want==='BROAD'){assert.equal(t.scope.mode,'broad');assert(t.sources.length);}else{assert(t.sources.length&&t.sources.every(r=>r.ref.startsWith('Sforno on '+want)),lang+': '+q);}}
 }
 const first=selectSfornoTurn(all,'שמות 7:3',null,context),more=selectSfornoTurn(all,'תסביר לי דברים נוספים בבקשה',first.scope,context);assert.deepEqual(first.scope,more.scope);assert(more.sources.every(r=>r.ref==='Sforno on Exodus 7:3:1'));
 for(const q of ['Genesis 0:1','Genesis 51:1','Exodus 7:999','Exodus 7:3:99','Introduction to Genesis','Or Amim','Explain chapter 1 of Derekh Hashem']){const t=selectSfornoTurn(all,q,null,context);assert(!t.available);assert.deepEqual(t.sources,[],q);}
 for(const [a,b,c] of [
  ['Now chapter 19 verse 5 comment 3','Now verse 5 comment 4','Now verse 5 comment 99'],
  ['Ahora capítulo 19 versículo 5 comentario 3','Ahora versículo 5 comentario 4','Ahora versículo 5 comentario 99'],
  ['עכשיו פרק יט׳ פסוק ה׳ קטע 3','עכשיו פסוק ה׳ קטע 4','עכשיו פסוק ה׳ קטע 99']
 ]){
  const book=selectSfornoTurn(all,'Exodus chapter 18',null,context);
  const one=selectSfornoTurn(all,a,book.scope,context);assert(one.sources.length&&one.sources.every(r=>r.ref==='Sforno on Exodus 19:5:3'),a);
  const two=selectSfornoTurn(all,b,one.scope,context);assert(two.sources.length&&two.sources.every(r=>r.ref==='Sforno on Exodus 19:5:4'),b);
  const bad=selectSfornoTurn(all,c,two.scope,context);assert.deepEqual(bad.sources,[]);assert(!bad.available);
  const again=selectSfornoTurn(all,'Could you elaborate?',bad.scope,context);assert.deepEqual(again.sources,[]);
 }
 const invalid=selectSfornoTurn(all,'Numbers 999:999',null,context),cont=selectSfornoTurn(all,'Could you elaborate?',invalid.scope,context);assert(!cont.available);assert.deepEqual(cont.sources,[]);
});
test('All five length-bounded multipart locators retrieve both exact parts with explicit excerpt identity; never truncate or silently combine',()=>{
 for(const ref of ['Leviticus 1:2:2','Leviticus 13:47:1','Leviticus 17:7:1','Numbers 19:2:1','Numbers 20:8:1']){
  const t=selectSfornoTurn(all,'Sforno on '+ref,null,context);caps(t.sources);assert.deepEqual(t.sources.map(r=>r.ref),Array(2).fill('Sforno on '+ref));assert.deepEqual(t.sources.map(r=>r.excerptPart),[1,2]);assert(t.sources.every(r=>r.excerptParts===2));assert(t.sources[0].sourceSpeaker.includes('Excerpt 1 of 2'));assert(t.sources[1].sourceSpeaker.includes('Excerpt 2 of 2'));
 }
});
test('Actual ordinary grounding exact user words, optional marker only offered authored text; wrong Sage/character marker excluded; empty scoped result stays warm',()=>{
 for(const lang of ['en','es','he']){
  const q='What does Sforno say on Exodus 7:3:1?',turn=selectSfornoTurn(all,q,null,context),g=buildGroundingPayload({mode:'mefaresh',figure:sforno,parsha:context,lang}),payload=wrapSfornoTurn({grounding:g,message:q,turn});
  assert.equal(extractDisplayMessage(payload),q);assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('Course ledger summaries, other sages'));assert.deepEqual(offeredLedgerIds(payload),turn.sources.map(r=>r.id));
  const data=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(data.mefaresh.name,'Sforno');assert.equal(data.authored_source_scope.author,'Sforno');assert.equal(data.approved_source_shelf[0].ref,'Sforno on Exodus 7:3:1');assert.match(data.approved_source_shelf[0].sourceSpeaker,/distinct from Ramban/);
  const offered=turn.sources[0],wrong=all.find(r=>r.ref!=='Sforno on Exodus 7:3:1');
  const messages=[{role:'user',content:payload},{role:'assistant',content:'A warm reflection. [[OK_SRC:'+offered.id+']] [[OK_SRC:'+wrong.id+']] [[OK_SRC:pharaoh-torah-exodus-7-3-5]] [[OK_SRC:made-up-ramban-ref]]'}];
  const reply=annotateLedgerMessages(messages,all)[1];assert.equal(reply.content,'A warm reflection.');assert.deepEqual(reply.ledgerSources.map(x=>x.id),[offered.id]);
  const missing=selectSfornoTurn(all,'Genesis 999:999',null,context),fallback=wrapSfornoTurn({grounding:g,message:'Genesis 999:999',turn:missing});assert.equal(extractDisplayMessage(fallback),'Genesis 999:999');assert.deepEqual(offeredLedgerIds(fallback),[]);assert(fallback.includes('avoid shifting to another book or chapter'));assert(fallback.includes('without inventing a quote')||fallback.includes('no invented citations or blanket refusal'));
 }
});
test('Local five exact digest-pinned book fetches, concurrent cache, tamper and incomplete failure, original five startup requests unchanged',async()=>{
 const malformed=raws.map(x=>new Uint8Array(x));malformed[0][20]^=1;await assert.rejects(readSfornoCorpus(malformed),/Wrong Sforno book bytes/);await assert.rejects(readSfornoCorpus(raws.slice(0,4)),/Incomplete authored corpus/);
 const calls=[];globalThis.fetch=async(u,args)=>{calls.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raws[WORKS.findIndex(w=>w.path===u)]);};
 const [a,b]=await Promise.all([loadSfornoCorpus(),loadSfornoCorpus()]);assert.equal(a,b);assert.equal(a.length,3795);assert.equal(await loadSfornoCorpus(),a);assert.deepEqual(calls.sort(),WORKS.map(w=>w.path).sort());
 globalThis.fetch=async(u)=>new Response(u===WORKS[0].path?'missing':raws[WORKS.findIndex(w=>w.path===u)],{status:u===WORKS[0].path?404:200});assert.deepEqual(await fetchSfornoCorpus(),[]);
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
