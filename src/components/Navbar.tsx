"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Command, Menu, Volume2, VolumeX, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CommandPalette } from "./CommandPalette";
import { soundEngine } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "testimonials", label: "Reviews" },
  { id: "contact", label: "Contact" },
];

export function Navbar() {
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState("home");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(setSoundOn);
  }, []);

  // Scroll progress bar animation
  useGSAP(() => {
    if (!progressRef.current) return;

    gsap.to(progressRef.current, {
      scaleX: 1,
      transformOrigin: "left",
      ease: "none",
      scrollTrigger: {
        start: "top top",
        end: "max",
        scrub: 0.3,
      },
    });
  });

  // Track active section
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter(Boolean) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (id: string) => {
    soundEngine.playClick();
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <>
      {/* Top Progress Beam */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-white/5 z-100">
        <div
          ref={progressRef}
          className="h-full bg-linear-to-r from-cyan-400 via-violet-400 to-blue-500 origin-left scale-x-0 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
        />
      </div>

      {/* Floating Glassmorphic HUD Navbar */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-90 w-[calc(100%-1.5rem)] max-w-4xl">
        <nav
          aria-label="Primary Navigation"
          className="glass-hud rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4"
        >
          {/* Brand Monogram */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("home");
            }}
            aria-label="Rajat Raghuvanshi - Back to top"
            className="flex items-center gap-2.5 text-left group rounded-lg"
          >
            <div
              aria-hidden="true"
              className="relative flex h-8 px-1.5 items-center justify-center rounded-lg bg-[#050816]/80 border border-cyan-400/25 group-hover:border-cyan-300/60 transition-colors shadow-[0_0_16px_rgba(34,211,238,0.12)]"
            >
              <BrandLogo className="h-[18px] w-auto" />
            </div>
            <span className="hidden sm:inline font-mono text-xs tracking-widest text-slate-300 group-hover:text-white transition-colors">
              RAJAT<span className="text-cyan-400">.DEV</span>
            </span>
          </a>

          {/* Desktop Nav Links */}
          <ul className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={`inline-block relative px-3.5 py-1.5 rounded-xl text-xs font-medium tracking-wide transition-all duration-200 ${
                      isActive
                        ? "text-cyan-200 bg-cyan-400/12 border border-cyan-400/25 shadow-[0_0_20px_rgba(34,211,238,0.12)]"
                        : "text-slate-400 hover:text-white border border-transparent hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right Controls: SFX Toggle + Cmd+K + Mobile Menu */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => soundEngine.toggle()}
              aria-label={soundOn ? "Mute sci-fi audio" : "Enable sci-fi audio"}
              aria-pressed={soundOn}
              data-cursor={soundOn ? "SFX ON" : "SFX OFF"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] transition-all ${
                soundOn
                  ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                  : "bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/20"
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{soundOn ? "SFX" : "MUTE"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPaletteOpen(true);
              }}
              aria-label="Open command palette"
              aria-haspopup="dialog"
              data-cursor="CMD"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/35 px-3 py-1.5 font-mono text-xs text-slate-300 hover:text-cyan-200 transition-all"
            >
              <Command className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span>K</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              className="md:hidden inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 p-1.5 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="md:hidden mt-2 glass-hud rounded-2xl p-2 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  aria-current={isActive ? "location" : undefined}
                  className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-cyan-400/15 text-cyan-200 border border-cyan-400/25"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
