import {olamKatanHref} from '@/lib/olam-katan-link.js';
import {sourceEditPlayback} from '@/data/source-edit-playback.js';
import React,{useEffect,useMemo,useState} from 'react';
import {Link,useLocation,useParams,useSearchParams} from 'react-router-dom';
import {ArrowRight,BookOpen,CalendarDays,Compass,ExternalLink} from 'lucide-react';
import Topbar from '@/components/Topbar';
import LessonWatch from '@/components/lesson/LessonWatch';
import SourceWatch from '@/components/home/SourceWatch';
import {base44} from '@/api/base44Client';
import {courses,coursePath,courseDiagram,courseScene,courseWatchRows} from '@/lib/study-courses.js';
import {citationsForRecording,torahTime} from '@/lib/torah-citations';
import {ParshaStudyIndex,ParshaStudyLesson,parshaStudyEntry} from '@/components/lesson/ParshaStudy';
import '@/styles/study-home.css';
import '@/styles/study-courses.css';
import CalendarFoundations from '@/components/lesson/CalendarFoundations';

const fmt=(date,lang)=>new Intl.DateTimeFormat(lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const tr=(es,en,sp)=>es?sp:en;
const lead=(s)=>String(s).padStart(2,'0');
function ResourceCards({course}){
  const es=course.language==='es', items=course.resources;
  const label=tr(es,'Resources','Recursos');
  return <section id="resources" className="course-section"><h2>{label}</h2>
    {!items.length?<p>{tr(es,'Resources will appear as classes are added.','Aquí se publicarán los recursos del curso.')}</p>:
    <ul className="course-resources">{items.map(it=><li key={it.href}>
      {it.href.startsWith('/')?<Link to={it.href}>{it.title} <ArrowRight size={15}/></Link>:<a href={it.href} target="_blank" rel="noopener noreferrer">{it.title} <ExternalLink size={15}/></a>}
      <p>{it.description}</p></li>)}</ul>}</section>;
}
const cta=(es)=>tr(es,'Enter the course','Entrar al curso');
function Catalogue(){
  return <>
    <header className="course-heading" data-theme="sky"><div><span className="course-overline">Study · Estudio</span><h1>Courses</h1>
      <p>Three paths through Torah: Emunah, the inner lives of the parshiyot, and the architecture of Jewish time.</p></div></header>
    <div className="course-tiles">
      <Link className="course-tile" to="/emunah?view=lessons"><BookOpen aria-hidden="true"/><span>English · Español</span><h2>Emunah</h2><p>The original course and its Source Library.</p><b>Explore Emunah <ArrowRight size={16}/></b></Link>
      {courses.map(c=><Link className="course-tile" key={c.id} data-theme={c.theme} to={coursePath(c.id)}>
        {c.language==='es'?<Compass aria-hidden="true"/>:<CalendarDays aria-hidden="true"/>}
        <span>{c.language==='es'?'Español':'English'} · {c.label}</span><h2>{c.title}</h2><p>{c.subtitle}</p>
        <b>{cta(c.language==='es')} <ArrowRight size={16}/></b></Link>)}
    </div>
  </>;
}
function CourseHome({course}){
  const [params]=useSearchParams(), olamLang=params.get('lang')||course.language;
  const {hash}=useLocation();
  useEffect(()=>{
    if (course.id!=='inner-parsha') return;
    if (!hash) { window.scrollTo(0,0); return; }
    if (!/^#(?:libro-[a-z]+|lessons|classes|resources)$/.test(hash)) return;
    const frame=requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'}));
    return ()=>cancelAnimationFrame(frame);
  },[course.id,hash]);
  const es=course.language==='es', t=(a,b)=>tr(es,a,b), base=coursePath(course.id);
  return <>
    <Link className="course-crumb" to="/courses">{t('All courses','Todos los cursos')}</Link>
    <header className="course-heading" data-theme={course.theme}><div><span className="course-overline">{course.label} · {t('English','Español')}</span><h1>{course.title}</h1><p>{course.description}</p>
      <nav className="course-pills" aria-label={t('Course sections','Secciones del curso')}>
        {course.id==='inner-parsha'&&<a href={olamKatanHref(olamLang)}>{olamLang==='he'?'עולם קטן':'Olam Katan'}</a>}
        <a href="#lessons">{t('Lessons','Lecciones')}</a>
        <a href="#classes">{t('Class recordings','Grabaciones')}</a><a href="#resources">{t('Resources','Recursos')}</a>
      </nav></div>
      {es?<Compass className="course-hero-icon" aria-hidden="true"/>:<CalendarDays className="course-hero-icon" aria-hidden="true"/>}
    </header>
    {!es&&
      <section id="map" className="course-section"><h2>Course map</h2><p>The plan for the year. A planned class is not necessarily a published recording.</p>
      <div className="course-map-units">{[course.roadmap.slice(0,10),course.roadmap.slice(10)].map((list,i)=><details key={i} open={i===0}>
        <summary>{i===0?'Foundations of Time & the Winter Journey':'The Spring Cycle, Summer Ascent & Autumn'}</summary>
        <ol start={i*10+1}>{list.map(row=><li key={row.number}>{row.lesson?<Link to={coursePath(course.id,row.lesson)}>{row.title}</Link>:row.title}<span>{row.lesson?(row.readingOnly?'Read':'Read & watch'):row.identified?'Recording identified':'Planned'}</span></li>)}</ol>
      </details>)}</div></section>}
    <section id="lessons" className="course-section"><h2>{t('Lessons','Lecciones')}</h2>
      {course.id==='inner-parsha'?<ParshaStudyIndex/>:course.lessons.length?<div className="course-tiles">{course.lessons.map(lesson=><Link key={lesson.id} className="course-tile" to={coursePath(course.id,lesson.id)}>
        <span>{t('Class','Clase')} {lead(lesson.number)}</span><h3>{lesson.title}</h3><p>{lesson.subtitle}</p><b>{lesson.readingOnly?t('Read','Leer'):t('Read & watch','Leer y ver')} <ArrowRight size={16}/></b></Link>)}</div>:<p>Las lecciones aparecerán a medida que se incorporen las clases en español.</p>}
    </section>
    <section id="classes" className="course-section"><h2>{t('Class recordings','Grabaciones de las clases')}</h2>
      {course.lessons.filter(l=>l.source).length?<ul className="course-resources">{course.lessons.filter(l=>l.source).map(l=><li key={l.id}><Link to={coursePath(course.id,l.id)+'?watch=class'}>{l.title} <ArrowRight size={15}/></Link><p>{fmt(l.date,course.language)} · {Math.round((l.editedDuration||l.duration)/60)} min · {l.editedDuration?t('Edited class with selected visuals','Clase editada con visuales seleccionados'):t('Original class with selected visuals','Clase original con visuales seleccionados')}</p></li>)}</ul>:<p>Las grabaciones verificadas se añadirán aquí con su visor en el orden de la clase.</p>}
    </section>
    <ResourceCards course={course}/>
  </>;
}
function courseElapsed(lesson,sourceTime){
  const spans=sourceEditPlayback[lesson.source]?.keptSpans;
  if (!spans?.length) return sourceTime;
  let elapsed=0;
  for (const {start,end} of spans) {
    if (sourceTime<start) return elapsed;
    if (sourceTime<=end) return elapsed+sourceTime-start;
    elapsed+=end-start;
  }
  return elapsed;
}
function CourseLesson({course,lesson}){
  const es=course.language==='es',t=(a,b)=>tr(es,a,b), [params]=useSearchParams();
  const rawTime=params.get('t'), requested=params.get('watch')==='class'?(lesson.editStart??0):rawTime!==null&&/^\d{1,5}(\.\d{1,3})?$/.test(rawTime)?Number(rawTime):null;
  const [legacy,setLegacy]=useState(()=>new Map());
  useEffect(()=>{if(!lesson.source)return;let stop=false;
    base44.entities.LessonContent.filter({course_key:'emunah-main',publication_status:'published'},'lesson_number',200)
      .then(rows=>{if(!stop)setLegacy(new Map(rows.map(l=>[l.lesson_key,l])))}).catch(()=>{});
    return ()=>{stop=true};
  },[lesson.source]);
  const rows=useMemo(()=>courseWatchRows(course,lesson),[course,lesson]);
  const scenes=useMemo(()=>({[course.language]:lesson.chapters.map(ch=>courseScene(ch,lesson))}),[course,lesson]);
  const present=useMemo(()=>new Set(lesson.chapters.flatMap(ch=>ch.citations||[])),[lesson]);
  const citations=citationsForRecording(lesson.source).filter(x=>present.has(x.id));
  const path=coursePath(course.id,lesson.id), title=t('Class','Clase')+' '+lead(lesson.number);
  return <>
    <Link className="course-crumb" to={coursePath(course.id)}>{course.title}</Link>
    <header className="course-heading course-lesson-hero" data-theme={course.theme}><div><span className="course-overline">{title} · {fmt(lesson.date,course.language)}</span>
      <h1>{lesson.title}</h1><p>{lesson.subtitle}</p><p>{lesson.intro}</p></div>
      {lesson.cover&&<img src={'/visuals/courses/'+lesson.cover+'.svg'} alt="" />}</header>
    <div className="course-watch-row">
      <LessonWatch lesson={{title_en:lesson.title,title_es:lesson.title}} language={course.language} suppliedScenes={scenes}/>
      {lesson.source&&<SourceWatch key={requested??'full'} sourceKey={lesson.source} title={lesson.title} language={course.language}
        seconds={lesson.duration} lessons={legacy} requestedTime={requested} courseRows={rows} returnToCourse />}
    </div>
    <section id="lesson-reading" className="course-section course-reading">
      <nav className="course-chapter-nav" aria-label={t('Lesson sections','Secciones de la lección')}>
        {lesson.chapters.map((ch,i)=><a key={ch.id} href={'#'+ch.id}><span>{lead(i+1)}</span>{ch.title}</a>)}</nav>
      {lesson.chapters.map((ch,i)=><article className="course-chapter" key={ch.id} id={ch.id}>
        <div><span className="course-overline">{t('Concept','Concepto')} {lead(i+1)}</span><h2>{ch.title}</h2><p>{ch.body}</p>
          {lesson.source&&Number.isFinite(ch.start)&&<Link to={path+'?t='+ch.start}>{t('Jump to the class recording','Ir a la grabación')} · {torahTime(courseElapsed(lesson,ch.start))} <ArrowRight size={15}/></Link>}</div>
        <div>{ch.diagram&&<img src={courseDiagram(ch)} alt={ch.alt} loading={i===0?'eager':'lazy'} decoding="async"/>}
          {ch.art&&<details className="course-chapter-art"><summary>{t('View illustration','Ver ilustración')}</summary><img src={ch.art.url} alt={ch.art.alt} loading="lazy"/></details>}</div>
      </article>)}
    </section>
    {citations.length>0&&<section className="course-section" id="course-sources"><h2>{t('Torah sources','Fuentes de Torá')}</h2>
      <div className="course-resources">{citations.map(x=><article className="course-tile" key={x.id}>
        <span>{x.parallel?t('Related text','Texto relacionado'):t('Discussed in class','Comentado en clase')}</span>
        <h3><a href={x.url} target="_blank" rel="noopener noreferrer">{x.ref}</a></h3>
        <blockquote><p lang="he" dir="rtl">{x.he}</p><p>{x[course.language]}</p></blockquote>
        {x.notes?.[course.language]&&<p className="course-note">{x.notes[course.language]}</p>}
        {Number.isFinite(x.at)&&<Link to={path+'?t='+x.at}>{t('Watch at','Ver en')} {torahTime(courseElapsed(lesson,x.at))}</Link>}
      </article>)}</div></section>}
  </>;
}
export default function Courses(){
  const {courseId,lessonId}=useParams();
  const course=courses.find(c=>c.id===courseId), lesson=course?.lessons.find(l=>l.id===lessonId), parsha=course?.id==='inner-parsha'&&lessonId?parshaStudyEntry(lessonId):null, lang=course?.language||'en';
  useEffect(()=>{const old=document.title; document.title=(lesson?.title||parsha?.name||course?.title||'Courses')+' · Emunah';return()=>{document.title=old}},[course,lesson,parsha]);
  return <div className="study-shell" lang={lang}><Topbar forcedLanguage={lang}/><main className="study-main study-courses" id="study-main" tabIndex={-1}>
    {courseId&&!course||lessonId&&!lesson&&!parsha?<><h1>{tr(lang==='es','Page not found','Página no encontrada')}</h1><Link to="/courses">{tr(lang==='es','All courses','Todos los cursos')}</Link></>:lesson?.readingOnly&&course.id==='jewish-calendar'?<CalendarFoundations course={course} lesson={lesson}/>:lesson?<CourseLesson key={lesson.id} course={course} lesson={lesson}/>:parsha?<ParshaStudyLesson key={parsha.id} entry={parsha}/>:course?<CourseHome key={course.id} course={course}/>:<Catalogue/>}
  </main><footer className="study-footer" dir={lang==='he'?'rtl':undefined}><span>{lang==='he'?'אמונה':'Emunah'}</span><Link to="/courses">{lang==='he'?'כל הקורסים':tr(lang==='es','All courses','Todos los cursos')}</Link></footer></div>;
}
