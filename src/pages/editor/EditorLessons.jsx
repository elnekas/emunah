import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/StatusBadge';
import { ArrowRight } from 'lucide-react';

export default function EditorLessons() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const all = await base44.entities.LessonContent.list();
        setLessons(all.sort((a, b) => (a.lesson_number || 0) - (b.lesson_number || 0)));
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchLessons();
  }, []);

  if (loading) return <div className="p-8 text-muted-foreground">Loading lessons…</div>;
  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  return (
    <div className="p-8">
      <h1 className="font-display text-3xl font-light mb-2" style={{ color: 'hsl(0 0% 10%)' }}>Lessons</h1>
      <p className="text-sm mb-8" style={{ color: 'hsl(30 12% 48%)' }}>{lessons.length} lesson(s) in the editorial pipeline</p>

      {lessons.length === 0 ? (
        <p className="text-muted-foreground text-sm">No lessons imported yet. Use the Import screen to add corpus data.</p>
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson) => (
            <Link
              key={lesson.id}
              to={`/editor/lessons/${lesson.lesson_key}`}
              className="block border rounded-sm p-5 hover:bg-secondary/30 transition-colors"
              style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs tracking-[0.15em] uppercase" style={{ color: 'hsl(30 12% 48%)' }}>
                      Lesson {lesson.lesson_number || '—'}
                    </span>
                    <span className="text-xs font-mono" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>{lesson.lesson_key}</span>
                  </div>
                  <h3 className="font-display text-xl font-light" style={{ color: 'hsl(0 0% 10%)' }}>
                    {lesson.title_en || lesson.title_es || 'Untitled'}
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <StatusBadge value={lesson.coverage_status} label="Coverage" />
                    <StatusBadge value={lesson.editorial_status} label="Editorial" />
                    <StatusBadge value={lesson.prose_status} label="Prose" />
                    <StatusBadge value={lesson.infographic_status} label="Infographic" />
                    <StatusBadge value={lesson.teacher_notes_status} label="Teacher Notes" />
                    <StatusBadge value={lesson.translation_status} label="Translation" />
                    <StatusBadge value={lesson.publication_status} label="Publication" />
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0 mt-1" style={{ color: 'hsl(30 12% 48%)' }} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}