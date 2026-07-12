import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight } from 'lucide-react';

export default function Curriculum() {
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allCourses, publishedLessons] = await Promise.all([
          base44.entities.Course.list(),
          base44.entities.LessonContent.filter({ publication_status: 'published' }),
        ]);
        setCourses(allCourses);
        setLessons(publishedLessons.sort((a, b) => (a.lesson_number || 0) - (b.lesson_number || 0)));
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const lessonsByCourse = lessons.reduce((acc, l) => {
    if (!acc[l.course_key]) acc[l.course_key] = [];
    acc[l.course_key].push(l);
    return acc;
  }, {});

  return (
    <div className="min-h-screen" style={{ background: 'hsl(40 33% 96.5%)' }}>
      {/* Vertical rules */}
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="max-w-[120rem] mx-auto h-full relative px-8 md:px-16">
          <div className="absolute left-8 md:left-16 top-0 bottom-0 w-px" style={{ background: 'hsl(30 12% 48% / 0.08)' }} />
          <div className="absolute right-8 md:right-16 top-0 bottom-0 w-px" style={{ background: 'hsl(30 12% 48% / 0.08)' }} />
        </div>
      </div>

      {/* Inset frame */}
      <div className="fixed inset-3 md:inset-6 border pointer-events-none z-10" style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }} aria-hidden="true" />

      <div className="relative z-[1] px-6 md:px-16 py-12 md:py-20">
        <div className="mb-16">
          <p className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: 'hsl(30 12% 48%)' }}>— The Curriculum —</p>
          <h1 className="font-display font-light leading-none" style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', color: 'hsl(0 0% 10%)', letterSpacing: '-0.02em' }}>
            Foundations
          </h1>
        </div>

        {loading ? (
          <p className="text-sm" style={{ color: 'hsl(30 12% 48%)' }}>Loading…</p>
        ) : courses.length === 0 ? (
          <p className="text-sm" style={{ color: 'hsl(30 12% 48%)' }}>No curriculum published yet.</p>
        ) : (
          <div className="space-y-16">
            {courses.map((course) => {
              const courseLessons = lessonsByCourse[course.course_key] || [];
              return (
                <section key={course.id}>
                  <div className="mb-8">
                    <h2 className="font-display text-3xl font-light mb-2" style={{ color: 'hsl(0 0% 10%)' }}>
                      {course.title_en || course.title_es}
                    </h2>
                    {course.description_en && (
                      <p className="text-sm max-w-xl" style={{ color: 'hsl(30 12% 48%)' }}>{course.description_en}</p>
                    )}
                  </div>
                  {courseLessons.length === 0 ? (
                    <p className="text-sm" style={{ color: 'hsl(30 12% 48% / 0.5)' }}>No lessons published in this course yet.</p>
                  ) : (
                    <div className="space-y-1">
                      {courseLessons.map((lesson) => (
                        <Link
                          key={lesson.id}
                          to={`/lesson/${lesson.lesson_key}`}
                          className="group flex items-center justify-between gap-4 py-5 border-b transition-colors hover:bg-secondary/20"
                          style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }}
                        >
                          <div className="flex items-center gap-6 flex-1 min-w-0">
                            <span className="font-display text-2xl font-light shrink-0" style={{ color: 'hsl(30 12% 48% / 0.5)' }}>
                              {String(lesson.lesson_number || '').padStart(2, '0')}
                            </span>
                            <div className="flex-1 min-w-0">
                              {lesson.hero_eyebrow_en && (
                                <p className="text-xs tracking-[0.2em] uppercase mb-1" style={{ color: 'hsl(30 12% 48%)' }}>{lesson.hero_eyebrow_en}</p>
                              )}
                              <h3 className="font-display text-xl font-light" style={{ color: 'hsl(0 0% 10%)' }}>
                                {lesson.title_en || lesson.title_es}
                              </h3>
                            </div>
                          </div>
                          <ArrowRight className="w-5 h-5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'hsl(30 12% 48%)' }} />
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}