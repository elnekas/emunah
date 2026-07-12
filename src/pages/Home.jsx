import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import TerraFrame from "@/components/TerraFrame";

export default function Home() {
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 1000], [0, -100]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="emunah-shell relative overflow-x-hidden">
      <TerraFrame />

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
            className={`emunah-display-xl transition-all duration-[1.8s] ease-out ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            EMU
          </h1>
        </div>

        {/* Center void */}
        <div className="flex-1 flex items-center justify-center relative z-[2]">
          <div
            className={`w-px transition-all duration-[2.4s] ease-out ${
              mounted ? "h-24 md:h-40 opacity-100" : "h-0 opacity-0"
            }`}
            style={{ background: "hsl(var(--accent) / 0.3)" }}
            aria-hidden="true"
          />
        </div>

        {/* NAH — bottom right */}
        <div className="relative z-[2] text-right">
          <span
            className={`emunah-display-xl inline-block transition-all duration-[1.8s] ease-out delay-300 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"
            }`}
            aria-hidden="true"
          >
            NAH
          </span>
        </div>

        {/* Scroll indicator */}
        <div
          className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-all duration-[2s] delay-[1.5s] ${
            mounted ? "opacity-40" : "opacity-0"
          }`}
        >
          <span className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground">
            Scroll
          </span>
          <div className="w-px h-8 relative overflow-hidden">
            <div
              className="w-full h-full animate-pulse"
              style={{ background: "hsl(var(--accent) / 0.4)" }}
            />
          </div>
        </div>
      </section>

      {/* Spacer — The Breath */}
      <section className="relative z-[1] min-h-[50vh] flex items-center justify-center px-6 md:px-16">
        <p className="font-body text-center max-w-lg text-muted-foreground" style={{ fontSize: "0.875rem", letterSpacing: "0.15em" }}>
          — FOUNDATIONAL TRUST —
        </p>
      </section>

      {/* Bottom rule */}
      <div className="relative z-[1] px-6 md:px-16 pb-12">
        <div className="emunah-divider" />
        <div className="mt-8 flex justify-between items-center">
          <span className="font-body text-xs tracking-[0.2em] uppercase text-muted-foreground" style={{ opacity: 0.5 }}>
            Emunah
          </span>
          <span className="font-body text-xs text-muted-foreground" style={{ opacity: 0.4 }}>
            © {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </div>
  );
}