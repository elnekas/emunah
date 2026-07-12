import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import Topbar from "@/components/Topbar";

export default function Home() {
  const [lessonCount, setLessonCount] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    base44.entities.LessonContent.list()
      .then((lessons) => setLessonCount(lessons.length))
      .catch(() => setLessonCount(0));
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
      <Topbar />

      {/* Hero */}
      <section className="px-6 md:px-12 pt-16 md:pt-24 pb-16">
        <div className="max-w-5xl mx-auto">
          <p
            className="text-xs uppercase mb-6"
            style={{ letterSpacing: "0.2em", color: "hsl(var(--gold))", fontWeight: 600 }}
          >
            A 20-Lesson Bilingual Curriculum
          </p>
          <h1
            className="font-display leading-[1.1] mb-6"
            style={{
              fontSize: "clamp(2.5rem, 7vw, 5rem)",
              fontWeight: 300,
              color: "hsl(var(--ink))",
              letterSpacing: "-0.02em",
            }}
          >
            Emunah
            <br />
            <span style={{ color: "hsl(var(--gold))", fontStyle: "italic" }}>
              The Sanctuary Within
            </span>
          </h1>
          <p
            className="font-display text-xl md:text-2xl mb-10 max-w-2xl"
            style={{ color: "hsl(var(--ink-soft))", fontStyle: "italic", lineHeight: 1.4 }}
          >
            Rebuilt from 39 original shiurim into a traceable bilingual curriculum —
            the foundational relationship you already know most intimately of all.
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link
              to="/curriculum"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all"
              style={{
                background: "hsl(var(--ink))",
                color: "hsl(var(--bg))",
              }}
            >
              Enter the Curriculum
            </Link>
            <Link
              to="/lesson/A01"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all border"
              style={{
                borderColor: "hsl(var(--gold-b))",
                color: "hsl(var(--gold))",
                background: "hsl(var(--gold-dim))",
              }}
            >
              Begin Lesson 1
            </Link>
          </div>
        </div>
      </section>

      {/* Three pillars */}
      <section className="px-6 md:px-12 py-16" style={{ borderTop: "1px solid hsl(var(--border))" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { num: "39", label: "Original Shiurim", desc: "Real source recordings, traceable to every teaching point." },
            { num: "1,070", label: "Source Chunks", desc: "Atomic excerpts mapped to lessons — the provenance layer." },
            { num: "176", label: "Teaching Beats", desc: "Planned beats ensuring complete coverage of each concept." },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-4xl font-light mb-2" style={{ color: "hsl(var(--gold))" }}>
                {stat.num}
              </p>
              <p className="text-sm font-semibold mb-1" style={{ color: "hsl(var(--ink))" }}>
                {stat.label}
              </p>
              <p className="text-xs" style={{ color: "hsl(var(--ink-muted))", lineHeight: 1.5 }}>
                {stat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 md:px-12 py-12" style={{ borderTop: "1px solid hsl(var(--border))" }}>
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