import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import Topbar from '@/components/Topbar';

const PRIMARY_COURSE_KEY = 'emunah-main';

export default function Curriculum() {
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allCourses, allLessons] = await Promise.all([
          base44.entities.Course.filter({ course_key: PRIMARY_COURSE_KEY }),
          base44.entities.LessonContent.filter({ course_key: PRIMARY_COURSE_KEY }),
        ]);
        const course = allCourses[0];
        const numberedLessons = allLessons
          .filter((lesson) => lesson.lesson_number >= 1 && lesson.lesson_number <= (course?.lesson_count || 20))
          .sort((a, b) => a.lesson_number - b.lesson_number);
        setCourses(course ? [course] : []);
        setLessons(numberedLessons);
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
    <div className="min-h-screen" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
      <Topbar />

      <div className="px-6 md:px-12 py-12 md:py-16">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12">
            <p className="text-xs uppercase mb-3" style={{ letterSpacing: "0.2em", color: "hsl(var(--gold))", fontWeight: 600 }}>
              The Curriculum
            </p>
            <h1 className="font-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 300, color: "hsl(var(--ink))", letterSpacing: "-0.02em" }}>
              {courses[0]?.title_en || 'Emunah Curriculum'}
            </h1>
          </div>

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
                const courseLessons = lessonsByCourse[course.course_key] || [];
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
                                {lesson.lesson_number || idx + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="lesson-row-title">
                                  {lesson.title_en || lesson.title_es || `Lesson ${lesson.lesson_number}`}
                                </div>
                                {lesson.core_question_en && <div className="lesson-row-question">{lesson.core_question_en}</div>}
                              </div>
                            </>
                          );
                          return isPublished ? (
                            <Link key={lesson.id} to={`/lesson/${lesson.lesson_key}`} className="lesson-row">{content}</Link>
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