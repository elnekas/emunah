import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowRight } from 'lucide-react';
import TerraFrame from '@/components/TerraFrame';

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
    <div className="emunah-shell">
      <TerraFrame />

      <div className="relative z-[1] px-6 md:px-16 py-12 md:py-20">
        <div className="mb-16">
          <p className="emunah-eyebrow mb-4">— The Curriculum —</p>
          <h1 className="emunah-display-lg">Foundations</h1>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : courses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No curriculum published yet.</p>
        ) : (
          <div className="space-y-16">
            {courses.map((course) => {
              const courseLessons = lessonsByCourse[course.course_key] || [];
              return (
                <section key={course.id}>
                  <div className="mb-8">
                    <h2 className="font-display text-3xl font-light text-foreground mb-2">
                      {course.title_en || course.title_es}
                    </h2>
                    {course.description_en && (
                      <p className="text-sm max-w-xl text-muted-foreground">{course.description_en}</p>
                    )}
                  </div>
                  {courseLessons.length === 0 ? (
                    <p className="text-sm text-muted-foreground" style={{ opacity: 0.5 }}>No lessons published in this course yet.</p>
                  ) : (
                    <div className="space-y-1">
                      {courseLessons.map((lesson) => (
                        <Link
                          key={lesson.id}
                          to={`/lesson/${lesson.lesson_key}`}
                          className="group flex items-center justify-between gap-4 py-5 border-b border-border transition-colors hover:bg-secondary/20"
                        >
                          <div className="flex items-center gap-6 flex-1 min-w-0">
                            <span className="font-display text-2xl font-light shrink-0 text-muted-foreground" style={{ opacity: 0.5 }}>
                              {String(lesson.lesson_number || '').padStart(2, '0')}
                            </span>
                            <div className="flex-1 min-w-0">
                              {lesson.hero_eyebrow_en && (
                                <p className="emunah-eyebrow-tight mb-1">{lesson.hero_eyebrow_en}</p>
                              )}
                              <h3 className="font-display text-xl font-light text-foreground">
                                {lesson.title_en || lesson.title_es}
                              </h3>
                            </div>
                          </div>
                          <ArrowRight className="w-5 h-5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground" />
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