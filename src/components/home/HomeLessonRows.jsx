import React from 'react';
import { Link } from 'react-router-dom';

export default function HomeLessonRows({ lessons, compact = false }) {
  if (!lessons.length) return <p className="p-4 text-sm text-muted-foreground">No published lessons in this unit yet.</p>;
  return <div className={compact ? 'syl-lessons' : 'lessons-list'}>{lessons.map(lesson => <Link key={lesson.id} to={`/lesson/${lesson.lesson_key}`} className={compact ? 'syl-row' : 'lesson-row'}>
    <span className={compact ? 'syl-n' : 'text-accent font-semibold w-7 shrink-0'}>{lesson.lesson_number}</span>
    <span className="min-w-0 flex-1"><span className={compact ? 'syl-t' : 'lesson-row-title'}>{lesson.title_en || lesson.title_es}</span><span className={compact ? 'syl-q' : 'lesson-row-question'}>{lesson.core_question_en}</span></span>
    {lesson.publication_status !== 'published' && <span className="text-xs text-muted-foreground">Preview</span>}
  </Link>)}</div>;
}