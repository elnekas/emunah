import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function Home() {
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 1000], [0, -100]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: "hsl(40 33% 96.5%)" }}>
      {/* Vertical ruling lines */}
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="max-w-[120rem] mx-auto h-full relative px-8 md:px-16">
          <div className="absolute left-8 md:left-16 top-0 bottom-0 w-px" style={{ background: "hsl(30 12% 48% / 0.08)" }} />
          <div className="absolute left-1/4 top-0 bottom-0 w-px hidden md:block" style={{ background: "hsl(30 12% 48% / 0.05)" }} />
          <div className="absolute left-1/2 top-0 bottom-0 w-px" style={{ background: "hsl(30 12% 48% / 0.08)" }} />
          <div className="absolute left-3/4 top-0 bottom-0 w-px hidden md:block" style={{ background: "hsl(30 12% 48% / 0.05)" }} />
          <div className="absolute right-8 md:right-16 top-0 bottom-0 w-px" style={{ background: "hsl(30 12% 48% / 0.08)" }} />
        </div>
      </div>

      {/* Inset frame / Digital Mat */}
      <div className="fixed inset-3 md:inset-6 border pointer-events-none z-10" style={{ borderColor: "hsl(30 12% 48% / 0.1)" }} aria-hidden="true" />

      {/* Hero — The Grand Threshold */}
      <section className="relative z-[1] h-screen flex flex-col justify-between px-6 md:px-16 py-8 md:py-12 overflow-hidden">
        <motion.div
          style={{ y: parallaxY }}
          className="absolute inset-0 z-0"
          aria-hidden="true"
        />

        {/* EMU — top left */}
        <div className="relative z-[2]">
          <h1
            className={`font-display font-light tracking-tight leading-none transition-all duration-[1.8s] ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{
              fontSize: "clamp(4rem, 15vw, 10rem)",
              color: "hsl(0 0% 10%)",
              letterSpacing: "-0.03em",
            }}
          >
            EMU
          </h1>
        </div>

        {/* Center void — where content will materialize */}
        <div className="flex-1 flex items-center justify-center relative z-[2]">
          <div
            className={`w-px transition-all duration-[2.4s] ease-out ${
              mounted ? "h-24 md:h-40 opacity-100" : "h-0 opacity-0"
            }`}
            style={{ background: "hsl(30 12% 48% / 0.3)" }}
            aria-hidden="true"
          />
        </div>

        {/* NAH — bottom right */}
        <div className="relative z-[2] text-right">
          <span
            className={`font-display font-light tracking-tight leading-none inline-block transition-all duration-[1.8s] ease-out delay-300 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"
            }`}
            style={{
              fontSize: "clamp(4rem, 15vw, 10rem)",
              color: "hsl(0 0% 10%)",
              letterSpacing: "-0.03em",
            }}
            aria-hidden="true"
          >
            NAH
          </span>
        </div>

        {/* Subtle scroll indicator */}
        <div
          className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-all duration-[2s] delay-[1.5s] ${
            mounted ? "opacity-40" : "opacity-0"
          }`}
        >
          <span className="font-body text-xs tracking-[0.3em] uppercase" style={{ color: "hsl(30 12% 48%)" }}>
            Scroll
          </span>
          <div className="w-px h-8 relative overflow-hidden">
            <div
              className="w-full h-full animate-pulse"
              style={{ background: "hsl(30 12% 48% / 0.4)" }}
            />
          </div>
        </div>
      </section>

      {/* Spacer — The Breath */}
      <section className="relative z-[1] min-h-[50vh] flex items-center justify-center px-6 md:px-16">
        <p
          className="font-body text-center max-w-lg tracking-wide"
          style={{ color: "hsl(30 12% 48%)", fontSize: "0.875rem", letterSpacing: "0.15em" }}
        >
          — FOUNDATIONAL TRUST —
        </p>
      </section>

      {/* Bottom rule */}
      <div className="relative z-[1] px-6 md:px-16 pb-12">
        <div className="w-full h-px" style={{ background: "hsl(30 12% 48% / 0.15)" }} />
        <div className="mt-8 flex justify-between items-center">
          <span className="font-body text-xs tracking-[0.2em] uppercase" style={{ color: "hsl(30 12% 48% / 0.5)" }}>
            Emunah
          </span>
          <span className="font-body text-xs" style={{ color: "hsl(30 12% 48% / 0.4)" }}>
            © {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </div>
  );
}