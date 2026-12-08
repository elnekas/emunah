import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import useStudyLink from '@/hooks/useStudyLink';

export default function HomeLessonRows({ lessons, language='en' }) {
  const link=useStudyLink();
  const es=language==='es';
  if(!lessons.length) return <p className="study-empty">{es?'Aún no hay lecciones publicadas en esta unidad.':'No published lessons in this unit yet.'}</p>;
  return <ol className="study-lesson-rows">{lessons.map(lesson=>{
    const n=lesson.lesson_number;
    const title=(es&&lesson.title_es)||lesson.title_en||lesson.title_es;
    const question=(es&&lesson.core_question_es)||lesson.core_question_en;
    return <li key={lesson.id}><Link to={link('/lesson/'+lesson.lesson_key)} className="study-lesson-row">
      <span className="study-row-number" aria-hidden="true">{lesson.lesson_key?.startsWith('S')?lesson.lesson_key:String(n).padStart(2,'0')}</span>
      <span className="study-lesson-copy"><span>{title}</span>{question&&<small>{question}</small>}</span>
      {lesson.publication_status!=='published'&&<span className="study-preview">{es?'Borrador':'Preview'}</span>}
      <ArrowUpRight size={16} className="study-row-arrow" aria-hidden="true"/>
    </Link></li>;
  })}</ol>;
}
