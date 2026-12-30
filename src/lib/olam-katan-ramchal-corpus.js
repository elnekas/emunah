import {resolveRamchalScope,rowsInScope} from './olam-katan-ramchal-scope.js';
import {dhChapters} from './olam-katan-dh-chapters.js';
// Local-only corpus for the Beit Midrash Ramchal chat; no external calls on chat turns.
const BASE='/olam-katan/ramchal/';
const aliases={
 daat:['daat tevunot','daas tevunos','knowing heart','דעת תבונות'],
 my:['mesillat yesharim','mesilat yesharim','mesilas yesharim','path of the just','senda de los justos','מסילת ישרים'],
 dh:['derekh hashem','derech hashem','the way of god','camino de hashem','דרך השם','דרך ה'],
 logic:['sefer hahiggayon','sefer hahigayon','book of logic','libro de logica','ספר ההגיון','ספר ההיגיון'],
 openings:['kalach pitchei chokhmah','138 openings','138 puertas','קלח פתחי חכמה'],
 etz:['derech etz chayim','derekh etz hayim','דרך עץ חיים'],
 essay:['essay on fundamentals','maamar haikarim','מאמר העיקרים'],
 rhetoric:['sefer hamelitzah','book of rhetoric','ספר המליצה'],
 ten:['asarah perakim','ten chapters','diez capitulos','עשרה פרקים']
};
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’'"״׳]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const ignored=new Set(normalize('the and have your from where what which can could should for how are you tell talk does when that why help about with would learn want know need say says explain personal hashem ramchal hebrew this these those me what please like que cual como con para una por porque del los las mis son tengo sobre dice puede puedo quiero que aprender cuando quien puedo como por favor esta este esto eso aqui usted mucho me mi libro capitulo chapter verse please explain source about than very been had sin embargo tengo cuando como que por los las hay mas mis sus que אני איך למה של את על אני מה האם לי האם כשאני היא הוא מהם אני רוצה לדעת אפשר שלי אמר אמרת אתה נא לפי בשביל').split(' '));
for(const term of normalize('did do was were has had personally yourself really actually said tell give there would about into made much very maybe cuándo quién era durante recuerda כאשר היית האם פעם אמר לי').split(' '))ignored.add(term);
ignored.add('bore'); // ambiguous English verb; recognize only in explicit Creator intent.
const glossary=[
 'humility humble humility modestia humildad humilde ענווה ענוה עניו',
 'flattery flatterers flattered praise adulacion halago halagos aduladores lisonja חנופה חניפות חנף שבח',
 'employee employer hired salary wages employed hours workday boss sueldo patron empleador empleo empleado jornada שכר שכיר פועל מלאכה',
 'stealing thief theft stolen robar robo robado ladron גזל גזילה גנבה גניבה',
 'time wasted idle tiempo perder desperdiciar זמן ביטול',
 'dream dreams dreaming sueno suenos sonar חלום חלומות חלמו',
 'sleep sleeping asleep dormir duermo שינה שינה שוכב ישן',
 'soul neshama alma נפש נשמה',
 'prayer praying pray tefillah tefila oracion rezar tefilah תפלה תפילה',
 'choice choosing freewill libertad elegir albedrio בחירה בוחר',
 'independence independent earned earning unearned deserve merecer merecido independencia adquirir זכיה זכות יגיע כפם',
 'gift receive receiving giving benevolence regalo recibir otorgar don הטבה להטיב מקבל מקבלים בעלי',
 'shame embarrassment embarrassed embarrassing vergüenza verguenza בושת בושה צדקה בהית',
 'kindness compassion mercy misericordia bondad compasion חסד רחמים',
 'creation created creacion crear בריאה תכלית',
 'creator creador boreh haboreh בורא הבורא',
 'providence providencia hashgacha השגחה',
 'anger temper ira enojo enojado כעס חמה',
 'zeal alacrity zealotry zerizut diligencia prontitud pereza עצלות זריזות',
 'vigilance watchfulness zehirut vigilancia זהירות',
 'purity cleanliness pure limpieza pureza טהרה נקיות',
 'prophecy prophet prophetic profecia profeta נבואה נביא',
 'resurrection resurreccion תחיה תחייה',
 'logic logic reasoning inference syllogism logica razonamiento inferencia silogismo הגיון היקש הקש מופת טענה',
 'rhetoric persuasion persuasive retorica persuadir persuasivo persuasiva discurso oratoria מליצה שכנוע רטוריקה',
 'light contraction tzimtzum tsimtsum constriccion contraccion צמצום אור',
 'sefirot sephirot sefiros sefira ספירה ספירות',
 'concealment revelation ocultamiento revelacion הסתר גילוי',
 'suffering pain evil sufrimiento dolor mal יסורין ייסורים רע',
 'repentance return teshuva arrepentimiento תשובה',
 'envy jealous jealousy envidia celos קנאה',
 'honor honour honors kavod honor respeto כבוד',
 'fear awe reverence temor miedo reverencia יראה',
 'trust faith emuna bitachon confianza fe בטחון ביטחון אמונה',
 'reason intellect razon intelecto שכל',
 'material body cuerpo corporal גוף גופני',
 'study learning estudiar estudio למוד לימוד תורה',
 'reward punishment recompensa castigo שכר עונש',
 'shabbat sabbath shabat שבת',
 'desire pleasure craving deseo apetito placer תאווה תאוה הנאה עונג',
 'effort diligence esfuerzo trabajo עמל השתדלות',
 'deception deceit mentira engano שקר מרמה',
 'patience paciencia סבלנות',
 'gratitude thanks gratitud agradecimiento תודה הודאה',
 'pride arrogance soberbia orgullo גאוה גאווה',
 'reputation speech gossip slander lashon hara chisme calumnia לשון רכילות',
 'distraction busy busyness distraccion distracciones ocupado טרדה טרדות'
].map(s=>[...new Set(normalize(s).split(' '))]);
const terms=t=>normalize(t).split(' ').filter(x=>x.length>=2&&!ignored.has(x));
function variants(t){
 const out=[t];
 if(/^[א-ת]{4,}$/.test(t)){
  let x=t;for(let n=0;n<2&&x.length>=4&&'ובכלמשה'.includes(x[0]);n++){x=x.slice(1);out.push(x)}
 }else if(/^[a-z]{5,}$/.test(t)&&t.endsWith('s'))out.push(t.slice(0,-1));
 return out;
}
const PD='https://creativecommons.org/publicdomain/mark/1.0/';
export function decodeRamchalShard(book,rows){
 if(!book||!Object.hasOwn(aliases,book.id)||!['Public Domain','CC0','CC-BY-SA','CC BY-SA 4.0'].includes(book.license)||!Array.isArray(rows))return [];
 return rows.flatMap(r=>{
  if(!Array.isArray(r)||r.length!==5)return [];
  const [node,address,fragment,hebrew,words]=r,stem=book.nodes?.[node]?.[0];
  if(!Number.isInteger(node)||typeof stem!=='string'||!stem.startsWith(book.title)||!Number.isInteger(fragment)||fragment<1||!/^\d+(?:\.\d+)*$/.test(address)||!Array.isArray(words)||typeof hebrew!=='string'||!/[א-ת]/.test(hebrew)||hebrew.length>3600||/<[^>]+>/u.test(hebrew))return [];
  const ref=stem+' '+address.replaceAll('.',':');
  const id='rc-'+book.id+'-'+node+'-'+address.replaceAll('.','-')+'-'+fragment;
  const meta=book.id==='daat'?book.sectionMeta?.[Number(address)-1]:null;
  if(book.id==='daat'&&(!Array.isArray(meta)||!/^[א-ת]{1,4}$/.test(meta[0])||!['אמרה הנשמה','אמר השכל'].includes(meta[1])))return [];
  return [{id,ref,hebrew,sourceProvider:meta?'Hebrew Wikisource':'Sefaria',sourceSpeaker:meta?.[1],attribution:book.attribution,kind:'work',author:'Ramchal',personaIds:['ramchal'],parshaIds:[],keywords:[],
   url:meta?'https://he.wikisource.org/wiki/'+encodeURIComponent('דעת_תבונות_'+meta[0]):'https://www.sefaria.org/'+encodeURI(stem.replaceAll(' ','_')+'.'+address),
   version:book.version,license:book.license,licenseUrl:book.licenseUrl||(book.license==='CC0'?'https://creativecommons.org/publicdomain/zero/1.0/':book.license==='Public Domain'?PD:'https://creativecommons.org/licenses/by-sa/'),
   versionSource:book.versionSource,corpusBook:book.id,indexTerms:words,fragment}];
 });
}
let promise=null;
async function json(name){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),9000);
 try{const r=await fetch(BASE+name,{signal:c.signal,credentials:'same-origin'});if(!r.ok)throw Error('Local text unavailable');return await r.json();}
 finally{clearTimeout(timer)}
}
export function loadRamchalCorpus(){
 if(!promise)promise=(async()=>{
  const mf=await json('manifest.json'); if(mf.format!==1||!Array.isArray(mf.books))throw Error('Invalid corpus');
  const batches=await Promise.all(mf.books.flatMap(b=>b.shards.map(async sh=>{
   if(!/^[a-z]+-[a-f0-9]{16}\.json$/.test(sh.path))return [];
   try {const e=decodeRamchalShard(b,await json(sh.path)); return e.length===sh.count?e:[];}catch{return [];}
  })));
  const docs=batches.flat();if(docs.length!==mf.books.reduce((n,b)=>n+b.excerpts,0))promise=null;
  return docs;
 })().catch(()=>{promise=null;return []});
 return promise;
}
export function expandRamchalShelf(seed,corpus){return [...seed,...corpus];}
const cache=new WeakMap();
function makeIndex(entries){
 let idx=cache.get(entries);if(idx)return idx;
 const freq=new Map();
 const rows=entries.map(s=>{
  const f=new Set();
  for(const token of [...terms(s.hebrew),...(s.indexTerms||[]),...terms((s.keywords||[]).join(' '))])for(const v of variants(token))f.add(v);
  for(const t of f)freq.set(t,1+(freq.get(t)||0));
  return {s,f,normref:normalize(s.ref),len:f.size};
 });
 idx={rows,freq};cache.set(entries,idx);return idx;
}
function pack(ranked){
 let used=0;const refs=new Set(),out=[];
 for(const s of ranked){
  if(refs.has(s.ref)||used+s.hebrew.length>6500)continue;
  out.push(s);refs.add(s.ref);used+=s.hebrew.length;if(out.length===6)break;
 }return out;
}
function rankRamchalSources(entries,question,previous=[]){ 
 if(!Array.isArray(entries)||!entries.length)return [];
 const q=normalize(question);
 if(/^(?:(?:can|could) you (?:say more|explain that|elaborate|go deeper)|tell me more|go on|explain that|puedes profundizar|dime mas|explica eso|תסביר יותר|תסביר את זה|אפשר להרחיב)[ ]*$/.test(q)&&previous.length){
  const by=new Map(entries.map(s=>[s.id,s]));return pack(previous.map(id=>by.get(id)).filter(Boolean));
 }
 const {rows,freq}=makeIndex(entries);
 const work=Object.keys(aliases).find(id=>aliases[id].some(t=>(' '+q+' ').includes(' '+normalize(t)+' ')));
 const qt=new Map();const toks=terms(q);
 for(const t of toks)for(const v of variants(t))qt.set(v,1);
 for(const g of glossary)if(g.some(t=>qt.get(t)===1))for(const t of g)if(!qt.has(t))qt.set(t,.55);
 const numbered=String(question).match(/(?:chapter|capitulo|capítulo|פרק)?\s*(\d+)\s*[:.]\s*(\d+)/i);
 const chapter=String(question).match(/(?:chapter|capítulo|capitulo|פרק|opening|puerta|פתח)\s+(\d+)/i);
 // Exact named reference: don't pad a precise question with unrelated paragraphs from the same book.
 const exact=rows.filter(r=>r.normref&&(' '+q+' ').includes(' '+r.normref+' '));
 if(exact.length){
  const width=Math.max(...exact.map(r=>r.normref.length));
  const ex=exact.filter(r=>r.normref.length===width);
  const out=[];let used=0;const seen=new Set();
  for(const {s} of ex){if(seen.has(s.hebrew)||used+s.hebrew.length>6500)continue;out.push(s);used+=s.hebrew.length;seen.add(s.hebrew);if(out.length===6)break}
  return out;
 }
 const ranked=[];
 for(const {s,f,normref,len} of rows){
  if(!s.personaIds.includes('ramchal')||s.author!=='Ramchal')continue;
  if(work && s.corpusBook!==work && !(!s.corpusBook&&aliases[work].some(t=>normref.startsWith(normalize(t)+' '))))continue;
  let value=0,touched=0;
  for(const [t,weight] of qt)if(f.has(t)){const df=freq.get(t)||0;value+=weight*Math.log(1+(rows.length-df+.5)/(df+.5));touched++}
  value/=1+.15*Math.log(1+len/55);
  if(work&&chapter&&['my','openings','rhetoric','logic','ten','essay','daat'].includes(work)){
    const address=s.ref.match(/ (\d+)(?::|$)/);
    if(!address||address[1]!==chapter[1]||/Introduction|Epilogue/.test(s.ref))continue;
    value+=55;
  }
  if(work&&numbered&&s.ref.endsWith(' '+numbered[1]+':'+numbered[2]))value+=350;
  if(normref&&(' '+q+' ').includes(' '+normref+' '))value+=400;
  if((touched>0 && value>=2.5) || (work && (chapter||numbered) && value>0))ranked.push({s,value});
 }
 ranked.sort((a,b)=>b.value-a.value||a.s.fragment-b.s.fragment||0);
 return pack(ranked.map(r=>r.s));
}


// Resolve the user's requested source before the topic. A broad doctrinal
// inquiry selects the author's actual topical chapter, not incidental English
// homographs in an index or a permanently pinned previous reading.
const creatorStem=dhChapters[0][0];
const purposeStem=dhChapters[0][1];
const purposeOverview=/^(?:please |now |in general |new question |different question |another question )?(?:what is (?:the )?purpose of (?:creation|the world)|why did (?:hashem|god|the creator) create (?:the world|us|humanity|man|creation)|why was the world created|what is the goal of creation|cual es (?:el )?proposito de la creacion|por que (?:hashem|dios|el creador) creo el mundo|מה (?:היא |י)?תכלית הבריאה|למה (?:השם|הקבה|הבורא) ברא את העולם)$/u;
const creatorName='(?:(?:the|el) )?(?:boreh? (?:ha )?olam|ha ?boreh?|boreh?|borei olam|creator|creador|hashem|ha shem|god|g d|dios|eterno|hakadosh baruch hu|הבורא(?: יתברך| עולם)?|בורא העולם|בורא עולם|בורא|השם|הקבה|הקדוש ברוך הוא|אלוהים|אלוקים)';
const overviewIntent='(?:what (?:do|can|should|must|may) (?:we|i|one|you) (?:know|understand|believe|learn|say) (?:about|of|concerning|regarding) |what is known (?:about|of) |what (?:is|are) (?:the )?(?:fundamental |essential )?(?:nature|attributes|characteristics|qualities|principles|teachings) (?:of|about|on) |what are (?:the )?(?:six|6) (?:things|principles|truths) (?:we (?:must|need to|should) know )?(?:about|of) |who is |what is |what about |(?:tell|teach) (?:me|us) about (?:the nature of )?|(?:describe|explain) (?:the nature of )?|que (?:sabemos|conocemos|podemos saber|podemos decir|podemos conocer|debemos saber|se sabe|tenemos que saber) (?:del|de|sobre|acerca del|acerca de|respecto a) |(?:quien|que) es |cuales son (?:los principios|los atributos|las caracteristicas|las cualidades) (?:del|de) |(?:hablame|cuentame|explicame|ensename) (?:del|de|sobre|acerca de) |מה (?:אנחנו |אנו )?(?:יודעים|צריכים לדעת|אפשר לדעת|ניתן לדעת|ידוע לנו) על |מה (?:אפשר|צריך|יש|ניתן) לדעת על |מהן התכונות של |מי (?:הוא )?|מיהו |תסביר(?: לי)? על )';
const creatorOverview=new RegExp('^(?:please |ramchal )?'+overviewIntent+creatorName+'(?: in general| generally| according to you| according to your (?:works|writings|teachings)| from your works| en general| segun tus (?:obras|ensenanzas)| באופן כללי)?$','u');
const creatorTraits=[[5,'simplicity|simple|non composition|not composed|without composition|pshitut|peshitut|pashtus|simplicidad|simpleza|sin composicion|no compuesto|פשיטות(?:ו)?|פשוט|בלי הרכבה'],[4,'independence|independent|aseity|self existent|not dependent|depends? on nothing|depends? on no one|independencia|independiente|no depende de nadie|no depende de nada|אינו תלוי|איננו תלוי|בלתי תלוי|בלתי נתלה|עצמאות(?:ו)?'],[3,'necessary existence|necessity of existence|necessary|necessarily exists|cannot not exist|impossible not to exist|existencia necesaria|necesidad de su existencia|necesariamente existe|existente necesario|הכרח מציאות(?:ו)?|מוכרח המציאות|מציאות(?:ו)? מוכרח(?:ת)?'],[6,'oneness|unity|unique|one|only one|yichud|ichud|unidad|unicidad|unico|uno|ייחוד(?:ו)?|יחוד(?:ו)?|אחד|יחיד'],[2,'perfection|perfect|essence|unknowable|incomprehensible|cannot comprehend|perfeccion|perfecto|esencia|incomprensible|שלימות(?:ו)?|שלמות(?:ו)?|מהות(?:ו)?|אמתת מציאותו|אינה מושגת'],[1,'eternal|eternity|first existent|existence|existent|eterno|eternidad|existencia|מציאות(?:ו)?|נצחי|קדמון|ראשון']];
const priorCreator=s=>s?.stem===creatorStem;
const creatorPossessive=new RegExp('^what are '+creatorName+'s (?:six |fundamental |essential )?(?:attributes|qualities|characteristics|principles)$','u');
const readingPointer=q=>/(?:\b(?:this|that|same|selected|current|previous|earlier) (?:chapter|section|paragraph|passage|text|reading|book)\b|\b(?:in|from|within|according to|based on) (?:this|that|the) (?:chapter|section|paragraph|passage|text|reading|book)\b|\b(?:look|read|stay) (?:there|here)\b|\b(?:here|there) specifically\b|\b(?:este|esta|ese|esa|dicho|mismo) (?:capitulo|seccion|parrafo|pasaje|texto|libro)|\b(?:alli especificamente)\b|(?:בפרק|בקטע|בטקסט|בסעיף|בפסוק) (?:הזה|ההוא)|שם דווקא)/u.test(q);
const shortFollow=/^(?:why|how so|what about that|what do you mean|what is it about|what is it|how does it work|(?:can|could) you (?:say more|explain that|elaborate|go deeper)|tell me more|go on|continue|go deeper|explain that|puedes profundizar|dime mas|explica eso|por que|como asi|que significa eso|de que trata|como funciona|continua|למה|מדוע|איך כך|מה זאת אומרת|מה הכוונה|על מה מדובר|איך זה עובד|המשך|ספר עוד|תסביר יותר|תסביר את זה|אפשר להרחיב)$/u;
const contextReading=q=>shortFollow.test(q)||/(?:\b(?:this|that|same|selected|current|previous|earlier) (?:chapter|section|paragraph|passage|text|reading|book|point|idea|principle)\b|\b(?:in|from|within|according to|based on) (?:this|that|the) (?:chapter|section|paragraph|passage|text|reading|book)\b|\b(?:look|read|explain|stay) (?:there|here|that|this|it)\b|\b(?:here|there) specifically\b|\b(?:what does|how (?:does|could|can)|why does) (?:this|that|it)\b|\b(?:apply|explain|expand on|elaborate on|mean by) (?:this|that|it)\b|\b(?:you (?:just )?(?:said|mentioned)|what do you mean by) (?:this|that|it)\b|\b(?:what about|what is the meaning of|how would) (?:this|that|it)\b|\b(?:este|esta|ese|esa|dicho|mismo) (?:capitulo|seccion|parrafo|pasaje|texto|libro)|\b(?:aplicarlo|aplicarla|aplicar esto|significa esto|explicar eso|alli especificamente)\b|(?:בפרק|בקטע|בטקסט|בסעיף|בפסוק) (?:הזה|ההוא)|(?:מה זה|איך זה|למה זה|תסביר את זה|שם דווקא|לפי זה))/u.test(q);
const newStandalone=q=>/^(?:(?:now |new question |different question |another question |separately |otra pregunta |pregunta distinta |שאלה אחרת )?(?:what |who |where |why |how |when |tell me |explain |describe |define |can you |could you |que |quien |por que |como |cuando |hablame |explicame |מה |מי |למה |מדוע |איך |תסביר ))/u.test(q);
function creatorQuestion(q,prior,explicit){
 if(readingPointer(q)||explicit)return null;
 const normalized=q.replace(/^(?:now |new question |different question |another question |separately |otra pregunta |pregunta distinta |שאלה אחרת )+/u,'');
 if(creatorOverview.test(normalized)||creatorPossessive.test(normalized)||/^(?:boreh|haboreh|ha boreh|bore olam|boreh olam|the creator|hashem|הבורא|בורא עולם)$/u.test(normalized))return [1,2,3,4,5,6];
 if(/\b(?:bore (?:a|the) hole|bored|purpose of creation|proposito de la creacion)\b|תכלית הבריאה/u.test(normalized))return null;
 for(const [n,t] of creatorTraits){
  const trait='(?:'+t+')';
  const relation=new RegExp('(?:^| )(?:(?:'+creatorName+')(?:s)? (?:(?:is|must be|can be|cannot be|cannot|has|es|sea|ser|הוא|היא) )?'+trait+'|'+trait+' (?:of|del|de|של) '+creatorName+'|divine '+trait+')(?: |$)','u');
  const short=(priorCreator(prior)||n===5&&/(?:^| )(?:peshitut|pshitut|פשיטות)(?: |$)/u.test(normalized))&&new RegExp('^(?:what (?:is|about)|explain|que (?:es|significa)|explica|מה(?: זה|י)?|תסביר(?: לי)?) '+trait+'$','u').test(normalized);
  if(relation.test(normalized)||short)return ({1:[1],2:[2],3:[3,4],4:[4,3],5:[5,2],6:[6,4]})[n];
 }
 return null;
}
function topicRows(entries,stem,sections){
 const matches=sections.flatMap(n=>entries.filter(s=>s.corpusBook==='dh'&&s.ref===stem+' '+n&&s.author==='Ramchal'&&s.personaIds?.includes('ramchal')).sort((a,b)=>a.fragment-b.fragment));
 if(sections.length===6)return pack(matches);
 let used=0;return matches.filter(s=>{if(used+s.hebrew.length>6500)return false;used+=s.hebrew.length;return true}).slice(0,6);
}
export function selectScopedRamchalTurn(entries,question,previous=[],prior=null){
 const nq=normalize(question),explicit=resolveRamchalScope(question,null),topic=creatorQuestion(nq,prior,explicit);
 if(topic)return {scope:{work:'dh',part:1,chapter:1,paragraph:null,stem:creatorStem,scopeKind:'topic',topic:'creator',sections:topic},sources:topicRows(entries,creatorStem,topic)};
 if(!explicit&&!contextReading(nq)&&purposeOverview.test(nq)){
  const sections=[1,2,3,4,5];return {scope:{work:'dh',part:1,chapter:2,paragraph:null,stem:purposeStem,scopeKind:'topic',topic:'creation-purpose',sections},sources:topicRows(entries,purposeStem,sections)};
 }
 const refersBack=contextReading(nq);
 if(prior&&!explicit&&!refersBack&&newStandalone(nq))prior=null;
 const scope=resolveRamchalScope(question,prior);
 if(shortFollow.test(nq)&&previous.length){
  const by=new Map(rowsInScope(entries,scope).map(s=>[s.id,s]));
  const sources=pack(previous.map(id=>by.get(id)).filter(Boolean));
  if(sources.length)return {scope,sources};
 }
 if(scope?.scopeKind==='topic'&&['creator','creation-purpose'].includes(scope.topic)&&refersBack)return {scope,sources:topicRows(entries,scope.stem,scope.sections||(scope.topic==='creator'?[1,2,3,4,5,6]:[1,2,3,4,5]))};
 const eligible=rowsInScope(entries,scope);
 let sources=[];
 const anecdote=/\b(?:(?:did you|you) (?:ever )?(?:visit|meet|invent|marry|attend|bore a hole|drill a hole)|where were you born|when were you born|as a child|your childhood|tu infancia|visitaste|inventaste|conociste personalmente)\b|האם (?:ביקרת|המצאת|פגשת)|בילדותך/u;
 // Separate independently answerable clauses: an unwarranted autobiographical
 // premise must not swallow a supported question or masquerade as a local source.
 const clauses=String(question).split(/[?;!]+|\s+(?:and|but|also|y|pero|וגם|אבל)\s+/iu).map(x=>x.trim()).filter(x=>x&&!anecdote.test(normalize(x)));
 const query=anecdote.test(normalize(question))?clauses.join(' '):String(question);
 const q=normalize(query);
 if(eligible.length && q){
   if(scope&&(scope.chapter!=null||scope.part!=null||scope.intro||scope.paragraph!=null)){
     // For a chapter overview, use the chapter itself rather than ranking words in its title.
     // The author's recap at DH I:1 §7 names all six matters, even on phones' small turn budgets.
     const overview=scope.stem===dhChapters[0][0]&&scope.paragraph==null
       ?[...eligible.filter(s=>s.ref===scope.stem+' 7'),...eligible.filter(s=>s.ref!==scope.stem+' 7')]:eligible;
     const withoutLabels=q.replace(/(?:dere[cjkh]+ hashem|mes+il+at [yi]esharim|דרך (?:השם|ה)|מסילת ישרים|פרק|ראשון|השני|capitulo|chapter|first|second|part|parte)/gu,' ');
     const meaningful=terms(withoutLabels).filter(t=>!ignored.has(t)&&/[a-zא-ת]/.test(t));
     const overviewQ=meaningful.length<=1||/\b(?:chapter|capitulo|section|seccion|what is it about|go deeper|tell me more|explain that)\b|(?:הפרק|פרק |להרחיב)/u.test(q)&&!/\b(?:why|because|difference|mean by|why does|por que)\b|מדוע|למה/u.test(q);
     const ranked=overviewQ?[]:rankRamchalSources(eligible,query,previous);
     sources=ranked.length?ranked:pack(overview);
   } else sources=rankRamchalSources(eligible,query,previous);
 }
 return {scope,sources};
}

// Compatibility for old source-reading callers; the live conversation additionally
// receives the structural scope from this same resolver.
export function selectRamchalSources(entries,question,previous=[]){
  return selectScopedRamchalTurn(entries,question,previous).sources;
}
