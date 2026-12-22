// The work and chapter are part of conversation state. Never derive a book/chapter
// by keyword similarity: numeric addresses inside a Derekh Hashem node are sections.
import {dhChapters} from './olam-katan-dh-chapters.js';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’'״׳"]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const bookNames={
 dh:['derekh hashem','derech hashem','derej hashem','derech hashem','דרך השם','דרך ה','the way of god','the way of hashem','el camino de hashem'],
 my:['mesillat yesharim','mesilat yesharim','messilat yesharim','mesilas yesharim','mesilat iesharim','path of the just','senda de los justos','מסילת ישרים'],
 daat:['daat tevunot','daas tevunos','דעת תבונות'],logic:['sefer hahiggayon','sefer hahigayon','ספר ההגיון','ספר ההיגיון'],
 openings:['kalach pitchei chokhmah','138 openings','138 puertas','קלח פתחי חכמה'],
 etz:['derech etz chayim','derekh etz hayim','דרך עץ חיים'],essay:['essay on fundamentals','maamar haikarim','מאמר העיקרים'],
 rhetoric:['sefer hamelitzah','ספר המליצה'],ten:['asarah perakim','ten chapters','עשרה פרקים']
};
const groups=[
 ['first','one','i','1st','primer','primera','primero','ראשון','ראשונה','א','אחד'],
 ['second','two','ii','2nd','segundo','segunda','שני','שניה','ב','שניים'],
 ['third','three','iii','3rd','tercer','tercero','tercera','שלישי','שלישית','ג'],
 ['fourth','four','iv','4th','cuarto','cuarta','רביעי','רביעית','ד'],
 ['fifth','five','v','5th','quinto','quinta','חמישי','ה'],
 ['sixth','six','vi','6th','sexto','sexta','שישי','ו'],
 ['seventh','seven','vii','7th','septimo','septima','שביעי','ז'],
 ['eighth','eight','viii','8th','octavo','octava','שמיני','ח'],
 ['ninth','nine','ix','9th','noveno','novena','תשיעי','ט'],
 ['tenth','ten','x','10th','decimo','decima','עשירי','י']
];
function number(w){
 if(!w)return null;
 if(/^\d+(?:st|nd|rd|th)?$/.test(w))return parseInt(w);
 const i=groups.findIndex(g=>g.includes(w)||w.length>2&&w.startsWith('ה')&&g.includes(w.slice(1)));
 return i<0?null:i+1;
}
function adjacent(q,keys){
 const words=q.split(' ');
 for(let i=0;i<words.length;i++)if(keys.includes(words[i].replace(/^ה(?=[א-ת]{2})/u,''))){
  const after=number(words[i+1]),before=number(words[i-1]);
  if(after!==null||before!==null)return after??before;
 }
 return null;
}
export function resolveRamchalScope(question,prior=null){
 const q=norm(question),bounded=' '+q+' ';
 if(/\b(?:all (?:your )?(?:works|books)|across your writings|switch topics|todas (?:tus )?(?:obras)|otro tema)\b|בכל (?:כתביך|הספרים)|נושא אחר/u.test(q))prior=null;
 const termsForSelection=q.split(/\s+(?:instead of|rather than|not the|not from|not in|no de|ולא)\s+/u)[0]||q;
 const named=Object.keys(bookNames).filter(k=>bookNames[k].some(v=>(' '+termsForSelection+' ').includes(' '+norm(v)+' ')));
 const work=named.length===1?named[0]:prior?.work;
 // “Are you saying the book starts in chapter two?” challenges a claim; it is not
 // a request to move the reading. Corrections with a positive target still win.
 const corrected=q.match(/(?:i (?:meant|asked (?:for|about))|me referia (?:al?|a la)|quise decir|התכוונתי (?:ל)?)\s+(.+?)(?:\s+(?:not|no el|no la|ולא)\s|$)/u);
 if(corrected && prior?.work && !named.length)return resolveRamchalScope(corrected[1],prior);
 const challenged=/\b(?:starts?|begins?|started|began|empieza|comienza|empieza el libro|comienza el libro)\s+(?:(?:in|at|from|with|en|con|el|la|the)\s+)*(?:(?:first|second|primer|segundo|primero)\s+)?(?:chapter|capitulo)|(?:מתחיל|מתחילה|נפתח)\s+(?:ב?פרק|ב?הפרק)|\b(?:didnt|did not|never)\s+ask\s+(?:you\s+)?(?:for|about)|\bno (?:te )?pedi |לא ביקשתי/u.test(q);
 if(challenged && work==='dh')return prior?.work==='dh'&&prior.chapter?prior:{work:'dh',part:1,chapter:1,paragraph:null,stem:dhChapters[0][0]};
 const denied=/\b(?:instead of|not|rather than|no el|no la)\s/u;
 const actionable=q.split(denied)[0]||q;
 if(named.length>1)return {works:named}; // only the explicitly requested works
 const same=work===prior?.work;
 const parts=['part','parte','חלק'], chs=['chapter','capitulo','פרק','opening','פתח','siman','סימן'];
 let part=adjacent(actionable,parts),chapter=adjacent(actionable,chs);
 let paragraph=adjacent(q,['paragraph','section','párrafo','parrafo','סעיף','פסקה']);
 if(chapter==null&&same&&prior?.chapter){
  if(/\b(?:next chapter|siguiente capitulo|capitulo siguiente)\b|הפרק הבא/u.test(q))chapter=prior.chapter+1;
  else if(/\b(?:previous chapter|preceding chapter|capitulo anterior)\b|הפרק הקודם/u.test(q))chapter=prior.chapter-1;
 }
 const wantsIntro=/\b(?:introduction|preface|introduccion)\b|הקדמה/u.test(q);
 if(!work)return chapter!=null||part!=null||paragraph!=null?{unresolved:true}:prior?.works?prior:null;
 // Canonical named node takes priority when it is explicitly named.
 let stem=work==='dh'&&dhChapters.flat().find(n=>bounded.includes(' '+norm(n)+' ')||bounded.includes(' '+norm(n.split(', ').at(-1))+' '));
 if(stem){const pi=dhChapters.findIndex(a=>a.includes(stem));part=pi+1;chapter=dhChapters[pi].indexOf(stem)+1;}
 const punct=String(question).normalize('NFD').replace(/\p{M}/gu,'').match(/(?:^|\s)(\d+)\s*[:.]\s*(\d+)(?:\s*[:.]\s*(\d+))?(?=$|[^\d])/);
 if(punct&&named.length===1){
  if(work==='dh'){part=+punct[1];chapter=+punct[2];if(punct[3])paragraph=+punct[3];}
  else {chapter=+punct[1];paragraph=+punct[2];}
 }
 // An exact work-name followed by a bare number (including Daat siman numbers).
 if(chapter==null&&part==null&&named.length===1){
  const a=bookNames[work].map(norm).find(v=>bounded.includes(' '+v+' '));
  const tail=q.slice(q.indexOf(a)+a.length).trim();
  if(/^\d+(?:\s|$)/.test(tail))chapter=Number(tail.split(' ')[0]);
 }
 if(wantsIntro)return {work,intro:true};
 if(chapter==null && part==null && paragraph==null && same && (!named.length||prior?.chapter))return prior;
 if(chapter==null && part==null && paragraph!=null && same)chapter=prior?.chapter??null;
 if(work==='dh'){
  if(part==null&&chapter!=null)part=(same&&prior?.part)||1;
  if(chapter!=null)stem=dhChapters[part-1]?.[chapter-1];
  if(part!=null&&!dhChapters[part-1]||chapter!=null&&!stem)return {work,part,chapter,unresolved:true};
 }
 return {work,part,chapter,paragraph,stem:stem||null};
}
export function rowsInScope(rows,scope){
 if(!scope)return rows;
 if(scope.unresolved)return [];
 if(scope.works)return rows.filter(s=>scope.works.includes(s.corpusBook));
 return rows.filter(s=>{
  if(s.corpusBook!==scope.work)return false; // only the edition with verified numbering
  if(scope.intro)return s.ref.includes(', Introduction ');
  const match=s.ref.match(/^(.*) (\d+(?::\d+)*)$/);
  if(!match)return false;
  const [stem,address]=match.slice(1),nums=address.split(':').map(Number);
  if(scope.work==='dh'){
   if(scope.stem && scope.stem!==stem)return false;
   if(scope.part!=null&&!dhChapters[scope.part-1]?.includes(stem))return false;
   return scope.paragraph==null||nums[0]===scope.paragraph;
  }
  if(scope.chapter!=null&&(nums[0]!==scope.chapter||/Introduction|Epilogue/.test(stem)))return false;
  return scope.paragraph==null||nums[1]===scope.paragraph;
 });
}
export function scopeDescription(scope){
 if(!scope)return null;
 if(scope.unresolved)return 'Requested text not identified. Do not substitute another location.';
 if(scope.stem)return scope.stem+(scope.paragraph!=null?', section '+scope.paragraph:'');
 return scope;
}

