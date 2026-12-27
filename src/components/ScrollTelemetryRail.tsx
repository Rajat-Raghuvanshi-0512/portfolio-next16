"use client";

import { useEffect, useState } from "react";
import { soundEngine } from "@/lib/sound";

const WAYPOINTS = [
  { id: "home", code: "00", label: "HOME" },
  { id: "about", code: "01", label: "ABOUT" },
  { id: "work", code: "02", label: "WORK" },
  { id: "projects", code: "03", label: "PROJECTS" },
  { id: "testimonials", code: "04", label: "REVIEWS" },
  { id: "contact", code: "05", label: "CONTACT" },
];

export function ScrollTelemetryRail() {
  const [activeId, setActiveId] = useState("home");
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const sections = WAYPOINTS.map((w) => document.getElementById(w.id)).filter(
      Boolean
    ) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));

    const handleScroll = () => {
      const max =
        document.documentElement.scrollHeight - window.innerHeight || 1;
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
      setScrollPct(pct);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const jumpTo = (id: string) => {
    soundEngine.playClick();
    const el = document.getElementById(id);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  const isVisible = scrollPct > 4;

  return (
    <aside
      aria-label="Scroll section waypoints"
      aria-hidden={!isVisible}
      className={`fixed left-5 top-1/2 -translate-y-1/2 z-80 hidden xl:flex flex-col items-center gap-3 select-none transition-opacity duration-300 ${
        isVisible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        aria-hidden="true"
        className="font-mono text-[10px] tracking-widest text-cyan-400/75"
      >
        {String(scrollPct).padStart(2, "0")}%
      </div>

      <div className="relative flex flex-col items-center gap-3.5 py-2">
        {/* Background Rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 bottom-2 w-px bg-white/10"
        />
        {/* Dynamic Laser Fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 w-px bg-linear-to-b from-cyan-400 to-violet-500 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all duration-150"
          style={{ height: `calc((100% - 16px) * ${scrollPct / 100})` }}
        />

        {WAYPOINTS.map((wp) => {
          const active = activeId === wp.id;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => jumpTo(wp.id)}
              aria-label={`Jump to ${wp.label}`}
              aria-current={active ? "location" : undefined}
              className="group relative flex items-center p-2 -m-2 rounded-full"
            >
              <span
                aria-hidden="true"
                className={`relative z-10 block rounded-full transition-all duration-300 ${
                  active
                    ? "h-2.5 w-2.5 bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.95)] ring-4 ring-cyan-400/20"
                    : "h-1.5 w-1.5 bg-slate-600 group-hover:bg-cyan-300/80 group-hover:scale-125"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-7 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[10px] tracking-widest transition-all duration-200 ${
                  active
                    ? "opacity-100 translate-x-0 text-cyan-200 bg-cyan-500/10 border border-cyan-400/25"
                    : "opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 text-slate-300 bg-black/70 border border-white/10"
                }`}
              >
                {wp.code} {"//"} {wp.label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
