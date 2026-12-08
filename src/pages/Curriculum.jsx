import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useStudyLink from '@/hooks/useStudyLink';
import { base44 } from '@/api/base44Client';
import Topbar from '@/components/Topbar';
import { useAuth } from '@/lib/AuthContext';
import { CURRICULUM_UNITS } from '@/data/curriculum';

const PRIMARY_COURSE_KEY = 'emunah-main';

export default function Curriculum() {
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const studyLink = useStudyLink();
  const [params] = useSearchParams();
  const es = params.get('lang') === 'es';
  const unit = CURRICULUM_UNITS.find(item => item.num === Number(params.get('unit')));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allCourses, allLessons] = await Promise.all([
          base44.entities.Course.filter({ course_key: PRIMARY_COURSE_KEY }),
          base44.entities.LessonContent.filter({ course_key: PRIMARY_COURSE_KEY, ...(isAdmin ? {} : { publication_status: 'published' }) }, 'lesson_number', 200),
        ]);
        const course = allCourses[0];
        const numberedLessons = allLessons
          .filter((lesson) => lesson.lesson_number >= 1 || /^S\d{2}$/.test(lesson.lesson_key || ''))
          .sort((a, b) => (a.lesson_number || 999) - (b.lesson_number || 999) || (a.lesson_key || '').localeCompare(b.lesson_key || ''));
        setCourses(course ? [course] : []);
        setLessons(numberedLessons);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin]);

  const lessonsByCourse = lessons.reduce((acc, l) => {
    if (!acc[l.course_key]) acc[l.course_key] = [];
    acc[l.course_key].push(l);
    return acc;
  }, {});

  return (
    <div className="study-course-directory min-h-screen" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
      <Topbar />

      <div className="px-6 md:px-12 py-12 md:py-16">
        <div className="study-directory-inner max-w-5xl mx-auto">
          <div className="study-directory-header mb-12">
            <p className="text-xs uppercase mb-3" style={{ letterSpacing: "0.2em", color: "hsl(var(--gold))", fontWeight: 600 }}>
              The Curriculum
            </p>
            <h1 id="study-main" tabIndex={-1} className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 300, color: "hsl(var(--ink))", letterSpacing: "-0.02em" }}>
              {(es ? courses[0]?.title_es : courses[0]?.title_en) || courses[0]?.title_en || (es ? 'Currículo de Emunah' : 'Emunah Curriculum')}
            </h1>
          </div>

          {unit && <h2 className="font-heading text-2xl mb-5">Unit {unit.num}: {(es&&unit.title_es)||unit.title}</h2>}
          {error && <p role="alert" className="text-destructive mb-5">{error}</p>}
          {loading ? (
            <div className="flex items-center gap-3" style={{ color: "hsl(var(--ink-muted))" }}>
              <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: "hsl(var(--border))", borderTopColor: "hsl(var(--gold))" }} />
              <span className="text-sm">Loading curriculum…</span>
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-lg p-8 text-center" style={{ background: "hsl(var(--bg2))", border: "1px solid hsl(var(--border))" }}>
              <p className="text-sm" style={{ color: "hsl(var(--ink-muted))" }}>No curriculum published yet.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {courses.map((course) => {
                const courseLessons = (lessonsByCourse[course.course_key] || []).filter(lesson => !unit || unit.lessons.some(item => item.n === lesson.lesson_number));
                return (
                  <div key={course.id}>
                    <div className="mb-4">
                      <h2 className="font-display text-xl font-normal mb-1" style={{ color: "hsl(var(--ink))" }}>
                        {course.title_en || course.title_es}
                      </h2>
                      {course.description_en && (
                        <p className="text-sm" style={{ color: "hsl(var(--ink-muted))" }}>{course.description_en}</p>
                      )}
                    </div>
                    {courseLessons.length === 0 ? (
                      <p className="text-sm" style={{ color: "hsl(var(--ink-muted) / 0.5)" }}>No lessons in this course yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {courseLessons.map((lesson, idx) => {
                          const colors = ["#4f46e5", "#7b4fa5", "#a54f4f", "#4fa57b", "#a5784f", "#4f8fa5", "#a54f7b", "#7ba54f"];
                          const color = colors[(lesson.lesson_number - 1) % colors.length] || "#4f46e5";
                          const isPublished = lesson.publication_status === 'published';
                          const content = (
                            <>
                              <div className="lesson-num-badge" style={{ background: color }}>
                                {lesson.lesson_key?.startsWith('S') ? lesson.lesson_key : (lesson.lesson_number || idx + 1)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="lesson-row-title">
                                  {(es ? lesson.title_es : lesson.title_en) || lesson.title_en || lesson.title_es || (es ? 'Lección ' : 'Lesson ') + lesson.lesson_number}
                                </div>
                                {(es && lesson.core_question_es || lesson.core_question_en) && <div className="lesson-row-question">{es && lesson.core_question_es || lesson.core_question_en}</div>}
                              </div>
                            </>
                          );
                          return isPublished || isAdmin ? (
                            <Link key={lesson.id} to={studyLink('/lesson/' + lesson.lesson_key)} className="lesson-row">{content}{!isPublished && <span className="text-xs text-muted-foreground">Preview</span>}</Link>
                          ) : (
                            <div key={lesson.id} className="lesson-row cursor-default opacity-60">{content}</div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}