import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import Topbar from "@/components/Topbar";
import { CURRICULUM_UNITS, LESSON_LABELS, CURRICULUM_STATS } from "@/data/curriculum";

const HERO_IMAGE = "https://media.base44.com/images/public/69b7ce97ba10383cab6b7215/5a6e5b721_generated_image.png";
const UNIT_ART = [
  "https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/679e1c675_generated_image.png",
  "https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/4b469d31b_generated_image.png",
  "https://media.base44.com/images/public/6a538c6ad7d66ed159a69707/41a20fe18_generated_image.png",
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("overview");
  const [apiLessons, setApiLessons] = useState([]);
  const [sources, setSources] = useState([]);
  const [loadingSources, setLoadingSources] = useState(false);

  useEffect(() => {
    base44.entities.LessonContent.list()
      .then(setApiLessons)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab !== "sources") return;
    setLoadingSources(true);
    base44.entities.SourceTranscript.list()
      .then(setSources)
      .catch(() => {})
      .finally(() => setLoadingSources(false));
  }, [activeTab]);

  const lessonByKey = {};
  apiLessons.forEach((l) => {
    if (l.lesson_number) lessonByKey[l.lesson_number] = l;
  });

  return (
    <div className="min-h-screen" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
      <Topbar />

      {/* Editorial Hero */}
      <div className="cur-header">
        <div className="cur-header-text">
          <h1 className="cur-header-title">The Architecture<br />of <em>Emunah</em></h1>
          <div className="cur-header-eyebrow">Complete Curriculum | Rabbi Daniel Elnecave | Jerusalem</div>
          <div className="cur-stats">
            {[...CURRICULUM_STATS, { num: "39", label: "Sources" }].map((s, index) => (
              <div key={`${s.label}-${index}`} className="cur-stat">
                <div className="cur-stat-num">{s.num}</div>
                <div className="cur-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="cur-hero-art">
          <img src={HERO_IMAGE} alt="Architecture of Emunah" />
        </div>
      </div>

      {/* Tab Navigation */}
      <nav className="cur-nav">
        <button
          className={`cur-tab ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Units Overview
        </button>
        <button
          className={`cur-tab ${activeTab === "lessons" ? "active" : ""}`}
          onClick={() => setActiveTab("lessons")}
        >
          All Lessons
        </button>
        <button
          className={`cur-tab ${activeTab === "sources" ? "active" : ""}`}
          onClick={() => setActiveTab("sources")}
        >
          Source Library
        </button>
      </nav>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="cur-main">
          <div>
            <h2 className="sec-heading">Course Architecture</h2>
            <div className="sec-sub">9 thematic units building from epistemological foundations to practical daily Emunah — click any unit to explore its lessons</div>
          </div>
          <div className="units-grid">
            {CURRICULUM_UNITS.slice(0, 3).map((unit, index) => (
              <Link
                key={unit.num}
                to="/curriculum"
                className="unit-card"
                style={{ backgroundImage: `linear-gradient(90deg, rgba(249,246,240,.98) 0%, rgba(249,246,240,.88) 44%, rgba(249,246,240,.2) 100%), url(${UNIT_ART[index]})` }}
              >
                <div className="unit-card-header">
                  <div className="unit-color-bar" style={{ background: unit.color }} />
                  <div>
                    <div className="unit-number">Unit {unit.num}</div>
                    <div className="unit-title">{unit.title}</div>
                  </div>
                </div>
                <div className="unit-card-body">
                  <div className="unit-desc">{unit.description}</div>
                  <div className="unit-meta">
                    <div className="unit-count"><strong>{unit.lessons.length}</strong> lessons</div>
                    <span className="badge-draft">Draft</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Syllabus */}
          <div className="syl-header">
            <div className="gallery-kicker">Modular Content Wall</div>
            <h2 className="gallery-title">Syllabus at a Glance</h2>
            <div className="sec-sub">All 22 lessons across 9 units on a single page — from foundations to daily practice.</div>
          </div>
          <div className="syllabus">
            {CURRICULUM_UNITS.map((unit) => (
              <div key={unit.num} className="syl-unit">
                <div className="syl-unit-head">
                  <span className="syl-bar" style={{ background: unit.color }} />
                  <span className="syl-unit-label">Unit {unit.num}</span>
                  <span className="syl-unit-title">{unit.title}</span>
                  <span className="syl-unit-count">{unit.lessons.length} lessons</span>
                </div>
                <div className="syl-lessons">
                  {unit.lessons.map((lesson) => (
                    <Link key={lesson.n} to={`/lesson/${lessonKeyFor(lesson.n, lessonByKey)}`} className="syl-row">
                      <span className="syl-n">{lesson.n}</span>
                      <span className="syl-t">
                        {lesson.title}
                        <span className="syl-q">"{lesson.question}"</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "lessons" && (
        <div className="cur-main">
          {CURRICULUM_UNITS.map((unit) => (
            <div key={unit.num} className="unit-section">
              <div className="unit-section-header">
                <div className="unit-dot" style={{ background: unit.color }} />
                <div className="unit-section-title">Unit {unit.num}: {unit.title}</div>
                <div className="unit-section-count">{unit.lessons.length} lessons</div>
              </div>
              <div className="lessons-list">
                {unit.lessons.map((lesson) => (
                  <Link key={lesson.n} to={`/lesson/${lessonKeyFor(lesson.n, lessonByKey)}`} className="lesson-row">
                    <div className="lesson-num-badge" style={{ background: unit.color }}>{lesson.n}</div>
                    <div className="lesson-body">
                      <div className="lesson-row-title">{lesson.title}</div>
                      <div className="lesson-row-question">"{lesson.question}"</div>
                    </div>
                    <div className="lesson-meta">
                      <div className="lesson-duration">⏱ {lesson.duration}</div>
                      <span className="lesson-ig-btn">✦ Infographic</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "sources" && (
        <div className="cur-main">
          <div>
            <h2 className="sec-heading">Source Library</h2>
            <div className="sec-sub">
              {sources.length > 0
                ? `${sources.length} source recordings — every audio source, renamed and linked`
                : "Source recordings will appear here once imported"}
            </div>
          </div>
          {loadingSources ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 rounded-full animate-spin"
                style={{ borderColor: "hsl(var(--border))", borderTopColor: "hsl(var(--gold))" }} />
            </div>
          ) : sources.length > 0 ? (
            <div className="source-grid">
              {sources.map((src) => (
                <div key={src.id} className="source-card">
                  <div className="source-card-title">
                    <span className="src-tag">{src.transcript_key || "Source"}</span>
                    {src.date || "Untitled"}
                  </div>
                  {src.source_label_private && (
                    <div className="source-meta">{src.source_label_private}</div>
                  )}
                  {src.audio_source_id && (
                    <a className="source-listen" href={src.audio_source_id} target="_blank" rel="noopener">
                      ▶ Listen
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="source-grid">
              <div className="source-card" style={{ textAlign: "center", padding: "40px 20px" }}>
                <div className="source-card-title" style={{ marginBottom: "8px" }}>No sources imported yet</div>
                <div className="sec-sub">Source recordings will appear here after the import process completes.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="px-6 md:px-12 py-8" style={{ borderTop: "1px solid hsl(var(--border))" }}>
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <span className="font-display text-lg" style={{ color: "hsl(var(--ink))" }}>Emunah</span>
          <span className="text-xs" style={{ color: "hsl(var(--ink-muted))" }}>
            © {new Date().getFullYear()} · Jerusalem
          </span>
        </div>
      </footer>
    </div>
  );
}

function lessonKeyFor(num, lessonByKey) {
  const apiLesson = lessonByKey[num];
  if (apiLesson && apiLesson.lesson_key) return apiLesson.lesson_key;
  return `L${String(num).padStart(2, "0")}`;
}