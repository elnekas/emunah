import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,LOGICAL_BOOKS,validateOhrLiteralBrackets,isOhrHaChaimOrdinary,readOhrHaChaimCorpus,fetchOhrHaChaimCorpus,loadOhrHaChaimCorpus,expandOhrHaChaimShelf,selectOhrHaChaimTurn,wrapOhrHaChaimTurn} from '../src/lib/olam-reviewed-study/ohr-hachaim-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,loadDialogueCatalog,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages,parseLedgerSources} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const ohrHaChaim=resolveMefaresh(catalog,'ohr-hachaim'),ctx={id:14,name:'Vaera'},all=await readOhrHaChaimCorpus(raws);
const groups=new Map();for(const r of all){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}
const topicCases=[
  [
    "One speech then tikkun",
    "Or HaChaim on Genesis 1:1:7",
    [
      1
    ],
    [
      "How do you distinguish creating everything in one divine utterance from arranging it over six days, like preparing the materials to build a palace?",
      "¿Cómo distingues crear todo en una sola expresión divina y ordenarlo durante seis días, como preparar los materiales de un palacio?",
      "מה ההבדל בין בריאת הכל במאמר אחד לבין תיקונו בששת ימים, כמו הכנת אבנים ועצים לבניית ארמון?"
    ]
  ],
  [
    "Shabbat and partnership",
    "Or HaChaim on Genesis 2:3:6",
    [
      1
    ],
    [
      "How does observing Shabbat make a person a partner in creation if creation has already happened?",
      "¿Cómo hace la observancia del Shabat que la persona sea socia en la creación si esta ya ocurrió?",
      "איך שמירת השבת עושה את האדם שותף במעשה בראשית אם הבריאה כבר נגמרה?"
    ]
  ],
  [
    "Yaakov vs Israel names",
    "Or HaChaim on Genesis 47:28:4",
    [
      1
    ],
    [
      "Why does the Torah call him Yaakov at times of grief and Israel when joy or leadership returns?",
      "¿Por qué la Torá lo llama Yaakov en momentos de duelo e Israel cuando vuelven la alegría o el liderazgo?",
      "למה התורה קוראת לו יעקב בזמני אבל וצער וישראל כשחוזרים השמחה והשררה?"
    ]
  ],
  [
    "Emunah and action at sea",
    "Or HaChaim on Exodus 14:15:2",
    [
      1
    ],
    [
      "Why did Hashem tell Moshe to stop crying out and tell Israel to move forward, how did faith and action relate to His mercy?",
      "¿Por qué dijo Hashem a Moshé que dejara de clamar y que Israel avanzara, cómo se relacionaron la fe y la acción con la misericordia?",
      "למה אמר ה׳ למשה מה תצעק אלי ודבר אל בני ישראל ויסעו, ואיך אמונה ובטחון ומעשה קשורים למידת הרחמים?"
    ]
  ],
  [
    "Cooperative Torah learning",
    "Or HaChaim on Exodus 19:2:6",
    [
      1
    ],
    [
      "Why was learning together, sharpening one another and explaining the Torah with a welcoming face part of preparing for Sinai?",
      "¿Por qué aprender juntos, agudizar el entendimiento y explicarse la Torá con amabilidad fue parte de prepararse para Sinaí?",
      "למה להתחבר בלב שלם ולחדד ולהסביר פנים זה לזה היה חלק מן ההכנה לקבלת התורה?"
    ]
  ],
  [
    "Mishkan בתוך Israel",
    "Or HaChaim on Exodus 25:8:3",
    [
      1
    ],
    [
      "Why does the verse say the Shechinah will dwell among them rather than inside the Mishkan, and how are the four camps involved?",
      "¿Por qué dice el versículo que la Shejiná habitará entre ellos y no dentro del Mishkán, y qué relación tienen los cuatro campamentos?",
      "למה ושכנתי בתוכם ולא בתוכו ואיך קשורים ארבעת הדגלים שסביב המשכן?"
    ]
  ],
  [
    "Moshe approach through Israel",
    "Or HaChaim on Leviticus 1:2:10",
    [
      1
    ],
    [
      "What do you mean by reading mikem as saying that Moshe’s exceptional closeness to the Shechinah came through the people of Israel?",
      "¿Qué quieres decir al leer mikem como que la cercanía excepcional de Moshé a la Shejiná llegó a través del pueblo de Israel?",
      "מה הכוונה ברמז כי יקריב מכם שהקרבת משה לשכינה היתה באמצעות ישראל?"
    ]
  ],
  [
    "Repeated transmission accuracy",
    "Or HaChaim on Leviticus 19:2:1",
    [
      1
    ],
    [
      "Why did Moshe usually teach in successive groups and how might each group repeating the teaching help detect a change in what was heard?",
      "¿Por qué solía enseñar Moshé en grupos sucesivos y cómo permitía repetir la enseñanza detectar diferencias en lo escuchado?",
      "למה משה שנה לקבוצות זו אחר זו ואיך חזרת הדברים בין הכתות מגלה השתנות בנשמע?"
    ]
  ],
  [
    "Unity of hearts and anti-revenge",
    "Or HaChaim on Leviticus 19:18:1",
    [
      1
    ],
    [
      "How do not taking revenge and not bearing a grudge lead to unity of hearts, and why does the verse connect this to the unity of Hashem’s name?",
      "¿Cómo conducen no vengarse ni guardar rencor a la unidad de los corazones y por qué lo vincula el versículo con la unidad del nombre de Hashem?",
      "איך לא תיקום ולא תיטור קשורים לייחוד הלבבות ולייחוד שמו של ה׳?"
    ]
  ],
  [
    "Aharon daily dedication",
    "Or HaChaim on Numbers 8:2:5",
    [
      1
    ],
    [
      "Why did the Menorah comfort Aharon after the princes dedicated the altar, and how is his service a new dedication every day?",
      "¿Por qué consoló la Menorá a Aharón después de que los príncipes inauguraron el altar y cómo es su servicio una nueva dedicación diaria?",
      "למה המנורה ניחמה את אהרן על חנוכת הנשיאים ואיך הוא מחנך את המנורה מחדש בכל יום?"
    ]
  ],
  [
    "Tzitzit chesed and rachamim",
    "Or HaChaim on Numbers 15:39:6",
    [
      1
    ],
    [
      "What do the white and blue tekhelet threads of tzitzit symbolize about chesed and rachamim?",
      "¿Qué simbolizan los hilos blancos y el azul tejelet del tzitzit sobre jésed y rajamim?",
      "מה הלבן והתכלת בציצית מסמלים לגבי חסד ורחמים?"
    ]
  ],
  [
    "Prophecy and interpretive uncertainty",
    "Or HaChaim on Numbers 20:8:13",
    [
      1
    ],
    [
      "How could Moshe misunderstand at the rock despite being a prophet, and what does a sage being greater than a prophet mean in your interpretation?",
      "¿Cómo pudo Moshé equivocarse ante la roca pese a ser profeta y qué significa en tu interpretación que el sabio es superior al profeta?",
      "איך משה רבינו יכול היה לטעות במי מריבה למרות נבואתו ומה הכוונה חכם עדיף מנביא בפירושך?"
    ]
  ],
  [
    "Choosing the good voluntarily",
    "Or HaChaim on Deuteronomy 6:4:2",
    [
      1
    ],
    [
      "Why do we choose Hashem out of love for His goodness rather than merely serving because there is no alternative?",
      "¿Por qué elegimos a Hashem por amor a su bondad y no simplemente porque no existe otra alternativa?",
      "למה אנו חפצים באלהותו של ה׳ אהבת הטוב ולא רק מפני שהוא אחד ואין מנוס ממנו?"
    ]
  ],
  [
    "Three dimensions of love",
    "Or HaChaim on Deuteronomy 6:5:4",
    [
      1
    ],
    [
      "How do the three kinds of love, for what is good, pleasant and beneficial, appear in your teaching about love of Hashem?",
      "¿Cómo aparecen las tres clases de amor, a lo bueno, lo agradable y lo beneficioso, en tu enseñanza sobre amar a Hashem?",
      "איך שלושת מיני האהבה, אהבת הטוב הערב והמועיל, נרמזים באהבת ה׳?"
    ]
  ],
  [
    "Yirah opening toward ahavah",
    "Or HaChaim on Deuteronomy 10:12:1",
    [
      1
    ],
    [
      "Why is yirah only the doorway toward loving Hashem, rather than the final aim of serving Him?",
      "¿Por qué la yirá es solo la puerta hacia amar a Hashem y no el objetivo final de servirle?",
      "למה היראה היא פתח להיכנס לשער האהבה ולא תכלית עבודת ה׳?"
    ]
  ]
],exactCases=[
  [
    "Genesis 1:1:7",
    [
      "Read Genesis 1:1:7.",
      "Lee Génesis 1:1:7.",
      "קרא בבראשית 1:1:7."
    ]
  ],
  [
    "Exodus 19:2:6",
    [
      "Please explain Exodus chapter 19 verse 2 comment 6.",
      "Explica Éxodo capítulo 19 versículo 2 comentario 6.",
      "הסבר בשמות פרק יט׳ פסוק ב׳ פירוש 6."
    ]
  ],
  [
    "Leviticus 19:2:1",
    [
      "What do you teach in Leviticus 19:2:1?",
      "¿Qué enseñas en Levítico 19:2:1?",
      "מה פירשת בויקרא 19:2:1?"
    ]
  ],
  [
    "Numbers 20:8:13",
    [
      "Explain Numbers 20:8:13.",
      "Explica Números 20:8:13.",
      "הסבר בבמדבר 20:8:13."
    ]
  ],
  [
    "Deuteronomy 10:12:1",
    [
      "What did you teach in Deuteronomy 10:12:1?",
      "¿Qué enseñaste en Deuteronomio 10:12:1?",
      "מה פירשת בדברים 10:12:1?"
    ]
  ],
  [
    "Genesis 47:28:4",
    [
      "Explain Genesis 47:28:4.",
      "Explica Génesis 47:28:4.",
      "הסבר בבראשית 47:28:4."
    ]
  ],
  [
    "Genesis 2:18:3",
    [
      "Please focus on Genesis 2:18:3.",
      "Enfócate en Génesis 2:18:3.",
      "התמקד בבראשית 2:18:3."
    ]
  ],
  [
    "Deuteronomy 6:4:2",
    [
      "What is your commentary in Deuteronomy 6:4:2?",
      "¿Qué comentas en Deuteronomio 6:4:2?",
      "מה פירשת בדברים 6:4:2?"
    ]
  ]
],scopes={
  "en": [
    [
      "Genesis 1:1:7",
      "Please cite Genesis 1:1:7."
    ],
    [
      "Genesis 1:1:7",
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
      "Exodus 19:2",
      "Now Exodus 19:2, not Genesis."
    ],
    [
      "Exodus 19:2",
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
      "Across your whole Torah commentary, why does Shabbat make us partners in creation?"
    ],
    [
      "UNSUPPORTED",
      "Explain chapter 1 of Derekh Hashem."
    ]
  ],
  "es": [
    [
      "Genesis 1:1:7",
      "Cita Génesis 1:1:7."
    ],
    [
      "Genesis 1:1:7",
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
      "Exodus 19:2",
      "Ahora Éxodo 19:2, no Génesis."
    ],
    [
      "Exodus 19:2",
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
      "En toda tu obra de comentarios a la Torá, ¿por qué el Shabat nos hace socios en la creación?"
    ],
    [
      "UNSUPPORTED",
      "Explica el capítulo 1 de Derekh Hashem."
    ]
  ],
  "he": [
    [
      "Genesis 1:1:7",
      "תביא את פירושך לבראשית 1:1:7."
    ],
    [
      "Genesis 1:1:7",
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
      "Exodus 19:2",
      "עכשיו שמות פרק יט׳ פסוק ב׳."
    ],
    [
      "Exodus 19:2",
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
      "בכל פירושך לתורה, למה שמירת השבת עושה אותנו שותפים במעשה בראשית?"
    ],
    [
      "UNSUPPORTED",
      "תסביר את פרק א׳ בספר דרך ה׳."
    ]
  ]
},compares=[
  [
    "en",
    "Compare Genesis 1:1:7 and Exodus 19:2:6."
  ],
  [
    "es",
    "Compara Génesis 1:1:7 y Éxodo 19:2:6."
  ],
  [
    "he",
    "השווה בראשית 1:1:7 ושמות 19:2:6."
  ]
],pagination=[
  [
    "Genesis 2:1:1",
    2,
    [
      3025
    ]
  ],
  [
    "Genesis 2:18:3",
    2,
    [
      3785
    ]
  ],
  [
    "Genesis 47:28:4",
    2,
    [
      4174
    ]
  ],
  [
    "Leviticus 19:2:1",
    2,
    [
      2852
    ]
  ]
];
const sum=rows=>rows.reduce((n,x)=>n+x.hebrew.length,0),parts=t=>t.sources.map(r=>r.excerptPart);
const caps=t=>{assert(t.sources.length<=6);assert(sum(t.sources)<=6500);assert(t.sources.every(r=>r.author==='Ohr HaChaim'&&r.personaIds.length===1&&r.personaIds[0]==='ohr-hachaim'));assert.equal(new Set(t.sources.map(r=>r.id)).size,t.sources.length)};
function pageCheck(t){
 caps(t);
 for(const p of t.pages||[]){const rows=t.sources.filter(r=>r.ref===p.ref);assert.deepEqual(parts({sources:rows}),p.offeredParts);assert.equal(p.totalParts,groups.get(p.ref).length);assert.equal(p.complete,rows.length===p.totalParts);assert.equal(p.nextPart,rows.at(-1).excerptPart<p.totalParts?rows.at(-1).excerptPart+1:null);assert.equal(p.previousPart,rows[0].excerptPart>1?rows[0].excerptPart-1:null)}
}
test('Ohr HaChaim Or HaChaim whole archived default Chumash nodes: 5864 unique locators / 5868 exact display parts, edition and rights, no other role',()=>{
 assert.equal(WORKS.length,6);assert.deepEqual(LOGICAL_BOOKS,['Genesis','Exodus','Leviticus','Numbers','Deuteronomy']);assert.deepEqual(WORKS.map(w=>w.parts),[654,910,1409,939,1054,902]);assert.deepEqual(WORKS.map(w=>w.refs),[652,909,1409,938,1054,902]);assert.deepEqual(WORKS.map(w=>w.excludedNamedNodes),[[],[],[],[],[],[]]);assert.deepEqual(WORKS.map(w=>w.chapterRange),[[1,25],[26,50],[1,40],[1,27],[1,36],[1,34]]);assert.equal(WORKS[0].exportSha256,WORKS[1].exportSha256);assert(WORKS.every(w=>w.bytes<=2000000));assert.equal(WORKS[2].bytes,1998647);
 assert.equal(all.length,5868);assert.equal(new Set(all.map(s=>s.id)).size,5868);assert.equal(groups.size,5864);assert(Object.isFrozen(all)&&all.every(Object.isFrozen));assert.equal([...groups.values()].filter(r=>r.length>1).length,4);assert.equal([...groups.values()].filter(r=>sum(r)>6500).length,0);
 const index=new Map(all.map(r=>[r.id,r]));
 for(const [i,w] of WORKS.entries()){
  assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.equal(raws[i].length,w.bytes);
  let original=JSON.parse(raws[i]);assert.equal(original.metadata.license,'CC0');assert.equal(original.metadata.version,'Sefaria Vocalized Edition');assert.equal(original.metadata.versionSource,'https://www.sefaria.org/');assert.equal(original.metadata.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert.equal(original.metadata.exportSha256,w.exportSha256);
  for(const r of original.segments){const row=index.get('ohr-hachaim-'+r.id);assert.equal(row.hebrew,r.hebrew);assert.equal(row.ref,r.ref);assert.equal(row.url,r.url);assert.equal(row.excerptPart,r.part);assert.equal(row.excerptParts,r.parts);assert.equal(row.parshaIds[0],r.parshaId);assert.equal(row.version,'Sefaria Vocalized Edition');assert.equal(row.versionSource,'https://www.sefaria.org/');assert.equal(row.license,'CC0');assert.equal(row.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert.equal(row.evidenceRole,'authored-commentary');assert(row.hebrew.length<=3600);}
 }
 assert(isOhrHaChaimOrdinary('mefaresh',ohrHaChaim));assert(!isOhrHaChaimOrdinary('character',ohrHaChaim));assert(!isOhrHaChaimOrdinary('mefaresh',{...ohrHaChaim,name:'Sforno'}));for(const role of catalog.mefarshim.filter(r=>r.id!=='ohr-hachaim'))assert(!isOhrHaChaimOrdinary('mefaresh',role));for(const role of catalog.characters)assert(!isOhrHaChaimOrdinary('character',role));
 assert.equal(expandOhrHaChaimShelf([],all),all);assert.equal(expandOhrHaChaimShelf([],Object.freeze([...all])).length,0);
 const one=all[0],fakeOld={...one,id:'ohr-hachaim-legacy-exact',ohrHaChaimCorpus:false};const expanded=expandOhrHaChaimShelf([fakeOld,{...one,id:'foreign-voice',personaIds:['sforno'],author:'Sforno'}],all);assert.equal(expanded.length,5869);assert(expanded.some(r=>r.id===one.id)&&expanded.some(r=>r.id===fakeOld.id));assert(!expanded.some(r=>r.author==='Sforno'));
});
test('45 independently source-checked EN/ES/HE broad questions match the actual relevant part, not only canonical locator; ordinary clarification keeps offered parts',()=>{
 for(const [name,ref,expected,questions] of topicCases)for(const q of questions){const t=selectOhrHaChaimTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.some(r=>r.ref===ref&&expected.includes(r.excerptPart)),name+': '+q);assert.equal(t.scope.mode,'broad')}
 for(const [q,follow,ref,expected]of [['How does Shabbat make a person a partner in creation?','What do you mean?','Or HaChaim on Genesis 2:3:6',1],['How does Shabbat make a person a partner in creation?','Can you expand on that?','Or HaChaim on Genesis 2:3:6',1],['¿Cómo hace el Shabat que la persona sea socia en la creación?','¿Qué significa eso?','Or HaChaim on Genesis 2:3:6',1],['¿Cómo hace el Shabat que la persona sea socia en la creación?','¿Puedes explicarlo mejor?','Or HaChaim on Genesis 2:3:6',1],['איך שמירת השבת עושה את האדם שותף במעשה בראשית?','מה הכוונה?','Or HaChaim on Genesis 2:3:6',1],['איך שמירת השבת עושה את האדם שותף במעשה בראשית?','אפשר להרחיב על זה?','Or HaChaim on Genesis 2:3:6',1]]){const a=selectOhrHaChaimTurn(all,q,null,ctx),b=selectOhrHaChaimTurn(all,follow,a.scope,ctx);assert(a.sources.some(r=>r.ref===ref&&r.excerptPart===expected));assert.deepEqual(b.sources.map(r=>r.id),a.sources.map(r=>r.id))}
 const no=selectOhrHaChaimTurn(all,'How do I repair a spaceship fuel pump?',null,ctx);assert(!no.available);assert.deepEqual(no.sources,[]);
});
test('24 arbitrary natural explicit refs across all five books, 3 explicit comparisons, and Hebrew typographic shorthand',()=>{
 for(const [ref,questions] of exactCases)for(const q of questions){const t=selectOhrHaChaimTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.every(r=>r.ref==='Or HaChaim on '+ref),q);assert.equal(t.scope.mode,'pinned')}
 for(const [lang,q] of compares){const t=selectOhrHaChaimTurn(all,q,null,ctx);pageCheck(t);assert.equal(t.scope.targets.length,2);const want=new Set(t.scope.targets.map(x=>'Or HaChaim on '+x.book+' '+x.chapter+':'+x.verse+':'+x.segment));assert.deepEqual(new Set(t.sources.map(r=>r.ref)),want,lang);assert.deepEqual(t.omittedTargets,[])}
 for(const q of ['מה פירש אור החיים על בראשית מז׳ פסוק כח׳ פירוש 4?','בראשית מ״ז:כ״ח:4','בספר בראשית פרק מ״ז פסוק כ״ח קטע 4','ספר בראשית פרק מז׳ פסוק כח׳ קטע 4']){const t=selectOhrHaChaimTurn(all,q,null,ctx);pageCheck(t);assert(t.sources.every(r=>r.ref==='Or HaChaim on Genesis 47:28:4'));assert.deepEqual(parts(t),[1,2],q)}
 const over=selectOhrHaChaimTurn(all,'Compare Genesis 47:28:4 and Genesis 2:18:3 and Genesis 2:1:1',null,ctx);pageCheck(over);assert.deepEqual(over.sources.map(r=>r.ref),['Or HaChaim on Genesis 47:28:4','Or HaChaim on Genesis 2:18:3']);assert.deepEqual(over.omittedTargets,[{book:'Genesis',chapter:2,verse:1,segment:1}]);const clarify=selectOhrHaChaimTurn(all,'Could you elaborate?',over.scope,ctx);assert.deepEqual(clarify.sources.map(r=>r.id),over.sources.map(r=>r.id));assert.deepEqual(clarify.omittedTargets,over.omittedTargets);const ambiguous=selectOhrHaChaimTurn(all,'next excerpts',over.scope,ctx);assert(!ambiguous.available);assert.deepEqual(ambiguous.sources,[]);
 const natural=selectOhrHaChaimTurn(all,'למה להתחבר בלב שלם ולחדד ולהסביר פנים זה לזה היה חלק מן ההכנה לקבלת התורה?',null,ctx);assert.equal(natural.scope.mode,'broad');assert(natural.sources.some(r=>r.ref==='Or HaChaim on Exodus 19:2:6'));

});
test('36 multilingual source focus/followup/switch/invalid/reset and exclusions of non-default works',()=>{
 for(const [lang,steps] of Object.entries(scopes)){let prior=null;for(const [want,q] of steps){const t=selectOhrHaChaimTurn(all,q,prior,ctx);caps(t);prior=t.scope;if(['INVALID','UNSUPPORTED'].includes(want)){assert(!t.available,lang+': '+q);assert.deepEqual(t.sources,[])}else if(want==='BROAD'){assert.equal(t.scope.mode,'broad');assert(t.available)}else{assert(t.available&&t.sources.every(r=>r.ref.startsWith('Or HaChaim on '+want)),lang+': '+q)}}}
 for(const q of ['Genesis 0:1','Genesis 51:1','Exodus 7:3:99','Exodus 7:999','Exodus 19:2:99','Introduction to Genesis','Preface to Exodus','Chefetz Hashem','Chafetz Hashem','Pri Toar','Rishon LeTzion','פרי תואר','חפץ ה׳','Explain chapter 1 of Derekh Hashem']){const t=selectOhrHaChaimTurn(all,q,null,ctx);assert(!t.available,q);assert.deepEqual(t.sources,[])}
 const first=selectOhrHaChaimTurn(all,'Or HaChaim on Genesis 1:1:7',null,ctx);
 const ordinary=selectOhrHaChaimTurn(all,'תסביר לי דברים נוספים בבקשה',first.scope,ctx);assert.deepEqual(ordinary.sources.map(r=>r.id),first.sources.map(r=>r.id));
 const next=selectOhrHaChaimTurn(all,'עכשיו פרק מז׳ פסוק כח׳ פירוש 4',first.scope,ctx);assert(next.sources.every(r=>r.ref==='Or HaChaim on Genesis 47:28:4'));assert.deepEqual(parts(next),[1,2]);
 const later=selectOhrHaChaimTurn(all,'עכשיו פסוק כח׳ קטע 99',next.scope,ctx);assert(!later.available);assert.deepEqual(later.sources,[]);

});
test('All 5864 canonical locators retrieve every verified exact part without truncation; all 4 multipart advance/return/bounds and no oversized group',()=>{
 let multi=0;
 for(const [ref,rows] of groups){const t=selectOhrHaChaimTurn(all,ref,null,ctx);pageCheck(t);assert(t.available&&t.pages.length===1&&t.pages[0].complete,ref);assert.deepEqual(t.sources.map(r=>[r.id,r.hebrew]),rows.map(r=>[r.id,r.hebrew]),ref);
  if(rows.length===2){multi++;const f=selectOhrHaChaimTurn(all,'Can you explain that more?',t.scope,ctx);assert.deepEqual(f.sources.map(r=>r.id),t.sources.map(r=>r.id));const end=selectOhrHaChaimTurn(all,'next excerpts',t.scope,ctx);assert(!end.available&&/final archived excerpt/.test(end.reason));const p=selectOhrHaChaimTurn(all,'part 1',t.scope,ctx);assert.deepEqual(parts(p),[1]);const n=selectOhrHaChaimTurn(all,'next excerpt',p.scope,ctx);assert.deepEqual(parts(n),[2]);const back=selectOhrHaChaimTurn(all,'previous excerpt',n.scope,ctx);assert.deepEqual(parts(back),[1]);assert.deepEqual([...p.sources,...n.sources].map(r=>r.id),rows.map(r=>r.id))}
 }
 assert.equal(multi,4);
 for(const [ref,n,[chars]] of pagination){const rr=groups.get('Or HaChaim on '+ref);assert.equal(rr.length,n);assert.equal(sum(rr),chars)}
});
test('Explicit part, next/previous and invalid no-source in three languages; exact full two-part commentary normally fits',()=>{
 for(const [start,next,previous,p1,p2,bad,rest] of [
  ['Genesis 47:28:4','next excerpts','previous excerpts','excerpt 1','excerpt 2','excerpt 99','Could you elaborate?'],
  ['Génesis 47:28:4','fragmentos siguientes','fragmentos anteriores','fragmento 1','fragmento 2','fragmento 99','¿Puedes ampliarlo?'],
  ['בראשית 47:28:4','הקטעים הבאים','הקטעים הקודמים','חלק א׳','חלק ב׳','חלק 99','מה הכוונה?']]){
  let a=selectOhrHaChaimTurn(all,start,null,ctx);pageCheck(a);assert.deepEqual(parts(a),[1,2]);assert(a.pages[0].complete);assert(!selectOhrHaChaimTurn(all,next,a.scope,ctx).available);
  const b=selectOhrHaChaimTurn(all,p1,a.scope,ctx),c=selectOhrHaChaimTurn(all,next,b.scope,ctx),d=selectOhrHaChaimTurn(all,previous,c.scope,ctx);for(const t of [b,c,d])pageCheck(t);
  assert.deepEqual(parts(b),[1]);assert.deepEqual(parts(c),[2]);assert.deepEqual(parts(d),[1]);const n=selectOhrHaChaimTurn(all,next,c.scope,ctx);assert(!n.available);assert(/final/.test(n.reason));
  const chosen=selectOhrHaChaimTurn(all,p2,d.scope,ctx);assert.deepEqual(parts(chosen),[2]);const invalid=selectOhrHaChaimTurn(all,bad,chosen.scope,ctx);assert(!invalid.available);assert(/does not exist/.test(invalid.reason));assert(!selectOhrHaChaimTurn(all,rest,invalid.scope,ctx).available);assert.deepEqual(parts(selectOhrHaChaimTurn(all,p2,invalid.scope,ctx)),[2]);
 }
 const largest=selectOhrHaChaimTurn(all,'Genesis 47:28:4',null,ctx);assert.deepEqual(parts(largest),[1,2]);assert(largest.pages[0].complete);assert.equal(sum(largest.sources),4174);
 for(const q of ['Excerpt 4','fragmentos siguientes','הקטעים הבאים']){const t=selectOhrHaChaimTurn(all,q,null,ctx);assert(!t.available);assert.deepEqual(t.sources,[])}
});
test('Warm hidden ordinary source envelope and actual citations bound only to offered exact Ohr HaChaim part; later valid but unoffered parts not rendered',()=>{
 for(const lang of ['en','es','he']){const q='Or HaChaim on Genesis 47:28:4 part 2',turn=selectOhrHaChaimTurn(all,q,null,ctx),grounding=buildGroundingPayload({mode:'mefaresh',figure:ohrHaChaim,parsha:ctx,lang}),payload=wrapOhrHaChaimTurn({grounding,message:q,turn});
  assert.equal(extractDisplayMessage(payload),q);assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('no invented citations or blanket refusal'));assert.deepEqual(offeredLedgerIds(payload),turn.sources.map(r=>r.id));assert.deepEqual(parts(turn),[2]);
  const data=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(data.mefaresh.name,'Ohr HaChaim');assert.equal(data.authored_source_scope.author,'Ohr HaChaim');assert.match(data.authored_source_scope.corpus,/Or HaChaim/);assert.deepEqual(data.authored_source_scope.pages[0].offeredParts,[2]);assert.equal(data.authored_source_scope.pages[0].totalParts,2);assert(!data.authored_source_scope.pages[0].complete);assert.match(data.approved_source_shelf[0].sourceSpeaker,/Excerpt 2 of 2/);
  const row=turn.sources[0],wrong=all.find(r=>r.ref===row.ref&&r.excerptPart===1),msgs=[{role:'user',content:payload},{role:'assistant',content:'A warm reply. [[OK_SRC:'+row.id+']] [[OK_SRC:'+wrong.id+']] [[OK_SRC:sforno-work-00000000000000000000]]'}];const reply=annotateLedgerMessages(msgs,all)[1];assert.equal(reply.content,'A warm reply.');assert.deepEqual(reply.ledgerSources.map(x=>x.id),[row.id]);
  const missing=selectOhrHaChaimTurn(all,'Chefetz Hashem',null,ctx),empty=wrapOhrHaChaimTurn({grounding,message:'Chefetz Hashem',turn:missing});assert.equal(extractDisplayMessage(empty),'Chefetz Hashem');assert.deepEqual(offeredLedgerIds(empty),[]);assert(empty.includes('avoid shifting to another book or chapter'));assert(empty.includes('no invented citations or blanket refusal'));
 }
});
test('Exactly two literal editorial Hebrew bracket readings: exact ID/ref/part/token/full-text SHA allowlist and escaped hidden JSON, old shared markup guard unchanged',async()=>{
 const book=JSON.parse(raws.at(-1));
 const expected=[['work-19c3c7b962f6dbda3fe5','Or HaChaim on Deuteronomy 20:1:1','<חֹבֶקֶת>','acc542e3a054e717f5548b7ee4fe4ff437b51786a4366ba30e85befd44191e1f'],['work-4aad579fe07c6a9d3ea0','Or HaChaim on Deuteronomy 20:10:9','<לֶעָרִים>','1937ca1d72ea14892b46f769411fae54c15fdcf644492b7db381f879e4bb5a24']];
 assert.equal(all.filter(r=>/[<>]/u.test(r.hebrew)).length,2);
 for(const [id,ref,token,sha] of expected){
  const raw=book.segments.find(r=>r.id===id);assert(raw);assert.equal(raw.ref,ref);assert.equal(createHash('sha256').update(raw.hebrew).digest('hex'),sha);assert(raw.hebrew.includes(token));assert(await validateOhrLiteralBrackets(raw));
  for(const altered of [
   {...raw,id:'work-00000000000000000000'}, {...raw,ref:'Or HaChaim on Genesis 1:1:1'}, {...raw,part:2},
   {...raw,hebrew:raw.hebrew.replace(token,token.slice(1,-1))},
   {...raw,hebrew:raw.hebrew+token}, {...raw,hebrew:raw.hebrew+'<script>alert(1)</script>'},
   {...raw,hebrew:raw.hebrew.replace(token,'<img src=x onerror=alert(1)>')},
   {...raw,hebrew:raw.hebrew.replace(token,'<טקסט>')}, {...raw,hebrew:raw.hebrew.replace(token,'<' +token.slice(1,-1))},
   {...raw,hebrew:raw.hebrew+' א'}, {...raw,hebrew:raw.hebrew.replace('<','&lt;')}
  ])assert.equal(await validateOhrLiteralBrackets(altered),false);
  const q=ref+' — source spelling '+token,t=selectOhrHaChaimTurn(all,q,null,ctx);assert(t.available);assert.equal(t.sources[0].hebrew,raw.hebrew);
  assert.deepEqual(parseLedgerSources({version:1,entries:t.sources}),[],'old shared parser remains HTML rejection');
  const ground=buildGroundingPayload({mode:'mefaresh',figure:ohrHaChaim,parsha:ctx,lang:'he'}),payload=wrapOhrHaChaimTurn({grounding:ground,message:q,turn:t});
  assert.equal(extractDisplayMessage(payload),q);const hidden=payload.split('<user_message>')[0],literal='\\u003c'+token.slice(1,-1)+'\\u003e';assert(!hidden.includes(token));assert(hidden.includes(literal));
  const parsed=JSON.parse(hidden.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(parsed.approved_source_shelf[0].hebrew,raw.hebrew);assert.deepEqual(offeredLedgerIds(payload),['ohr-hachaim-'+id]);
 }
 // Every other original row has no angle brackets; any added brackets or
 // HTML-like token fail the role-specific narrow check, even for Hebrew text.
 assert(await validateOhrLiteralBrackets({id:'work-00000000000000000000',ref:'Or HaChaim on Genesis 1:1:1',part:1,hebrew:'מילים'}));
 for(const wheat of ['<מילים>','<>','<x>','<img src=x onerror=alert(1)>','<','>'])assert.equal(await validateOhrLiteralBrackets({id:'work-00000000000000000000',ref:'Or HaChaim on Genesis 1:1:1',part:1,hebrew:wheat}),false);
});
test('Only explicit Ohr HaChaim local six digest-pinned work fetches, concurrent cache, tamper and unavailable asset fallback, old native five startup paths unchanged',async()=>{
 const malformed=raws.map(x=>new Uint8Array(x));malformed[0][20]^=1;await assert.rejects(readOhrHaChaimCorpus(malformed),/Wrong Ohr HaChaim book bytes/);await assert.rejects(readOhrHaChaimCorpus(raws.slice(0,5)),/Incomplete authored corpus/);
 const calls=[];globalThis.fetch=async(u,args)=>{calls.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raws[WORKS.findIndex(w=>w.path===u)])};const [a,b]=await Promise.all([loadOhrHaChaimCorpus(),loadOhrHaChaimCorpus()]);assert.equal(a,b);assert.equal(a.length,5868);assert.equal(await loadOhrHaChaimCorpus(),a);assert.deepEqual(calls.sort(),WORKS.map(w=>w.path).sort());
 globalThis.fetch=async(u)=>new Response(u===WORKS[0].path?'missing':raws[WORKS.findIndex(w=>w.path===u)],{status:u===WORKS[0].path?404:200});assert.deepEqual(await fetchOhrHaChaimCorpus(),[]);
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
