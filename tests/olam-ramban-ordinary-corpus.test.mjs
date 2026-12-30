import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,isRambanOrdinary,readRambanCorpus,fetchRambanCorpus,loadRambanCorpus,expandRambanShelf,selectRambanTurn,wrapRambanTurn} from '../src/lib/olam-reviewed-study/ramban-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,loadDialogueCatalog,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const ramban=resolveMefaresh(catalog,'ramban'),ctx={id:14,name:'Vaera'},all=await readRambanCorpus(raws);
const groups=new Map();for(const r of all){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}
const topicCases=[
  [
    "Creator and first matter",
    "Ramban on Genesis 1:1:3",
    [
      1
    ],
    [
      "How do you describe creation from absolute nothing and the first primordial matter?",
      "¿Cómo describes la creación desde la nada absoluta y la primera materia primordial?",
      "איך אתה מסביר בריאה מאפיסה מוחלטת והחומר ההיולי הראשוני?"
    ]
  ],
  [
    "Origin of soul",
    "Ramban on Genesis 2:7:1",
    [
      1
    ],
    [
      "What does Hashem breathing the soul of life into Adam say about the origin of the neshama?",
      "¿Qué indica el soplo del alma de vida de Hashem en Adam sobre el origen de la neshamá?",
      "מה משמעות וייפח באפיו נשמת חיים לגבי יסוד וסוד הנפש?"
    ]
  ],
  [
    "Yaakov ladder and providence",
    "Ramban on Genesis 28:12:1",
    [
      1
    ],
    [
      "What does Yaakov’s ladder and the angels going up and down teach about providence?",
      "¿Qué enseña la escalera de Yaakov con los ángeles que suben y bajan sobre la providencia?",
      "מה מלמד סולם יעקב והמלאכים העולים ויורדים על ההשגחה?"
    ]
  ],
  [
    "Two reasons for hardening",
    "Ramban on Exodus 7:3:1",
    [
      1
    ],
    [
      "What are your two explanations for hardening Pharaoh’s heart and the tension with repentance?",
      "¿Cuáles son tus dos explicaciones del endurecimiento del corazón del faraón y la tensión con el arrepentimiento?",
      "מה שני הטעמים שלך להכבדת לב פרעה ולשאלת התשובה?"
    ]
  ],
  [
    "Hidden miracles",
    "Ramban on Exodus 13:16:1",
    [
      3
    ],
    [
      "Why do you say that the great public miracles teach us to acknowledge the hidden miracles?",
      "¿Por qué dices que los grandes milagros públicos nos enseñan a reconocer los milagros ocultos?",
      "למה אתה אומר שמן הנסים הגדולים המפורסמים אדם מודה בנסים הנסתרים?"
    ]
  ],
  [
    "Korban thought speech deed",
    "Ramban on Leviticus 1:9:1",
    [
      2
    ],
    [
      "How does your explanation of korbanot connect thought, speech and action with repentance?",
      "¿Cómo conecta tu explicación de los korbanot pensamiento, habla y acción con arrepentimiento?",
      "איך אתה מקשר קרבן לכפרה על מחשבה דיבור ומעשה?"
    ]
  ],
  [
    "Restraint and holiness",
    "Ramban on Leviticus 19:2:2",
    [
      1
    ],
    [
      "What do you mean by a person becoming a naval birshut haTorah and why is restraint part of holiness?",
      "¿Qué significa ser un naval birshut haTorá y por qué la moderación es parte de la santidad?",
      "מה הכוונה נבל ברשות התורה ולמה פרישות שייכת לקדושה?"
    ]
  ],
  [
    "Love fellow without envy",
    "Ramban on Leviticus 19:18:1",
    [
      1
    ],
    [
      "What does loving my fellow as myself mean if the heart cannot love another exactly as itself, and how do we remove envy?",
      "¿Qué significa amar al prójimo como a mí mismo si el corazón no puede amar a otro exactamente igual, y cómo quitar la envidia?",
      "מה פירוש ואהבת לרעך כמוך אם הלב לא יכול לאהוב את חברו כנפשו, ומה עם קנאה?"
    ]
  ],
  [
    "Aharon menorah consolation",
    "Ramban on Numbers 8:2:1",
    [
      1,
      2
    ],
    [
      "Why did the menorah console Aharon when the princes dedicated their offerings?",
      "¿Por qué la menorá consoló a Aharón cuando los príncipes dedicaron sus ofrendas?",
      "למה המנורה מנחמת את אהרן על חנוכת הנשיאים?"
    ]
  ],
  [
    "Spies consent and initiative",
    "Ramban on Numbers 13:2:1",
    [
      1
    ],
    [
      "How do you understand Shelach lecha and Moshe’s decision to send spies rather than a command obliging him?",
      "¿Cómo entiendes Shelaj lejá y la decisión de Moshé de enviar espías en vez de una orden obligatoria?",
      "איך אתה מבין שלח לך לדעתך, האם משה נצטווה או החליט לשלוח מרגלים?"
    ]
  ],
  [
    "Merivah uncertainty",
    "Ramban on Numbers 20:8:1",
    [
      1
    ],
    [
      "Why do you say that the sin of Moshe and Aharon at Mei Merivah is not clear in the verse itself?",
      "¿Por qué dices que el pecado de Moshé y Aharón en Mei Merivá no está claro en el versículo mismo?",
      "למה אתה אומר שהחטא של משה ואהרן במי מריבה אינו מתפרסם בכתוב?"
    ]
  ],
  [
    "Shema unity",
    "Ramban on Deuteronomy 6:4:1",
    [
      1
    ],
    [
      "What does the Shema express about the oneness of Hashem in your explanation?",
      "¿Qué expresa el Shemá sobre la unidad de Hashem en tu explicación?",
      "מה שמע ישראל מבטא על אחדות ה׳ בפירושך?"
    ]
  ],
  [
    "Animal compassion",
    "Ramban on Deuteronomy 22:6:1",
    [
      1,
      3
    ],
    [
      "How does shiluach haken teach us not to become cruel and to develop compassion?",
      "¿Cómo nos enseña shiluaj hakén a no volvernos crueles y desarrollar compasión?",
      "איך שילוח הקן מלמד שלא נהיה אכזרים אלא נרחם?"
    ]
  ],
  [
    "Circumcision of heart and choice",
    "Ramban on Deuteronomy 30:6:1",
    [
      1
    ],
    [
      "What does circumcision of the heart mean, and how does Hashem help someone who seeks to return?",
      "¿Qué significa la circuncisión del corazón y cómo ayuda Hashem a quien quiere retornar?",
      "מה פירוש ומל ה׳ את לבבך והבא ליטהר מסייעין אותו?"
    ]
  ],
  [
    "Near command teshuvah",
    "Ramban on Deuteronomy 30:11:1",
    [
      1
    ],
    [
      "Do you understand the command that is not distant from us as teshuvah specifically?",
      "¿Entiendes el mandamiento que no está lejos de nosotros como referido específicamente a la teshuvá?",
      "האם המצווה הזאת לא נפלאת ולא רחוקה היא מצוות התשובה בפרט?"
    ]
  ]
],exactCases=[
  [
    "Genesis 1:1:3",
    [
      "Please explain Genesis 1:1:3.",
      "Explica Génesis 1:1:3.",
      "הסבר בבראשית 1:1:3."
    ]
  ],
  [
    "Exodus 7:3:1",
    [
      "What do you teach in Exodus chapter 7 verse 3 comment 1?",
      "¿Qué enseñas en Éxodo capítulo 7 versículo 3 comentario 1?",
      "מה פירשת בשמות פרק ז׳ פסוק ג׳ פירוש 1?"
    ]
  ],
  [
    "Leviticus 19:2:2",
    [
      "What do you mean in Leviticus 19:2:2?",
      "¿Qué quieres decir en Levítico 19:2:2?",
      "מה כוונתך בויקרא 19:2:2?"
    ]
  ],
  [
    "Numbers 8:2:1",
    [
      "Read Numbers 8:2:1.",
      "Lee Números 8:2:1.",
      "קרא בבמדבר 8:2:1."
    ]
  ],
  [
    "Deuteronomy 30:11:1",
    [
      "Explain Deuteronomy 30:11:1.",
      "Explica Deuteronomio 30:11:1.",
      "הסבר בדברים 30:11:1."
    ]
  ],
  [
    "Genesis 18:19:1",
    [
      "Please focus on Genesis 18:19:1.",
      "Por favor enfócate en Génesis 18:19:1.",
      "התמקד בבראשית 18:19:1."
    ]
  ],
  [
    "Leviticus 19:18:1",
    [
      "Explain Leviticus 19:18:1.",
      "Explica Levítico 19:18:1.",
      "הסבר בויקרא 19:18:1."
    ]
  ],
  [
    "Deuteronomy 16:20:1",
    [
      "What did you say about Deuteronomy 16:20:1?",
      "¿Qué dijiste sobre Deuteronomio 16:20:1?",
      "מה פירשת בדברים 16:20:1?"
    ]
  ]
],scopes={
  "en": [
    [
      "Genesis 1:1:3",
      "Please cite Genesis 1:1:3."
    ],
    [
      "Genesis 1:1:3",
      "Can you explain that more?"
    ],
    [
      "Genesis 2",
      "Now chapter 2."
    ],
    [
      "Genesis 2",
      "Could you elaborate?"
    ],
    [
      "Exodus 7:3",
      "Now Exodus 7:3, not Genesis."
    ],
    [
      "Exodus 7:3",
      "Restate it."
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
      "Numbers 8:2",
      "Now read Numbers 8:2."
    ],
    [
      "Numbers 8:2",
      "Tell me more."
    ],
    [
      "BROAD",
      "Across your whole Torah commentary, what are your two reasons for hardening Pharaoh’s heart?"
    ],
    [
      "UNSUPPORTED",
      "Explain chapter 1 of Derekh Hashem."
    ]
  ],
  "es": [
    [
      "Genesis 1:1:3",
      "Cita Génesis 1:1:3."
    ],
    [
      "Genesis 1:1:3",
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
      "Reformúlalo."
    ],
    [
      "INVALID",
      "Busca Éxodo 999:999."
    ],
    [
      "INVALID",
      "¿Qué dice allí?"
    ],
    [
      "Numbers 8:2",
      "Ahora Números 8:2."
    ],
    [
      "Numbers 8:2",
      "Cuéntame más."
    ],
    [
      "BROAD",
      "En toda tu obra de comentarios a la Torá, ¿cuáles son tus dos razones para endurecer el corazón del faraón?"
    ],
    [
      "UNSUPPORTED",
      "Explica el capítulo 1 de Derekh Hashem."
    ]
  ],
  "he": [
    [
      "Genesis 1:1:3",
      "תביא את פירושך לבראשית 1:1:3."
    ],
    [
      "Genesis 1:1:3",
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
      "חפש בשמות 999:999."
    ],
    [
      "INVALID",
      "מה כתוב שם?"
    ],
    [
      "Numbers 8:2",
      "עכשיו במדבר 8:2."
    ],
    [
      "Numbers 8:2",
      "תגיד עוד על זה."
    ],
    [
      "BROAD",
      "בכל פירושך לתורה, מה שני הטעמים להכבדת לב פרעה?"
    ],
    [
      "UNSUPPORTED",
      "תסביר את פרק א׳ בספר דרך ה׳."
    ]
  ]
},compares=[
  [
    "en",
    "Compare Genesis 2:7:1 and Exodus 7:3:1."
  ],
  [
    "es",
    "Compara Génesis 2:7:1 y Éxodo 7:3:1."
  ],
  [
    "he",
    "השווה בראשית 2:7:1 ושמות 7:3:1."
  ]
],pagination=[
  [
    "Genesis 46:1:1",
    6,
    [
      15508
    ]
  ],
  [
    "Leviticus 25:5:1",
    4,
    [
      11110
    ]
  ],
  [
    "Numbers 20:8:1",
    4,
    [
      10714
    ]
  ],
  [
    "Exodus 13:16:1",
    3,
    [
      8304
    ]
  ],
  [
    "Deuteronomy 22:6:1",
    4,
    [
      9395
    ]
  ],
  [
    "Numbers 8:2:1",
    2,
    [
      5095
    ]
  ]
];
const sum=rows=>rows.reduce((n,x)=>n+x.hebrew.length,0),parts=t=>t.sources.map(r=>r.excerptPart);
const caps=t=>{assert(t.sources.length<=6);assert(sum(t.sources)<=6500);assert(t.sources.every(r=>r.author==='Ramban'&&r.personaIds.length===1&&r.personaIds[0]==='ramban'));assert.equal(new Set(t.sources.map(r=>r.id)).size,t.sources.length)};
function pageCheck(t){
 caps(t);
 for(const p of t.pages||[]){const rows=t.sources.filter(r=>r.ref===p.ref);assert.deepEqual(parts({sources:rows}),p.offeredParts);assert.equal(p.totalParts,groups.get(p.ref).length);assert.equal(p.complete,rows.length===p.totalParts);assert.equal(p.nextPart,rows.at(-1).excerptPart<p.totalParts?rows.at(-1).excerptPart+1:null);assert.equal(p.previousPart,rows[0].excerptPart>1?rows[0].excerptPart-1:null)}
}
test('Ramban whole archived default Chumash nodes: 2128 unique locators / 2425 exact display parts, edition and rights, no other role',()=>{
 assert.equal(WORKS.length,5);assert.deepEqual(WORKS.map(w=>w.parts),[740,592,348,315,430]);assert.deepEqual(WORKS.map(w=>w.refs),[683,513,274,274,384]);assert.deepEqual(WORKS.map(w=>w.excludedNamedNodes),[['Introduction','Foreword'],['Introduction'],['Introduction'],['Introduction'],['Introduction']]);
 assert.equal(all.length,2425);assert.equal(new Set(all.map(s=>s.id)).size,2425);assert.equal(groups.size,2128);assert(Object.isFrozen(all)&&all.every(Object.isFrozen));assert.equal([...groups.values()].filter(r=>r.length>1).length,223);assert.equal([...groups.values()].filter(r=>sum(r)>6500).length,44);
 const index=new Map(all.map(r=>[r.id,r]));
 for(const [i,w] of WORKS.entries()){
  assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.equal(raws[i].length,w.bytes);
  let original=JSON.parse(raws[i]);assert.equal(original.metadata.license,'CC0');assert.equal(original.metadata.version,'Sefaria Vocalized Edition');assert.equal(original.metadata.exportSha256,w.exportSha256);
  for(const r of original.segments){const row=index.get('ramban-'+r.id);assert.equal(row.hebrew,r.hebrew);assert.equal(row.ref,r.ref);assert.equal(row.url,r.url);assert.equal(row.excerptPart,r.part);assert.equal(row.excerptParts,r.parts);assert.equal(row.parshaIds[0],r.parshaId);assert.equal(row.version,'Sefaria Vocalized Edition');assert.equal(row.license,'CC0');assert.equal(row.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert.equal(row.evidenceRole,'authored-commentary');assert(row.hebrew.length<=3600);}
 }
 assert(isRambanOrdinary('mefaresh',ramban));assert(!isRambanOrdinary('character',ramban));assert(!isRambanOrdinary('mefaresh',{...ramban,name:'Sforno'}));for(const role of catalog.mefarshim.filter(r=>r.id!=='ramban'))assert(!isRambanOrdinary('mefaresh',role));for(const role of catalog.characters)assert(!isRambanOrdinary('character',role));
 assert.equal(expandRambanShelf([],all),all);assert.equal(expandRambanShelf([],Object.freeze([...all])).length,0);
 const one=all[0],fakeOld={...one,id:'ramban-legacy-exact',rambanCorpus:false};const expanded=expandRambanShelf([fakeOld,{...one,id:'foreign-voice',personaIds:['sforno'],author:'Sforno'}],all);assert.equal(expanded.length,2426);assert(expanded.some(r=>r.id===one.id)&&expanded.some(r=>r.id===fakeOld.id));assert(!expanded.some(r=>r.author==='Sforno'));
});
test('45 independently source-checked EN/ES/HE broad questions match the actual relevant part, not only canonical locator; ordinary clarification keeps offered parts',()=>{
 for(const [name,ref,expected,questions] of topicCases)for(const q of questions){const t=selectRambanTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.some(r=>r.ref===ref&&expected.includes(r.excerptPart)),name+': '+q);assert.equal(t.scope.mode,'broad')}
 for(const [q,follow,ref,expected]of [['Why are hidden miracles important?','What do you mean?','Ramban on Exodus 13:16:1',3],['Why are hidden miracles important?','Can you expand on that?','Ramban on Exodus 13:16:1',3],['¿Qué son los milagros ocultos?','¿Qué significa eso?','Ramban on Exodus 13:16:1',3],['¿Qué son los milagros ocultos?','¿Puedes explicarlo mejor?','Ramban on Exodus 13:16:1',3],['מה מלמד הנסים הנסתרים?','מה הכוונה?','Ramban on Exodus 13:16:1',3],['מה מלמד הנסים הנסתרים?','אפשר להרחיב על זה?','Ramban on Exodus 13:16:1',3]]){const a=selectRambanTurn(all,q,null,ctx),b=selectRambanTurn(all,follow,a.scope,ctx);assert(a.sources.some(r=>r.ref===ref&&r.excerptPart===expected));assert.deepEqual(b.sources.map(r=>r.id),a.sources.map(r=>r.id))}
 const no=selectRambanTurn(all,'How do I repair a spaceship fuel pump?',null,ctx);assert(!no.available);assert.deepEqual(no.sources,[]);
});
test('24 arbitrary natural explicit refs across all five books, 3 explicit comparisons, and Hebrew typographic shorthand',()=>{
 for(const [ref,questions] of exactCases)for(const q of questions){const t=selectRambanTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.every(r=>r.ref==='Ramban on '+ref),q);assert.equal(t.scope.mode,'pinned')}
 for(const [lang,q] of compares){const t=selectRambanTurn(all,q,null,ctx);pageCheck(t);assert.deepEqual(new Set(t.sources.map(r=>r.ref)),new Set(['Ramban on Genesis 2:7:1','Ramban on Exodus 7:3:1']),lang);assert.deepEqual(t.omittedTargets,[])}
 for(const q of ['מה אומר הרמב״ן על שמות יג׳ פסוק טז׳ פירוש 1?','שמות י״ג:ט״ז:1','בספר שמות פרק י״ג פסוק ט״ז','ספר שמות פרק יג׳ פסוק טז׳ קטע 1']){const t=selectRambanTurn(all,q,null,ctx);pageCheck(t);assert(t.sources.every(r=>r.ref==='Ramban on Exodus 13:16:1'));assert.deepEqual(parts(t),[1,2],q)}
 const over=selectRambanTurn(all,'Compare Genesis 46:1:1 and Exodus 13:16:1 and Leviticus 25:5:1',null,ctx);pageCheck(over);assert.deepEqual(over.sources.map(r=>r.ref),['Ramban on Genesis 46:1:1','Ramban on Exodus 13:16:1']);assert.deepEqual(over.omittedTargets,[{book:'Leviticus',chapter:25,verse:5,segment:1}]);const clarify=selectRambanTurn(all,'Could you elaborate?',over.scope,ctx);assert.deepEqual(clarify.sources.map(r=>r.id),over.sources.map(r=>r.id));assert.deepEqual(clarify.omittedTargets,over.omittedTargets);const ambiguous=selectRambanTurn(all,'next excerpts',over.scope,ctx);assert(!ambiguous.available);assert.deepEqual(ambiguous.sources,[]);
});
test('36 multilingual source focus/followup/switch/invalid/reset and exclusions of non-default works',()=>{
 for(const [lang,steps] of Object.entries(scopes)){let prior=null;for(const [want,q] of steps){const t=selectRambanTurn(all,q,prior,ctx);caps(t);prior=t.scope;if(['INVALID','UNSUPPORTED'].includes(want)){assert(!t.available,lang+': '+q);assert.deepEqual(t.sources,[])}else if(want==='BROAD'){assert.equal(t.scope.mode,'broad');assert(t.available)}else{assert(t.available&&t.sources.every(r=>r.ref.startsWith('Ramban on '+want)),lang+': '+q)}}}
 for(const q of ['Genesis 0:1','Genesis 51:1','Exodus 7:999','Exodus 7:3:99','Introduction to Genesis','Preface to Exodus','Torat HaAdam','What is your letter of Ramban?','שער הגמול','פירוש איוב','Explain chapter 1 of Derekh Hashem']){const t=selectRambanTurn(all,q,null,ctx);assert(!t.available,q);assert.deepEqual(t.sources,[])}
 const first=selectRambanTurn(all,'Exodus 7:3:1',null,ctx);
 const ordinary=selectRambanTurn(all,'תסביר לי דברים נוספים בבקשה',first.scope,ctx);assert.deepEqual(ordinary.sources.map(r=>r.id),first.sources.map(r=>r.id));
 const next=selectRambanTurn(all,'עכשיו פרק יג׳ פסוק טז׳ פירוש 1',first.scope,ctx);assert(next.sources.every(r=>r.ref==='Ramban on Exodus 13:16:1'));assert.deepEqual(parts(next),[1,2]);
 const later=selectRambanTurn(all,'עכשיו פסוק טז׳ קטע 99',next.scope,ctx);assert(!later.available);assert.deepEqual(later.sources,[]);
});
test('Every 223 multipart locator fits exact intact parts across bounded pages, all 44 oversized exhaustively traversed without gap, truncation, wrap or wrong locator',()=>{
 let oversized=0,verified=0;
 for(const [ref,rows] of groups){if(rows.length<2)continue;let t=selectRambanTurn(all,ref,null,ctx),visited=[];
  while(t.available){pageCheck(t);assert(t.sources.every(r=>r.ref===ref));assert(t.sources.every(r=>rows.some(x=>x.id===r.id&&x.hebrew===r.hebrew)));visited.push(...parts(t));
   const f=selectRambanTurn(all,'Can you explain that more?',t.scope,ctx);assert.deepEqual(f.sources.map(r=>r.id),t.sources.map(r=>r.id));
   const n=selectRambanTurn(all,'next excerpts',t.scope,ctx);if(!n.available){assert(/final archived excerpt/.test(n.reason));assert.equal(t.pages[0].nextPart,null);break}assert(visited.length<rows.length);t=n}
  assert.deepEqual(visited,rows.map(r=>r.excerptPart),ref);if(sum(rows)>6500)oversized++;verified++;
 }
 assert.equal(verified,223);assert.equal(oversized,44);
 for(const [ref,n,[chars]] of pagination){const rr=groups.get('Ramban on '+ref);assert.equal(rr.length,n);assert.equal(sum(rr),chars)}
});
test('Explicit selected part, next/previous and invalid no-source handling in three languages, correct whole exact Numbers 8:2:1',()=>{
 for(const [start,next,previous,p2,bad,rest] of [
  ['Genesis 46:1:1','next excerpts','previous excerpts','excerpt 2','excerpt 99','Could you elaborate?'],
  ['Génesis 46:1:1','fragmentos siguientes','fragmentos anteriores','fragmento 2','fragmento 99','¿Puedes ampliarlo?'],
  ['בראשית 46:1:1','הקטעים הבאים','הקטעים הקודמים','חלק ב׳','חלק 99','מה הכוונה?']]){
  let a=selectRambanTurn(all,start,null,ctx),b=selectRambanTurn(all,next,a.scope,ctx),c=selectRambanTurn(all,next,b.scope,ctx),d=selectRambanTurn(all,previous,c.scope,ctx);for(const t of [a,b,c,d])pageCheck(t);
  assert.deepEqual(parts(a),[1,2]);assert.deepEqual(parts(b),[3,4]);assert.deepEqual(parts(c),[5,6]);assert.deepEqual(parts(d),[3,4]);const n=selectRambanTurn(all,next,c.scope,ctx);assert(!n.available);assert(/final/.test(n.reason));
  const chosen=selectRambanTurn(all,p2,d.scope,ctx);assert.deepEqual(parts(chosen),[2]);const invalid=selectRambanTurn(all,bad,chosen.scope,ctx);assert(!invalid.available);assert(/does not exist/.test(invalid.reason));assert(!selectRambanTurn(all,rest,invalid.scope,ctx).available);assert.deepEqual(parts(selectRambanTurn(all,p2,invalid.scope,ctx)),[2]);
 }
 const menorah=selectRambanTurn(all,'Numbers 8:2:1',null,ctx);assert.deepEqual(parts(menorah),[1,2]);assert(menorah.pages[0].complete);assert.equal(sum(menorah.sources),5095);
 for(const q of ['Excerpt 4','fragmentos siguientes','הקטעים הבאים']){const t=selectRambanTurn(all,q,null,ctx);assert(!t.available);assert.deepEqual(t.sources,[])}
});
test('Warm hidden ordinary source envelope and actual citations bound only to offered exact Ramban part; later valid but unoffered parts not rendered',()=>{
 for(const lang of ['en','es','he']){const q='Ramban on Exodus 13:16:1 part 3',turn=selectRambanTurn(all,q,null,ctx),grounding=buildGroundingPayload({mode:'mefaresh',figure:ramban,parsha:ctx,lang}),payload=wrapRambanTurn({grounding,message:q,turn});
  assert.equal(extractDisplayMessage(payload),q);assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('no invented citations or blanket refusal'));assert.deepEqual(offeredLedgerIds(payload),turn.sources.map(r=>r.id));assert.deepEqual(parts(turn),[3]);
  const data=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(data.mefaresh.name,'Ramban');assert.equal(data.authored_source_scope.author,'Ramban');assert.deepEqual(data.authored_source_scope.pages[0].offeredParts,[3]);assert.equal(data.authored_source_scope.pages[0].totalParts,3);assert(!data.authored_source_scope.pages[0].complete);assert.match(data.approved_source_shelf[0].sourceSpeaker,/Excerpt 3 of 3/);
  const row=turn.sources[0],wrong=all.find(r=>r.ref===row.ref&&r.excerptPart===1),msgs=[{role:'user',content:payload},{role:'assistant',content:'A warm reply. [[OK_SRC:'+row.id+']] [[OK_SRC:'+wrong.id+']] [[OK_SRC:sforno-work-00000000000000000000]]'}];const reply=annotateLedgerMessages(msgs,all)[1];assert.equal(reply.content,'A warm reply.');assert.deepEqual(reply.ledgerSources.map(x=>x.id),[row.id]);
  const missing=selectRambanTurn(all,'Torat HaAdam',null,ctx),empty=wrapRambanTurn({grounding,message:'Torat HaAdam',turn:missing});assert.equal(extractDisplayMessage(empty),'Torat HaAdam');assert.deepEqual(offeredLedgerIds(empty),[]);assert(empty.includes('avoid shifting to another book or chapter'));assert(empty.includes('no invented citations or blanket refusal'));
 }
});
test('Only explicit Ramban local five digest-pinned work fetches, concurrent cache, tamper and unavailable asset fallback, old native five startup paths unchanged',async()=>{
 const malformed=raws.map(x=>new Uint8Array(x));malformed[0][20]^=1;await assert.rejects(readRambanCorpus(malformed),/Wrong Ramban book bytes/);await assert.rejects(readRambanCorpus(raws.slice(0,4)),/Incomplete authored corpus/);
 const calls=[];globalThis.fetch=async(u,args)=>{calls.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raws[WORKS.findIndex(w=>w.path===u)])};const [a,b]=await Promise.all([loadRambanCorpus(),loadRambanCorpus()]);assert.equal(a,b);assert.equal(a.length,2425);assert.equal(await loadRambanCorpus(),a);assert.deepEqual(calls.sort(),WORKS.map(w=>w.path).sort());
 globalThis.fetch=async(u)=>new Response(u===WORKS[0].path?'missing':raws[WORKS.findIndex(w=>w.path===u)],{status:u===WORKS[0].path?404:200});assert.deepEqual(await fetchRambanCorpus(),[]);
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
