import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {webcrypto,createHash} from 'node:crypto';
import {WORKS,isNetzivOrdinary,readNetzivCorpus,fetchNetzivCorpus,loadNetzivCorpus,expandNetzivShelf,selectNetzivTurn,wrapNetzivTurn} from '../src/lib/olam-reviewed-study/netziv-ordinary-corpus.mjs';
import {buildGroundingPayload,resolveMefaresh,loadDialogueCatalog,extractDisplayMessage} from '../src/lib/olam-katan-dialogue.js';
import {offeredLedgerIds,annotateLedgerMessages} from '../src/lib/olam-katan-ledger-citations.js';
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
const read=p=>readFileSync(new URL(p,import.meta.url)),raws=WORKS.map(w=>read('../public'+w.path)),catalog=JSON.parse(read('../public/olam-katan/dialogue-catalog.json'));
const netziv=resolveMefaresh(catalog,'netziv'),ctx={id:14,name:'Vaera'},all=await readNetzivCorpus(raws);
const groups=new Map();for(const r of all){if(!groups.has(r.ref))groups.set(r.ref,[]);groups.get(r.ref).push(r)}
const topicCases=[
  [
    "Natural law as din",
    "Haamek Davar on Genesis 1:1:1",
    [
      1
    ],
    [
      "Why do you call the fixed laws of nature din rather than treating every natural hardship as punishment?",
      "¿Por qué llamas din a las leyes fijas de la naturaleza en vez de entender cada dificultad natural como castigo?",
      "למה חוקות הטבע נקראות דין ולא כל קושי טבעי נחשב עונש?"
    ]
  ],
  [
    "Human dual vocation",
    "Haamek Davar on Genesis 1:26:1",
    [
      1
    ],
    [
      "What are the two human vocations you describe, closeness to Hashem and life in society?",
      "¿Cuáles son las dos vocaciones humanas que describes, apego a Hashem y vida en sociedad?",
      "מה הן שתי תכונות האדם שאתה מתאר, דבקות בה׳ וחיים מדיניים?"
    ]
  ],
  [
    "Living soul, intellect and speech",
    "Haamek Davar on Genesis 2:7:2",
    [
      1
    ],
    [
      "What makes the human nefesh chayah different from an animal, and how do intellect and speech complete it?",
      "¿Qué distingue al néfesh jayá humano del animal, y cómo lo completan el intelecto y el habla?",
      "מה ההבדל בנפש חיה בין האדם לבהמה וכיצד הדעה והדיבור משלימים אותה?"
    ]
  ],
  [
    "Choice over impulse",
    "Haamek Davar on Genesis 4:7:7",
    [
      1
    ],
    [
      "What do you learn from Kayin about the power of free choice to master the inclination even when resting from work?",
      "¿Qué aprendes de Caín sobre el poder del libre albedrío para dominar el impulso incluso en el descanso del trabajo?",
      "מה אתה לומד מקין על כוח הבחירה להתגבר על היצר אפילו בשעת הבטלה?"
    ]
  ],
  [
    "Foreknowledge, preparation, Ehyeh",
    "Haamek Davar on Exodus 3:14:1",
    [
      1
    ],
    [
      "How do you explain Ehyeh asher Ehyeh in terms of divine foreknowledge, human free choice, and the preparedness of those who receive?",
      "¿Cómo explicas Ehyé asher Ehyé en relación con la presciencia divina, el libre albedrío y la preparación de quienes reciben?",
      "איך אהיה אשר אהיה קשור לידיעה ולבחירה ולהכנת המקבלים?"
    ]
  ],
  [
    "Tefillin will before intellect",
    "Haamek Davar on Exodus 13:16:1",
    [
      1
    ],
    [
      "Why is the arm tefillin before the head, and why must ratzon precede sechel?",
      "¿Por qué van primero los tefilín del brazo y después los de la cabeza, y por qué debe preceder el ratzón al séjel?",
      "למה תפילין של יד קודמות לשל ראש ולמה תחילה הרצון ואחר כך השכל?"
    ]
  ],
  [
    "Mishkan microcosm",
    "Haamek Davar on Exodus 25:8:1",
    [
      1
    ],
    [
      "How are the details of the Mishkan a representation of the whole created world, and how does this relate to the Shechinah?",
      "¿Cómo representan los detalles del Mishkán todo el mundo creado y cómo se relacionan con la Shejiná?",
      "כיצד כל פרטי המשכן מכוונים כנגד פרטי עולם הבריאה וקשורים להשראת השכינה?"
    ]
  ],
  [
    "Oral Torah transmission and innovation",
    "Haamek Davar on Leviticus 1:2:1",
    [
      1
    ],
    [
      "How do you distinguish the received Oral Torah from teachings later derived through study and the thirteen principles?",
      "¿Cómo distingues la Torá oral recibida de las enseñanzas deducidas después mediante el estudio y las trece reglas?",
      "איך אתה מבחין בין תורה שבעל פה המקובלת לבין חידוש הלכות בפלפול לפי י״ג מידות?"
    ]
  ],
  [
    "One body and revenge",
    "Haamek Davar on Leviticus 19:18:3",
    [
      1
    ],
    [
      "What does the image of one hand injuring the other teach about loving your neighbor and not taking revenge?",
      "¿Qué enseña la imagen de una mano que hiere a la otra sobre amar al prójimo y no vengarse?",
      "מה משל היד הפוגעת ביד השנייה מלמד על ואהבת לרעך ועל איסור נקמה?"
    ]
  ],
  [
    "Consequences not arbitrary",
    "Haamek Davar on Leviticus 26:3:1",
    [
      1
    ],
    [
      "Why do you compare the consequences of mitzvot and wrongdoing to the natural consequences a doctor explains, rather than arbitrary punishment?",
      "¿Por qué comparas las consecuencias de las mitzvot y las transgresiones con las consecuencias naturales que explica un médico, en vez de un castigo arbitrario?",
      "למה אתה משווה שכר ועונש של מצוות ועבירות להזהרת רופא על חוקות הטבע ולא לגזרת מלך שרירותית?"
    ]
  ],
  [
    "Prophecy in social life",
    "Haamek Davar on Numbers 11:29:1",
    [
      1
    ],
    [
      "Why did Moshe hope that prophecy and closeness to Hashem could become possible even in ordinary streets without secluded preparation?",
      "¿Por qué esperaba Moshé que la profecía y la cercanía a Hashem fueran posibles incluso en las calles sin preparación en aislamiento?",
      "למה משה קיווה לנבואה ודבקות בה׳ אפילו בשווקים וברחובות בלי התבודדות והכנה?"
    ]
  ],
  [
    "Tzitzit, hospitality, action",
    "Haamek Davar on Numbers 15:39:2",
    [
      1
    ],
    [
      "Why must a practical mitzvah such as welcoming guests sometimes interrupt spiritual absorption, and how does tzitzit remind us of this?",
      "¿Por qué una mitzvá práctica como recibir huéspedes puede interrumpir la absorción espiritual y cómo nos lo recuerda el tzitzit?",
      "למה לפעמים מצוות הכנסת אורחים דוחה דבקות בה׳ ואיך הציצית מזכירה זאת?"
    ]
  ],
  [
    "Korach different motives",
    "Haamek Davar on Numbers 16:1:1",
    [
      1
    ],
    [
      "Why do you distinguish the spiritual motives of the 250 men from Korach, Datan and Aviram rather than assuming one motive for the entire rebellion?",
      "¿Por qué distingues las motivaciones espirituales de los 250 hombres de las de Kóraj, Datán y Aviram en vez de atribuir una sola motivación a toda la rebelión?",
      "למה אתה מבחין בכוונות של מאתיים וחמישים האיש לעומת קורח ודתן ואבירם ולא מניח כוונה אחת למחלוקת?"
    ]
  ],
  [
    "Personal capacity and leadership",
    "Haamek Davar on Deuteronomy 10:12:1",
    [
      1
    ],
    [
      "Does Hashem ask the same degree of spiritual devotion from everyone, or does your reading distinguish different capacities and leaders serving the community?",
      "¿Pide Hashem el mismo grado de devoción espiritual a todos o distingues capacidades diferentes y líderes que sirven a la comunidad?",
      "האם ה׳ שואל אותה מדרגת דבקות מכל אדם או שאתה מבחין בכל אדם לפי ערכו ובראשים העוסקים בצרכי ציבור?"
    ]
  ],
  [
    "Torah song as witness",
    "Haamek Davar on Deuteronomy 31:19:1",
    [
      2
    ],
    [
      "Why is the whole Torah called a song and a witness, not merely the Song of Haazinu?",
      "¿Por qué se llama canto y testimonio a toda la Torá y no solo al Canto de Haazinu?",
      "למה כל התורה נקראת שירה ועד ולא רק שירת האזינו?"
    ]
  ]
],exactCases=[
  [
    "Genesis 1:26:1",
    [
      "Read Genesis 1:26:1.",
      "Lee Génesis 1:26:1.",
      "קרא בבראשית 1:26:1."
    ]
  ],
  [
    "Exodus 25:8:1",
    [
      "Please explain Exodus chapter 25 verse 8 comment 1.",
      "Explica Éxodo capítulo 25 versículo 8 comentario 1.",
      "הסבר בשמות פרק כה׳ פסוק ח׳ פירוש 1."
    ]
  ],
  [
    "Leviticus 19:18:3",
    [
      "What do you teach in Leviticus 19:18:3?",
      "¿Qué enseñas en Levítico 19:18:3?",
      "מה פירשת בויקרא 19:18:3?"
    ]
  ],
  [
    "Numbers 15:39:2",
    [
      "Explain Numbers 15:39:2.",
      "Explica Números 15:39:2.",
      "הסבר בבמדבר 15:39:2."
    ]
  ],
  [
    "Deuteronomy 31:19:1",
    [
      "What did you teach in Deuteronomy 31:19:1?",
      "¿Qué enseñaste en Deuteronomio 31:19:1?",
      "מה פירשת בדברים 31:19:1?"
    ]
  ],
  [
    "Genesis 45:5:1",
    [
      "Explain Genesis 45:5:1.",
      "Explica Génesis 45:5:1.",
      "הסבר בבראשית 45:5:1."
    ]
  ],
  [
    "Exodus 13:2:1",
    [
      "Please focus on Exodus 13:2:1.",
      "Enfócate en Éxodo 13:2:1.",
      "התמקד בשמות 13:2:1."
    ]
  ],
  [
    "Deuteronomy 16:3:1",
    [
      "What is your commentary in Deuteronomy 16:3:1?",
      "¿Qué comentas en Deuteronomio 16:3:1?",
      "מה פירשת בדברים 16:3:1?"
    ]
  ]
],scopes={
  "en": [
    [
      "Genesis 1:26:1",
      "Please cite Genesis 1:26:1."
    ],
    [
      "Genesis 1:26:1",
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
      "Exodus 25:8",
      "Now Exodus 25:8, not Genesis."
    ],
    [
      "Exodus 25:8",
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
      "Numbers 15:39",
      "Now read Numbers 15:39."
    ],
    [
      "Numbers 15:39",
      "Tell me more."
    ],
    [
      "BROAD",
      "Across your whole Torah commentary, why are the fixed laws of nature called din rather than punishment?"
    ],
    [
      "UNSUPPORTED",
      "Explain chapter 1 of Derekh Hashem."
    ]
  ],
  "es": [
    [
      "Genesis 1:26:1",
      "Cita Génesis 1:26:1."
    ],
    [
      "Genesis 1:26:1",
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
      "Exodus 25:8",
      "Ahora Éxodo 25:8, no Génesis."
    ],
    [
      "Exodus 25:8",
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
      "Numbers 15:39",
      "Ahora Números 15:39."
    ],
    [
      "Numbers 15:39",
      "Cuéntame más."
    ],
    [
      "BROAD",
      "En toda tu obra de comentarios a la Torá, ¿por qué las leyes fijas de la naturaleza se llaman din en vez de castigo?"
    ],
    [
      "UNSUPPORTED",
      "Explica el capítulo 1 de Derekh Hashem."
    ]
  ],
  "he": [
    [
      "Genesis 1:26:1",
      "תביא את פירושך לבראשית 1:26:1."
    ],
    [
      "Genesis 1:26:1",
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
      "Exodus 25:8",
      "עכשיו שמות פרק כה׳ פסוק ח׳."
    ],
    [
      "Exodus 25:8",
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
      "Numbers 15:39",
      "עכשיו במדבר 15:39."
    ],
    [
      "Numbers 15:39",
      "תגיד עוד על זה."
    ],
    [
      "BROAD",
      "בכל פירושך לתורה, למה חוקות הטבע נקראות דין ולא עונש?"
    ],
    [
      "UNSUPPORTED",
      "תסביר את פרק א׳ בספר דרך ה׳."
    ]
  ]
},compares=[
  [
    "en",
    "Compare Genesis 1:26:1 and Exodus 25:8:1."
  ],
  [
    "es",
    "Compara Génesis 1:26:1 y Éxodo 25:8:1."
  ],
  [
    "he",
    "השווה בראשית 1:26:1 ושמות 25:8:1."
  ]
],pagination=[
  [
    "Deuteronomy 16:3:1",
    2,
    [
      5262
    ]
  ],
  [
    "Deuteronomy 1:3:2",
    2,
    [
      5233
    ]
  ],
  [
    "Numbers 24:6:1",
    2,
    [
      4340
    ]
  ],
  [
    "Exodus 13:2:1",
    2,
    [
      4009
    ]
  ]
];
const sum=rows=>rows.reduce((n,x)=>n+x.hebrew.length,0),parts=t=>t.sources.map(r=>r.excerptPart);
const caps=t=>{assert(t.sources.length<=6);assert(sum(t.sources)<=6500);assert(t.sources.every(r=>r.author==='Netziv'&&r.personaIds.length===1&&r.personaIds[0]==='netziv'));assert.equal(new Set(t.sources.map(r=>r.id)).size,t.sources.length)};
function pageCheck(t){
 caps(t);
 for(const p of t.pages||[]){const rows=t.sources.filter(r=>r.ref===p.ref);assert.deepEqual(parts({sources:rows}),p.offeredParts);assert.equal(p.totalParts,groups.get(p.ref).length);assert.equal(p.complete,rows.length===p.totalParts);assert.equal(p.nextPart,rows.at(-1).excerptPart<p.totalParts?rows.at(-1).excerptPart+1:null);assert.equal(p.previousPart,rows[0].excerptPart>1?rows[0].excerptPart-1:null)}
}
test('Netziv Haamek Davar whole archived default Chumash nodes: 7893 unique locators / 7910 exact display parts, edition and rights, no other role',()=>{
 assert.equal(WORKS.length,5);assert.deepEqual(WORKS.map(w=>w.parts),[2163,1777,945,1356,1669]);assert.deepEqual(WORKS.map(w=>w.refs),[2161,1775,942,1352,1663]);assert.deepEqual(WORKS.map(w=>w.excludedNamedNodes),[["Kidmat Ha'Emek",'Introduction to Genesis'],['Introduction to Exodus'],['Introduction to Leviticus'],['Introduction to Numbers'],['Introduction to Deuteronomy']]);
 assert.equal(all.length,7910);assert.equal(new Set(all.map(s=>s.id)).size,7910);assert.equal(groups.size,7893);assert(Object.isFrozen(all)&&all.every(Object.isFrozen));assert.equal([...groups.values()].filter(r=>r.length>1).length,17);assert.equal([...groups.values()].filter(r=>sum(r)>6500).length,0);
 const index=new Map(all.map(r=>[r.id,r]));
 for(const [i,w] of WORKS.entries()){
  assert.equal(createHash('sha256').update(raws[i]).digest('hex'),w.sha256);assert.equal(raws[i].length,w.bytes);
  let original=JSON.parse(raws[i]);assert.equal(original.metadata.license,'Public Domain');assert.equal(original.metadata.version,'Sefer Torat Elohim, Vilna 1879');assert.equal(original.metadata.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH002095301');assert.equal(original.metadata.licenseUrl,null);assert.equal(original.metadata.exportSha256,w.exportSha256);
  for(const r of original.segments){const row=index.get('netziv-'+r.id);assert.equal(row.hebrew,r.hebrew);assert.equal(row.ref,r.ref);assert.equal(row.url,r.url);assert.equal(row.excerptPart,r.part);assert.equal(row.excerptParts,r.parts);assert.equal(row.parshaIds[0],r.parshaId);assert.equal(row.version,'Sefer Torat Elohim, Vilna 1879');assert.equal(row.versionSource,'https://www.nli.org.il/he/books/NNL_ALEPH002095301');assert.equal(row.license,'Public Domain');assert.equal(row.licenseUrl,null);assert.equal(row.evidenceRole,'authored-commentary');assert(row.hebrew.length<=3600);}
 }
 assert(isNetzivOrdinary('mefaresh',netziv));assert(!isNetzivOrdinary('character',netziv));assert(!isNetzivOrdinary('mefaresh',{...netziv,name:'Sforno'}));for(const role of catalog.mefarshim.filter(r=>r.id!=='netziv'))assert(!isNetzivOrdinary('mefaresh',role));for(const role of catalog.characters)assert(!isNetzivOrdinary('character',role));
 assert.equal(expandNetzivShelf([],all),all);assert.equal(expandNetzivShelf([],Object.freeze([...all])).length,0);
 const one=all[0],fakeOld={...one,id:'netziv-legacy-exact',netzivCorpus:false};const expanded=expandNetzivShelf([fakeOld,{...one,id:'foreign-voice',personaIds:['sforno'],author:'Sforno'}],all);assert.equal(expanded.length,7911);assert(expanded.some(r=>r.id===one.id)&&expanded.some(r=>r.id===fakeOld.id));assert(!expanded.some(r=>r.author==='Sforno'));
});
test('45 independently source-checked EN/ES/HE broad questions match the actual relevant part, not only canonical locator; ordinary clarification keeps offered parts',()=>{
 for(const [name,ref,expected,questions] of topicCases)for(const q of questions){const t=selectNetzivTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.some(r=>r.ref===ref&&expected.includes(r.excerptPart)),name+': '+q);assert.equal(t.scope.mode,'broad')}
 for(const [q,follow,ref,expected]of [['Why are the fixed laws of nature called din?','What do you mean?','Haamek Davar on Genesis 1:1:1',1],['Why are the fixed laws of nature called din?','Can you expand on that?','Haamek Davar on Genesis 1:1:1',1],['¿Por qué las leyes fijas de la naturaleza son din?','¿Qué significa eso?','Haamek Davar on Genesis 1:1:1',1],['¿Por qué las leyes fijas de la naturaleza son din?','¿Puedes explicarlo mejor?','Haamek Davar on Genesis 1:1:1',1],['למה חוקות הטבע נקראות דין?','מה הכוונה?','Haamek Davar on Genesis 1:1:1',1],['למה חוקות הטבע נקראות דין?','אפשר להרחיב על זה?','Haamek Davar on Genesis 1:1:1',1]]){const a=selectNetzivTurn(all,q,null,ctx),b=selectNetzivTurn(all,follow,a.scope,ctx);assert(a.sources.some(r=>r.ref===ref&&r.excerptPart===expected));assert.deepEqual(b.sources.map(r=>r.id),a.sources.map(r=>r.id))}
 const no=selectNetzivTurn(all,'How do I repair a spaceship fuel pump?',null,ctx);assert(!no.available);assert.deepEqual(no.sources,[]);
});
test('24 arbitrary natural explicit refs across all five books, 3 explicit comparisons, and Hebrew typographic shorthand',()=>{
 for(const [ref,questions] of exactCases)for(const q of questions){const t=selectNetzivTurn(all,q,null,ctx);pageCheck(t);assert(t.available&&t.sources.every(r=>r.ref==='Haamek Davar on '+ref),q);assert.equal(t.scope.mode,'pinned')}
 for(const [lang,q] of compares){const t=selectNetzivTurn(all,q,null,ctx);pageCheck(t);assert.equal(t.scope.targets.length,2);const want=new Set(t.scope.targets.map(x=>'Haamek Davar on '+x.book+' '+x.chapter+':'+x.verse+':'+x.segment));assert.deepEqual(new Set(t.sources.map(r=>r.ref)),want,lang);assert.deepEqual(t.omittedTargets,[])}
 for(const q of ['מה פירש הנצי״ב על שמות יג׳ פסוק טז׳ פירוש 1?','שמות י״ג:ט״ז:1','בספר שמות פרק י״ג פסוק ט״ז קטע 1','ספר שמות פרק יג׳ פסוק טז׳ קטע 1']){const t=selectNetzivTurn(all,q,null,ctx);pageCheck(t);assert(t.sources.every(r=>r.ref==='Haamek Davar on Exodus 13:16:1'));assert.deepEqual(parts(t),[1,2],q)}
 const over=selectNetzivTurn(all,'Compare Deuteronomy 16:3:1 and Deuteronomy 1:3:2 and Numbers 24:6:1',null,ctx);pageCheck(over);assert.deepEqual(over.sources.map(r=>r.ref),['Haamek Davar on Deuteronomy 16:3:1','Haamek Davar on Deuteronomy 1:3:2']);assert.deepEqual(over.omittedTargets,[{book:'Numbers',chapter:24,verse:6,segment:1}]);const clarify=selectNetzivTurn(all,'Could you elaborate?',over.scope,ctx);assert.deepEqual(clarify.sources.map(r=>r.id),over.sources.map(r=>r.id));assert.deepEqual(clarify.omittedTargets,over.omittedTargets);const ambiguous=selectNetzivTurn(all,'next excerpts',over.scope,ctx);assert(!ambiguous.available);assert.deepEqual(ambiguous.sources,[]);

});
test('36 multilingual source focus/followup/switch/invalid/reset and exclusions of non-default works',()=>{
 for(const [lang,steps] of Object.entries(scopes)){let prior=null;for(const [want,q] of steps){const t=selectNetzivTurn(all,q,prior,ctx);caps(t);prior=t.scope;if(['INVALID','UNSUPPORTED'].includes(want)){assert(!t.available,lang+': '+q);assert.deepEqual(t.sources,[])}else if(want==='BROAD'){assert.equal(t.scope.mode,'broad');assert(t.available)}else{assert(t.available&&t.sources.every(r=>r.ref.startsWith('Haamek Davar on '+want)),lang+': '+q)}}}
 for(const q of ['Genesis 0:1','Genesis 51:1','Exodus 7:3:99','Exodus 7:999','Exodus 19:9:99','Introduction to Genesis','Preface to Exodus','Kidmat Ha’Emek','Meshiv Davar','Haamek Sheelah','Harchev Davar','קדמת העמק','משיב דבר','העמק שאלה','Explain chapter 1 of Derekh Hashem']){const t=selectNetzivTurn(all,q,null,ctx);assert(!t.available,q);assert.deepEqual(t.sources,[])}
 const first=selectNetzivTurn(all,'Haamek Davar on Exodus 3:14:1',null,ctx);
 const ordinary=selectNetzivTurn(all,'תסביר לי דברים נוספים בבקשה',first.scope,ctx);assert.deepEqual(ordinary.sources.map(r=>r.id),first.sources.map(r=>r.id));
 const next=selectNetzivTurn(all,'עכשיו פרק יג׳ פסוק טז׳ פירוש 1',first.scope,ctx);assert(next.sources.every(r=>r.ref==='Haamek Davar on Exodus 13:16:1'));assert.deepEqual(parts(next),[1,2]);
 const later=selectNetzivTurn(all,'עכשיו פסוק טז׳ קטע 99',next.scope,ctx);assert(!later.available);assert.deepEqual(later.sources,[]);

});
test('All 7893 canonical locators retrieve every verified exact part without truncation; all 17 multipart advance/return/bounds and no oversized group',()=>{
 let multi=0;
 for(const [ref,rows] of groups){const t=selectNetzivTurn(all,ref,null,ctx);pageCheck(t);assert(t.available&&t.pages.length===1&&t.pages[0].complete,ref);assert.deepEqual(t.sources.map(r=>[r.id,r.hebrew]),rows.map(r=>[r.id,r.hebrew]),ref);
  if(rows.length===2){multi++;const f=selectNetzivTurn(all,'Can you explain that more?',t.scope,ctx);assert.deepEqual(f.sources.map(r=>r.id),t.sources.map(r=>r.id));const end=selectNetzivTurn(all,'next excerpts',t.scope,ctx);assert(!end.available&&/final archived excerpt/.test(end.reason));const p=selectNetzivTurn(all,'part 1',t.scope,ctx);assert.deepEqual(parts(p),[1]);const n=selectNetzivTurn(all,'next excerpt',p.scope,ctx);assert.deepEqual(parts(n),[2]);const back=selectNetzivTurn(all,'previous excerpt',n.scope,ctx);assert.deepEqual(parts(back),[1]);assert.deepEqual([...p.sources,...n.sources].map(r=>r.id),rows.map(r=>r.id))}
 }
 assert.equal(multi,17);
 for(const [ref,n,[chars]] of pagination){const rr=groups.get('Haamek Davar on '+ref);assert.equal(rr.length,n);assert.equal(sum(rr),chars)}
});
test('Explicit part, next/previous and invalid no-source in three languages; exact full two-part commentary normally fits',()=>{
 for(const [start,next,previous,p1,p2,bad,rest] of [
  ['Deuteronomy 16:3:1','next excerpts','previous excerpts','excerpt 1','excerpt 2','excerpt 99','Could you elaborate?'],
  ['Deuteronomio 16:3:1','fragmentos siguientes','fragmentos anteriores','fragmento 1','fragmento 2','fragmento 99','¿Puedes ampliarlo?'],
  ['דברים 16:3:1','הקטעים הבאים','הקטעים הקודמים','חלק א׳','חלק ב׳','חלק 99','מה הכוונה?']]){
  let a=selectNetzivTurn(all,start,null,ctx);pageCheck(a);assert.deepEqual(parts(a),[1,2]);assert(a.pages[0].complete);assert(!selectNetzivTurn(all,next,a.scope,ctx).available);
  const b=selectNetzivTurn(all,p1,a.scope,ctx),c=selectNetzivTurn(all,next,b.scope,ctx),d=selectNetzivTurn(all,previous,c.scope,ctx);for(const t of [b,c,d])pageCheck(t);
  assert.deepEqual(parts(b),[1]);assert.deepEqual(parts(c),[2]);assert.deepEqual(parts(d),[1]);const n=selectNetzivTurn(all,next,c.scope,ctx);assert(!n.available);assert(/final/.test(n.reason));
  const chosen=selectNetzivTurn(all,p2,d.scope,ctx);assert.deepEqual(parts(chosen),[2]);const invalid=selectNetzivTurn(all,bad,chosen.scope,ctx);assert(!invalid.available);assert(/does not exist/.test(invalid.reason));assert(!selectNetzivTurn(all,rest,invalid.scope,ctx).available);assert.deepEqual(parts(selectNetzivTurn(all,p2,invalid.scope,ctx)),[2]);
 }
 const largest=selectNetzivTurn(all,'Deuteronomy 16:3:1',null,ctx);assert.deepEqual(parts(largest),[1,2]);assert(largest.pages[0].complete);assert.equal(sum(largest.sources),5262);
 for(const q of ['Excerpt 4','fragmentos siguientes','הקטעים הבאים']){const t=selectNetzivTurn(all,q,null,ctx);assert(!t.available);assert.deepEqual(t.sources,[])}
});
test('Warm hidden ordinary source envelope and actual citations bound only to offered exact Netziv part; later valid but unoffered parts not rendered',()=>{
 for(const lang of ['en','es','he']){const q='Haamek Davar on Exodus 13:16:1 part 2',turn=selectNetzivTurn(all,q,null,ctx),grounding=buildGroundingPayload({mode:'mefaresh',figure:netziv,parsha:ctx,lang}),payload=wrapNetzivTurn({grounding,message:q,turn});
  assert.equal(extractDisplayMessage(payload),q);assert(payload.includes('answer normally in your existing voice'));assert(payload.includes('no invented citations or blanket refusal'));assert.deepEqual(offeredLedgerIds(payload),turn.sources.map(r=>r.id));assert.deepEqual(parts(turn),[2]);
  const data=JSON.parse(payload.match(/<grounding_context>\s*([\s\S]*?)\s*<\/grounding_context>/)[1]);assert.equal(data.mefaresh.name,'Netziv');assert.equal(data.authored_source_scope.author,'Netziv');assert.match(data.authored_source_scope.corpus,/Haamek Davar/);assert.deepEqual(data.authored_source_scope.pages[0].offeredParts,[2]);assert.equal(data.authored_source_scope.pages[0].totalParts,2);assert(!data.authored_source_scope.pages[0].complete);assert.match(data.approved_source_shelf[0].sourceSpeaker,/Excerpt 2 of 2/);
  const row=turn.sources[0],wrong=all.find(r=>r.ref===row.ref&&r.excerptPart===1),msgs=[{role:'user',content:payload},{role:'assistant',content:'A warm reply. [[OK_SRC:'+row.id+']] [[OK_SRC:'+wrong.id+']] [[OK_SRC:sforno-work-00000000000000000000]]'}];const reply=annotateLedgerMessages(msgs,all)[1];assert.equal(reply.content,'A warm reply.');assert.deepEqual(reply.ledgerSources.map(x=>x.id),[row.id]);
  const missing=selectNetzivTurn(all,'Meshiv Davar',null,ctx),empty=wrapNetzivTurn({grounding,message:'Meshiv Davar',turn:missing});assert.equal(extractDisplayMessage(empty),'Meshiv Davar');assert.deepEqual(offeredLedgerIds(empty),[]);assert(empty.includes('avoid shifting to another book or chapter'));assert(empty.includes('no invented citations or blanket refusal'));
 }
});
test('Only explicit Netziv local five digest-pinned work fetches, concurrent cache, tamper and unavailable asset fallback, old native five startup paths unchanged',async()=>{
 const malformed=raws.map(x=>new Uint8Array(x));malformed[0][20]^=1;await assert.rejects(readNetzivCorpus(malformed),/Wrong Netziv book bytes/);await assert.rejects(readNetzivCorpus(raws.slice(0,4)),/Incomplete authored corpus/);
 const calls=[];globalThis.fetch=async(u,args)=>{calls.push(u);assert.equal(args.mode,'same-origin');assert.equal(args.credentials,'omit');assert.equal(args.redirect,'error');return new Response(raws[WORKS.findIndex(w=>w.path===u)])};const [a,b]=await Promise.all([loadNetzivCorpus(),loadNetzivCorpus()]);assert.equal(a,b);assert.equal(a.length,7910);assert.equal(await loadNetzivCorpus(),a);assert.deepEqual(calls.sort(),WORKS.map(w=>w.path).sort());
 globalThis.fetch=async(u)=>new Response(u===WORKS[0].path?'missing':raws[WORKS.findIndex(w=>w.path===u)],{status:u===WORKS[0].path?404:200});assert.deepEqual(await fetchNetzivCorpus(),[]);
 const requested=[];globalThis.fetch=async u=>{requested.push(u);return new Response(JSON.stringify(u.endsWith('dialogue-catalog.json')?catalog:{version:1,entries:[]}))};const old=await loadDialogueCatalog();assert.equal(await loadDialogueCatalog(),old);assert.deepEqual(requested.sort(),['/olam-katan/dialogue-catalog.json','/olam-katan/ledger-source-citations-ancestral.json','/olam-katan/ledger-source-citations-moshe.json','/olam-katan/ledger-source-citations-teachers.json','/olam-katan/ledger-source-citations.json']);
});
