import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {coursePath,courseDiagram} from '@/lib/study-courses.js';

function References({items,label='Read alongside the class'}){
  if(!items?.length)return null;
  return <div><strong>{label}</strong><ul>{items.map(r=><li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ul></div>;
}

export function MonthExplorer({months}){
  const [selected,select]=useState(0),m=months[selected];
  return <section className="course-section course-reading" id="month-explorer" aria-labelledby="month-explorer-heading">
    <span className="course-overline">Study tool · From Nisan</span><h2 id="month-explorer-heading">Explore the twelve months</h2>
    <p>Choose a month to see its faculty and the question the teacher asks of it. The order below is the regular year; the class does not give a separate tribe to the additional Adar in a leap year.</p>
    <label htmlFor="calendar-foundations-month">Month</label>{' '}
    <select id="calendar-foundations-month" value={selected} onChange={e=>select(Number(e.target.value))} style={{font:'inherit',minHeight:44,maxWidth:'100%'}}>{months.map((v,i)=><option key={v.name} value={i}>{i+1}. {v.name}</option>)}</select>
    <article className="course-tile" aria-live="polite" aria-atomic="true" style={{marginTop:'1rem',minWidth:0}}>
      <span>Month {selected+1} of 12</span><h3>{m.name} · {m.faculty}</h3><p>{m.practice}</p>
      <p><strong>Tribe in the class’s map:</strong> {m.tribe}. <strong>Letter and sign:</strong> <bdi>{m.letterSign}</bdi>.</p>
      <References label="The month and its faculty in Sefer Yetzirah" items={[m.gra]}/>
      {m.reading&&<References label={m.readingType} items={[m.reading]}/>}
    </article>
    <p className="course-note">Sefer Yetzirah is named in the class. The references here identify the Gra recension for the letters, faculties, signs and months; the text is not being cited for the tribes. The tribal arrangement and the teacher’s applications are separate layers. These associations are not predictions or fixed personality types.</p>
  </section>;
}

export default function CalendarFoundations({course,lesson}){
  return <>
    <Link className="course-crumb" to={coursePath(course.id)}>{course.title}</Link>
    <header className="course-heading course-lesson-hero" data-theme={course.theme}><div>
      <span className="course-overline">Foundations · Course topic 01 · Written lesson</span>
      <h1>{lesson.title}</h1><p>{lesson.subtitle}</p><p>{lesson.intro}</p>
      <nav className="course-pills" aria-label="Reading tools"><a href="#lesson-reading">Read the lesson</a><a href="#month-explorer">Explore the months</a></nav>
    </div></header>
    <section id="lesson-reading" className="course-section course-reading">
      <h2>The class in nine ideas</h2>
      <nav className="course-chapter-nav" aria-label="Lesson sections">{lesson.chapters.map((ch,i)=><a key={ch.id} href={'#'+ch.id}><span>{String(i+1).padStart(2,'0')}</span>{ch.title}</a>)}</nav>
      {lesson.chapters.map((ch,i)=><article className="course-chapter" key={ch.id} id={ch.id}>
        <div style={{gridColumn:ch.diagram?undefined:'1 / -1'}}><span className="course-overline">Concept {String(i+1).padStart(2,'0')}</span><h2>{ch.title}</h2><p>{ch.body}</p>
          {ch.note&&<aside className="course-note" aria-label={ch.note.label}><h3>{ch.note.label}</h3><p>{ch.note.text}</p><References label="Check the text" items={ch.note.readings}/></aside>}
          <References items={ch.readings}/>{ch.related&&<Link to={coursePath(course.id,ch.related.id)}>{ch.related.label}</Link>}
        </div>{ch.diagram&&<div><img src={courseDiagram(ch)} alt={ch.alt} loading={i<2?'eager':'lazy'} decoding="async"/></div>}
      </article>)}
    </section>
    <MonthExplorer months={lesson.months}/>
    <section className="course-section"><h2>Try the sequence</h2>
      <p>Where did you first <em>hear</em> a need for change? What small <em>act</em> followed? What would <em>balance</em> look like after the first effort? You can use an ordinary study habit.</p>
      <p className="course-note">A study prompt for this edition, based on the Av, Elul and Tishrei sequence.</p>
      <Link className="course-crumb" to={coursePath(course.id)}>Back to the course</Link>
    </section>
  </>;
}
