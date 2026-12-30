import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,isKliYakarOrdinary,readKliYakarCorpus,fetchKliYakarCorpus,loadKliYakarCorpus,expandKliYakarShelf,selectKliYakarTurn,wrapKliYakarTurn} from '../src/lib/olam-reviewed-study/kli-yakar-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,loadDialogueCatalog,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const kliYakar=resolveMefaresh(catalog,'kli-yakar'),ctx={id:14,name:'Vaera'},all=await readKliYakarCorpus(raws);
const groups=new Map();for(const r of all){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}
const topicCases=[
  [
    "Creation foundation for choice",
    "Kli Yakar on Genesis 1:1:8",
    [
      1
    ],
    [
      "Why must the Torah start with creation rather than an eternal world in order to ground free choice?",
      "¿Por qué debe empezar la Torá con la creación y no con un mundo eterno para fundamentar el libre albedrío?",
      "למה התורה מתחילה באמונת חידוש העולם כיסוד הבחירה ולא בעולם קדמון?"
    ]
  ],
  [
    "Divine image noncorporeal",
    "Kli Yakar on Genesis 1:26:2",
    [
      1
    ],
    [
      "How do you understand the Divine image and prophetic human appearances if Hashem has no bodily form?",
      "¿Cómo entiendes la imagen divina y las apariciones humanas proféticas si Hashem no tiene forma corporal?",
      "איך אתה מבין צלם ודמות והתגלות בדמות אדם לנביאים כשאין לה׳ דמות ממש?"
    ]
  ],
  [
    "Delayed generosity",
    "Kli Yakar on Genesis 4:3:2",
    [
      1
    ],
    [
      "What does Cain teach about attachment to money and postponing tzedakah until the end of life?",
      "¿Qué enseña Caín sobre apegarse al dinero y posponer la tzedaká hasta el final de la vida?",
      "מה קין מלמד על אהבת ממון ודחיית הצדקה עד קץ ימי חלדו?"
    ]
  ],
  [
    "Go to yourself",
    "Kli Yakar on Genesis 12:1:2",
    [
      1
    ],
    [
      "What do you mean by Lech Lecha as going toward one’s own essence and spiritual origin?",
      "¿Qué quieres decir con Lej Lejá como ir hacia la propia esencia y el origen espiritual?",
      "מה הכוונה לך לך לעצמותך ולמקור הגוף והנשמה?"
    ]
  ],
  [
    "Desert preparation",
    "Kli Yakar on Exodus 13:17:4",
    [
      1
    ],
    [
      "Why did the sea bring emunah and the desert manna teach sufficiency in preparation for receiving Torah?",
      "¿Por qué el mar trajo emuná y el maná del desierto enseñó conformidad con lo suficiente como preparación para recibir Torá?",
      "למה ים סוף הביא אמונה והמן במדבר לימד מידת ההסתפקות כהכנה לקבלת התורה?"
    ]
  ],
  [
    "From division to humble unity",
    "Kli Yakar on Exodus 19:2:2",
    [
      1
    ],
    [
      "How does leaving Refidim and seeing humble Mount Sinai turn separation and pride into unity?",
      "¿Cómo transforma salir de Refidim y ver el humilde monte Sinaí la separación y el orgullo en unidad?",
      "איך היציאה מרפידים וראיית הר סיני הנמוך הפכו פירוד ורדיפת כבוד לאחדות?"
    ]
  ],
  [
    "Intrinsic deed not imitation",
    "Kli Yakar on Leviticus 1:2:2",
    [
      1
    ],
    [
      "Why does the offering need to awaken within me rather than imitate my neighbor out of jealousy?",
      "¿Por qué la ofrenda debe surgir de mí y no de imitar al vecino por envidia?",
      "למה הקרבה מכם צריכה להתעורר מתוך האדם ולא מתוך חיקוי וקנאת איש מרעהו?"
    ]
  ],
  [
    "Love and faith foundations",
    "Kli Yakar on Leviticus 19:18:5",
    [
      1
    ],
    [
      "How do Hillel’s love of one’s neighbor and Habakkuk’s emunah address two different groups of mitzvot?",
      "¿Cómo se relacionan el amor al prójimo de Hilel y la emuná de Habacuc con dos grupos distintos de mitzvot?",
      "איך ואהבת לרעך של הלל וצדיק באמונתו יחיה של חבקוק משלימים בין אדם לחברו ובין אדם למקום?"
    ]
  ],
  [
    "Threefold mitzvah",
    "Kli Yakar on Leviticus 26:3:1",
    [
      1
    ],
    [
      "How do you divide the verse into Torah study, guarding negative commandments and performing positive commandments?",
      "¿Cómo divides el versículo en estudio de Torá, guardar los mandamientos negativos y realizar los positivos?",
      "איך אתה מחלק את הפסוק לתלמוד תורה, שמירת מצוות לא תעשה ועשיית מצוות עשה?"
    ]
  ],
  [
    "Menorah centered source",
    "Kli Yakar on Numbers 8:2:6",
    [
      1
    ],
    [
      "How do the seven lamps facing the center symbolize Hashem as the source of light and the soul rising on its own?",
      "¿Cómo simbolizan las siete lámparas frente al centro a Hashem como fuente de luz y el alma que asciende por sí misma?",
      "איך שבעת הנרות מול פני המנורה מסמלים את האור מאת ה׳ ונשמת אדם העולה מאליה?"
    ]
  ],
  [
    "Spies three words",
    "Kli Yakar on Numbers 13:2:5",
    [
      1
    ],
    [
      "What difference do you see between veyaturu, veyachperu and veyeraglu, the three words about the spies?",
      "¿Qué diferencia ves entre veyaturu, veyajperu y veyeraglu, los tres verbos sobre los espías?",
      "מה ההבדל בין ויתרו ויחפרו וירגלו, שלושת הביטויים על המרגלים?"
    ]
  ],
  [
    "Staff as mistaken causal power",
    "Kli Yakar on Numbers 20:8:4",
    [
      1
    ],
    [
      "How did the staff at Mei Merivah lead people to mistakenly attribute the miracle to the staff instead of Hashem?",
      "¿Cómo llevó el bastón en Mei Merivá a atribuir equivocadamente el milagro al bastón en vez de a Hashem?",
      "איך המטה במי מריבה גרם לטעות שהנס בכוח המטה ולא מאת ה׳?"
    ]
  ],
  [
    "Shema large letters and witness",
    "Kli Yakar on Deuteronomy 6:4:2",
    [
      1
    ],
    [
      "How do the enlarged ayin and dalet of the Shema express mutual witness and unity between Hashem and Israel?",
      "¿Cómo expresan la ayin y la dalet grandes del Shemá el testimonio mutuo y la unidad entre Hashem e Israel?",
      "איך עין ודלת גדולות בשמע ואחד מבטאות שה׳ וישראל מעידים זה על זה בענין האחדות?"
    ]
  ],
  [
    "Action and intention",
    "Kli Yakar on Deuteronomy 30:11:2",
    [
      1
    ],
    [
      "Why does each mitzvah have two aspects, actual performance and understanding its intention?",
      "¿Por qué cada mitzvá tiene dos aspectos, realizarla y comprender su intención?",
      "למה בכל מצווה שני בחינות, העשייה בפועל וכוונת המצווה?"
    ]
  ],
  [
    "Near teshuvah and Shechinah",
    "Kli Yakar on Deuteronomy 30:11:4",
    [
      1
    ],
    [
      "Why is teshuvah not distant, and how does preparing our heart to return relate to Hashem returning His presence?",
      "¿Por qué la teshuvá no está lejos, y cómo se relaciona preparar nuestro corazón para retornar con el retorno de la presencia de Hashem?",
      "למה מצוות התשובה לא נפלאת ולא רחוקה, ואיך הכנת הלב לשוב לה׳ מחזירה את השכינה?"
    ]
  ]
],exactCases=[
  [
    "Genesis 1:1:8",
    [
      "Read Genesis 1:1:8.",
      "Lee Génesis 1:1:8.",
      "קרא בבראשית 1:1:8."
    ]
  ],
  [
    "Exodus 19:2:2",
    [
      "Please explain Exodus chapter 19 verse 2 comment 2.",
      "Explica Éxodo capítulo 19 versículo 2 comentario 2.",
      "הסבר בשמות פרק יט׳ פסוק ב׳ פירוש 2."
    ]
  ],
  [
    "Leviticus 1:2:2",
    [
      "What do you teach in Leviticus 1:2:2?",
      "¿Qué enseñas en Levítico 1:2:2?",
      "מה פירשת בויקרא 1:2:2?"
    ]
  ],
  [
    "Numbers 8:2:6",
    [
      "Explain Numbers 8:2:6.",
      "Explica Números 8:2:6.",
      "הסבר בבמדבר 8:2:6."
    ]
  ],
  [
    "Deuteronomy 30:11:4",
    [
      "What did you teach in Deuteronomy 30:11:4?",
      "¿Qué enseñaste en Deuteronomio 30:11:4?",
      "מה פירשת בדברים 30:11:4?"
    ]
  ],
  [
    "Genesis 22:13:2",
    [
      "Explain Genesis 22:13:2.",
      "Explica Génesis 22:13:2.",
      "הסבר בבראשית 22:13:2."
    ]
  ],
  [
    "Exodus 38:21:5",
    [
      "Please focus on Exodus 38:21:5.",
      "Enfócate en Éxodo 38:21:5.",
      "התמקד בשמות 38:21:5."
    ]
  ],
  [
    "Deuteronomy 5:24:1",
    [
      "What is your commentary in Deuteronomy 5:24:1?",
      "¿Qué comentas en Deuteronomio 5:24:1?",
      "מה פירשת בדברים 5:24:1?"
    ]
  ]
],scopes={
  "en": [
    [
      "Genesis 1:1:8",
      "Please cite Genesis 1:1:8."
    ],
    [
      "Genesis 1:1:8",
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
      "Across your whole Torah commentary, how does belief in creation ground free choice?"
    ],
    [
      "UNSUPPORTED",
      "Explain chapter 1 of Derekh Hashem."
    ]
  ],
  "es": [
    [
      "Genesis 1:1:8",
      "Cita Génesis 1:1:8."
    ],
    [
      "Genesis 1:1:8",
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
      "En toda tu obra de comentarios a la Torá, ¿cómo fundamenta la creencia en la creación el libre albedrío?"
    ],
    [
      "UNSUPPORTED",
      "Explica el capítulo 1 de Derekh Hashem."
    ]
  ],
  "he": [
    [
      "Genesis 1:1:8",
      "תביא את פירושך לבראשית 1:1:8."
    ],
    [
      "Genesis 1:1:8",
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
      "בכל פירושך לתורה, איך אמונת חידוש העולם היא יסוד הבחירה?"
    ],
    [
      "UNSUPPORTED",
      "תסביר את פרק א׳ בספר דרך ה׳."
    ]
  ]
},compares=[
  [
    "en",
    "Compare Genesis 1:1:8 and Exodus 19:2:2."
  ],
  [
    "es",
    "Compara Génesis 1:1:8 y Éxodo 19:2:2."
  ],
  [
    "he",
    "השווה בראשית 1:1:8 ושמות 19:2:2."
  ]
],pagination=[
  [
    "Genesis 4:3:2",
    2,
    [
      3196
    ]
  ],
  [
    "Genesis 22:13:2",
    2,
    [
      3126
    ]
  ],
  [
    "Exodus 19:9:2",
    2,
    [
      3200
    ]
  ],
  [
    "Deuteronomy 5:24:1",
    2,
    [
      3275
    ]
  ]
];
const sum=rows=>rows.reduce((n,x)=>n+x.hebrew.length,0),parts=t=>t.sources.map(r=>r.excerptPart);
const caps=t=>{assert(t.sources.length<=6);assert(sum(t.sources)<=6500);assert(t.sources.every(r=>r.author==='Kli Yakar'&&r.personaIds.length===1&&r.personaIds[0]==='kli-yakar'));assert.equal(new Set(t.sources.map(r=>r.id)).size,t.sources.length)};
function pageCheck(t){
 caps(t);
 for(const p of t.pages||[]){const rows=t.sources.filter(r=>r.ref===p.ref);assert.deepEqual(parts({sources:rows}),p.offeredParts);assert.equal(p.totalParts,groups.get(p.ref).length);assert.equal(p.complete,rows.length===p.totalParts);assert.equal(p.nextPart,rows.at(-1).excerptPart<p.totalParts?rows.at(-1).excerptPart+1:null);assert.equal(p.previousPart,rows[0].excerptPart>1?rows[0].excerptPart-1:null)}
}
test('Kli Yakar whole archived default Chumash nodes: 2148 unique locators / 2162 exact display parts, edition and rights, no other role',()=>{
 assert.equal(WORKS.length,5);assert.deepEqual(WORKS.map(w=>w.parts),[574,580,292,322,394]);assert.deepEqual(WORKS.map(w=>w.refs),[567,574,292,322,393]);assert.deepEqual(WORKS.map(w=>w.excludedNamedNodes),[['Introduction'],[],[],[],[]]);
 assert.equal(all.length,2162);assert.equal(new Set(all.map(s=>s.id)).size,2162);assert.equal(groups.size,2148);assert(Object.isFrozen(all)&&all.every(Object.isFrozen));assert.equal([...groups.values()].filter(r=>r.length>1).length,14);assert.equal([...groups.values()].filter(r=>sum(r)>6500).length,0);
 const index=new Map(all.map(r=>[r.id,r]));
 for(const [i,w] of WORKS.entries()){
  assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.equal(raws[i].length,w.bytes);
  let original=JSON.parse(raws[i]);assert.equal(original.metadata.license,'CC0');assert.equal(original.metadata.version,'Sefaria Vocalized Edition');assert.equal(original.metadata.exportSha256,w.exportSha256);
  for(const r of original.segments){const row=index.get('kli-yakar-'+r.id);assert.equal(row.hebrew,r.hebrew);assert.equal(row.ref,r.ref);assert.equal(row.url,r.url);assert.equal(row.excerptPart,r.part);assert.equal(row.excerptParts,r.parts);assert.equal(row.parshaIds[0],r.parshaId);assert.equal(row.version,'Sefaria Vocalized Edition');assert.equal(row.license,'CC0');assert.equal(row.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');assert.equal(row.evidenceRole,'authored-commentary');assert(row.hebrew.length<=3600);}
 }
 assert(isKliYakarOrdinary('mefaresh',kliYakar));assert(!isKliYakarOrdinary('character',kliYakar));assert(!isKliYakarOrdinary('mefaresh',{...kliYakar,name:'Sforno'}));for(const role of catalog.mefarshim.filter(r=>r.id!=='kli-yakar'))assert(!isKliYakarOrdinary('mefaresh',role));for(const role of catalog.characters)assert(!isKliYakarOrdinary('character',role));
 assert.equal(expandKliYakarShelf([],all),all);assert.equal(expandKliYakarShelf([],Object.freeze([...all])).length,0);
 const one=all[0],fakeOld={...one,id:'kli-yakar-legacy-exact',kliYakarCorpus:false};const expanded=expandKliYakarShelf([fakeOld,{...one,id:'foreign-voice',personaIds:['sforno'],author:'Sforno'}],all);assert.equal(expanded.length,2163);assert(expanded.some(r=>r.id===one.id)&&expanded.some(r=>r.id===fakeOld.id));assert(!expanded.some(r=>r.author==='Sforno'));
});
test('45 independently source-checked EN/ES/HE broad questions match the actual relevant part, not only canonical locator; ordinary clarification keeps offered parts',()=>{
 for(const [name,ref,expected,questions] of topicCases)for(const q of questions){const t=selectKliYakarTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.some(r=>r.ref===ref&&expected.includes(r.excerptPart)),name+': '+q);assert.equal(t.scope.mode,'broad')}
 for(const [q,follow,ref,expected]of [['How does the central light of the menorah symbolize the soul?','What do you mean?','Kli Yakar on Numbers 8:2:6',1],['How does the central light of the menorah symbolize the soul?','Can you expand on that?','Kli Yakar on Numbers 8:2:6',1],['¿Qué significa la luz de la menorá y el alma?','¿Qué significa eso?','Kli Yakar on Numbers 8:2:6',1],['¿Qué significa la luz de la menorá y el alma?','¿Puedes explicarlo mejor?','Kli Yakar on Numbers 8:2:6',1],['מה מלמד הקנה האמצעי במנורה על הנשמה?','מה הכוונה?','Kli Yakar on Numbers 8:2:6',1],['מה מלמד הקנה האמצעי במנורה על הנשמה?','אפשר להרחיב על זה?','Kli Yakar on Numbers 8:2:6',1]]){const a=selectKliYakarTurn(all,q,null,ctx),b=selectKliYakarTurn(all,follow,a.scope,ctx);assert(a.sources.some(r=>r.ref===ref&&r.excerptPart===expected));assert.deepEqual(b.sources.map(r=>r.id),a.sources.map(r=>r.id))}
 const no=selectKliYakarTurn(all,'How do I repair a spaceship fuel pump?',null,ctx);assert(!no.available);assert.deepEqual(no.sources,[]);
});
test('24 arbitrary natural explicit refs across all five books, 3 explicit comparisons, and Hebrew typographic shorthand',()=>{
 for(const [ref,questions] of exactCases)for(const q of questions){const t=selectKliYakarTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.every(r=>r.ref==='Kli Yakar on '+ref),q);assert.equal(t.scope.mode,'pinned')}
 for(const [lang,q] of compares){const t=selectKliYakarTurn(all,q,null,ctx);pageCheck(t);assert.equal(t.scope.targets.length,2);const want=new Set(t.scope.targets.map(x=>'Kli Yakar on '+x.book+' '+x.chapter+':'+x.verse+':'+x.segment));assert.deepEqual(new Set(t.sources.map(r=>r.ref)),want,lang);assert.deepEqual(t.omittedTargets,[])}
 for(const q of ['מה פירש כלי יקר על שמות יט׳ פסוק ט׳ פירוש 2?','שמות י״ט:ט׳:2','בספר שמות פרק י״ט פסוק ט׳ קטע 2','ספר שמות פרק יט׳ פסוק ט׳ קטע 2']){const t=selectKliYakarTurn(all,q,null,ctx);pageCheck(t);assert(t.sources.every(r=>r.ref==='Kli Yakar on Exodus 19:9:2'));assert.deepEqual(parts(t),[1,2],q)}
 const over=selectKliYakarTurn(all,'Compare Deuteronomy 5:24:1 and Exodus 19:9:2 and Genesis 4:3:2',null,ctx);pageCheck(over);assert.deepEqual(over.sources.map(r=>r.ref),['Kli Yakar on Deuteronomy 5:24:1','Kli Yakar on Deuteronomy 5:24:1','Kli Yakar on Exodus 19:9:2','Kli Yakar on Exodus 19:9:2']);assert.deepEqual(over.omittedTargets,[{book:'Genesis',chapter:4,verse:3,segment:2}]);const clarify=selectKliYakarTurn(all,'Could you elaborate?',over.scope,ctx);assert.deepEqual(clarify.sources.map(r=>r.id),over.sources.map(r=>r.id));assert.deepEqual(clarify.omittedTargets,over.omittedTargets);const ambiguous=selectKliYakarTurn(all,'next excerpts',over.scope,ctx);assert(!ambiguous.available);assert.deepEqual(ambiguous.sources,[]);

});
test('36 multilingual source focus/followup/switch/invalid/reset and exclusions of non-default works',()=>{
 for(const [lang,steps] of Object.entries(scopes)){let prior=null;for(const [want,q] of steps){const t=selectKliYakarTurn(all,q,prior,ctx);caps(t);prior=t.scope;if(['INVALID','UNSUPPORTED'].includes(want)){assert(!t.available,lang+': '+q);assert.deepEqual(t.sources,[])}else if(want==='BROAD'){assert.equal(t.scope.mode,'broad');assert(t.available)}else{assert(t.available&&t.sources.every(r=>r.ref.startsWith('Kli Yakar on '+want)),lang+': '+q)}}}
 for(const q of ['Genesis 0:1','Genesis 51:1','Exodus 7:3:1','Exodus 7:999','Exodus 19:9:99','Introduction to Genesis','Preface to Exodus','Orach LeChaim','Olelot Ephraim','Amudei Shesh','אורח לחיים','עוללות אפרים','Explain chapter 1 of Derekh Hashem']){const t=selectKliYakarTurn(all,q,null,ctx);assert(!t.available,q);assert.deepEqual(t.sources,[])}
 const first=selectKliYakarTurn(all,'Exodus 19:2:2',null,ctx);
 const ordinary=selectKliYakarTurn(all,'תסביר לי דברים נוספים בבקשה',first.scope,ctx);assert.deepEqual(ordinary.sources.map(r=>r.id),first.sources.map(r=>r.id));
 const next=selectKliYakarTurn(all,'עכשיו פרק יט׳ פסוק ט׳ פירוש 2',first.scope,ctx);assert(next.sources.every(r=>r.ref==='Kli Yakar on Exodus 19:9:2'));assert.deepEqual(parts(next),[1,2]);
 const later=selectKliYakarTurn(all,'עכשיו פסוק ט׳ קטע 99',next.scope,ctx);assert(!later.available);assert.deepEqual(later.sources,[]);

});
test('All 2148 canonical locators retrieve every verified exact part without truncation; all 14 multipart advance/return/bounds and no oversized group',()=>{
 let multi=0;
 for(const [ref,rows] of groups){const t=selectKliYakarTurn(all,ref,null,ctx);pageCheck(t);assert(t.available&&t.pages.length===1&&t.pages[0].complete,ref);assert.deepEqual(t.sources.map(r=>[r.id,r.hebrew]),rows.map(r=>[r.id,r.hebrew]),ref);
  if(rows.length===2){multi++;const f=selectKliYakarTurn(all,'Can you explain that more?',t.scope,ctx);assert.deepEqual(f.sources.map(r=>r.id),t.sources.map(r=>r.id));const end=selectKliYakarTurn(all,'next excerpts',t.scope,ctx);assert(!end.available&&/final archived excerpt/.test(end.reason));const p=selectKliYakarTurn(all,'part 1',t.scope,ctx);assert.deepEqual(parts(p),[1]);const n=selectKliYakarTurn(all,'next excerpt',p.scope,ctx);assert.deepEqual(parts(n),[2]);const back=selectKliYakarTurn(all,'previous excerpt',n.scope,ctx);assert.deepEqual(parts(back),[1]);assert.deepEqual([...p.sources,...n.sources].map(r=>r.id),rows.map(r=>r.id))}
 }
 assert.equal(multi,14);
 for(const [ref,n,[chars]] of pagination){const rr=groups.get('Kli Yakar on '+ref);assert.equal(rr.length,n);assert.equal(sum(rr),chars)}
});
test('Explicit part, next/previous and invalid no-source in three languages; exact full two-part commentary normally fits',()=>{
 for(const [start,next,previous,p1,p2,bad,rest] of [
  ['Genesis 4:3:2','next excerpts','previous excerpts','excerpt 1','excerpt 2','excerpt 99','Could you elaborate?'],
  ['Génesis 4:3:2','fragmentos siguientes','fragmentos anteriores','fragmento 1','fragmento 2','fragmento 99','¿Puedes ampliarlo?'],
  ['בראשית 4:3:2','הקטעים הבאים','הקטעים הקודמים','חלק א׳','חלק ב׳','חלק 99','מה הכוונה?']]){
  let a=selectKliYakarTurn(all,start,null,ctx);pageCheck(a);assert.deepEqual(parts(a),[1,2]);assert(a.pages[0].complete);assert(!selectKliYakarTurn(all,next,a.scope,ctx).available);
  const b=selectKliYakarTurn(all,p1,a.scope,ctx),c=selectKliYakarTurn(all,next,b.scope,ctx),d=selectKliYakarTurn(all,previous,c.scope,ctx);for(const t of [b,c,d])pageCheck(t);
  assert.deepEqual(parts(b),[1]);assert.deepEqual(parts(c),[2]);assert.deepEqual(parts(d),[1]);const n=selectKliYakarTurn(all,next,c.scope,ctx);assert(!n.available);assert(/final/.test(n.reason));
  const chosen=selectKliYakarTurn(all,p2,d.scope,ctx);assert.deepEqual(parts(chosen),[2]);const invalid=selectKliYakarTurn(all,bad,chosen.scope,ctx);assert(!invalid.available);assert(/does not exist/.test(invalid.reason));assert(!selectKliYakarTurn(all,rest,invalid.scope,ctx).available);assert.deepEqual(parts(selectKliYakarTurn(all,p2,invalid.scope,ctx)),[2]);
 }
 const largest=selectKliYakarTurn(all,'Deuteronomy 5:24:1',null,ctx);assert.deepEqual(parts(largest),[1,2]);assert(largest.pages[0].complete);assert.equal(sum(largest.sources),3275);
 for(const q of ['Excerpt 4','fragmentos siguientes','הקטעים הבאים']){const t=selectKliYakarTurn(all,q,null,ctx);assert(!t.available);assert.deepEqual(t.sources,[])}
});
test('Warm hidden ordinary source envelope and actual citations bound only to offered exact Kli Yakar part; later valid but unoffered parts not rendered',()=>{
 for(const lang of ['en','es','he']){const q='Kli Yakar on Genesis 4:3:2 part 2',turn=selectKliYakarTurn(all,q,null,ctx),grounding=buildGroundingPayload({mode:'mefaresh',figure:kliYakar,parsha:ctx,lang}),payload=wrapKliYakarTurn({grounding,message:q,turn});
  assert.equal(extractDisplayMessage(payload),q);assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('no invented citations or blanket refusal'));assert.deepEqual(offeredLedgerIds(payload),turn.sources.map(r=>r.id));assert.deepEqual(parts(turn),[2]);
  const data=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(data.mefaresh.name,'Kli Yakar');assert.equal(data.authored_source_scope.author,'Kli Yakar');assert.deepEqual(data.authored_source_scope.pages[0].offeredParts,[2]);assert.equal(data.authored_source_scope.pages[0].totalParts,2);assert(!data.authored_source_scope.pages[0].complete);assert.match(data.approved_source_shelf[0].sourceSpeaker,/Excerpt 2 of 2/);
  const row=turn.sources[0],wrong=all.find(r=>r.ref===row.ref&&r.excerptPart===1),msgs=[{role:'user',content:payload},{role:'assistant',content:'A warm reply. [[OK_SRC:'+row.id+']] [[OK_SRC:'+wrong.id+']] [[OK_SRC:sforno-work-00000000000000000000]]'}];const reply=annotateLedgerMessages(msgs,all)[1];assert.equal(reply.content,'A warm reply.');assert.deepEqual(reply.ledgerSources.map(x=>x.id),[row.id]);
  const missing=selectKliYakarTurn(all,'Orach LeChaim',null,ctx),empty=wrapKliYakarTurn({grounding,message:'Orach LeChaim',turn:missing});assert.equal(extractDisplayMessage(empty),'Orach LeChaim');assert.deepEqual(offeredLedgerIds(empty),[]);assert(empty.includes('avoid shifting to another book or chapter'));assert(empty.includes('no invented citations or blanket refusal'));
 }
});
test('Only explicit Kli Yakar local five digest-pinned work fetches, concurrent cache, tamper and unavailable asset fallback, old native five startup paths unchanged',async()=>{
 const malformed=raws.map(x=>new Uint8Array(x));malformed[0][20]^=1;await assert.rejects(readKliYakarCorpus(malformed),/Wrong Kli Yakar book bytes/);await assert.rejects(readKliYakarCorpus(raws.slice(0,4)),/Incomplete authored corpus/);
 const calls=[];globalThis.fetch=async(u,args)=>{calls.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raws[WORKS.findIndex(w=>w.path===u)])};const [a,b]=await Promise.all([loadKliYakarCorpus(),loadKliYakarCorpus()]);assert.equal(a,b);assert.equal(a.length,2162);assert.equal(await loadKliYakarCorpus(),a);assert.deepEqual(calls.sort(),WORKS.map(w=>w.path).sort());
 globalThis.fetch=async(u)=>new Response(u===WORKS[0].path?'missing':raws[WORKS.findIndex(w=>w.path===u)],{status:u===WORKS[0].path?404:200});assert.deepEqual(await fetchKliYakarCorpus(),[]);
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
