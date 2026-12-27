"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Command, FileText, Orbit, Sparkles, Zap } from "lucide-react";
import { ScrollIndicator } from "./ScrollIndicator";
import { Button } from "./ui/button";
import { HeroCanvas, type HeroPhysicsMode } from "./HeroCanvas";
import { ScrambleText } from "./ScrambleText";
import { soundEngine } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [istTime, setIstTime] = useState<string>("");
  const [physicsMode, setPhysicsMode] = useState<HeroPhysicsMode>("constellation");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setIstTime(
        now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      if (!heroRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Parallax effect on background overlay
        gsap.to(overlayRef.current, {
          opacity: 0.3,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        // Fade out content as you scroll
        [
          badgeRef.current,
          titleRef.current,
          subtitleRef.current,
          ctaRef.current,
          descriptionRef.current,
        ].forEach((element) => {
          if (element) {
            gsap.to(element, {
              opacity: 0,
              y: -50,
              ease: "none",
              scrollTrigger: {
                trigger: heroRef.current,
                start: "top top",
                end: "bottom top",
                scrub: 1,
              },
            });
          }
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // Initial entrance animations
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const titleChars = titleRef.current?.querySelectorAll(".char");
        const entranceTl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (badgeRef.current) {
          entranceTl.from(badgeRef.current, {
            opacity: 0,
            y: -20,
            duration: 0.6,
          });
        }

        if (titleChars && titleChars.length > 0) {
          entranceTl.from(
            titleChars,
            {
              opacity: 0,
              y: 100,
              rotateX: -90,
              stagger: 0.03,
              duration: 1,
            },
            "-=0.3"
          );
        }

        if (subtitleRef.current) {
          entranceTl.from(
            subtitleRef.current,
            {
              opacity: 0,
              y: 30,
              duration: 0.8,
            },
            "-=0.5"
          );
        }

        if (descriptionRef.current) {
          entranceTl.from(
            descriptionRef.current,
            {
              opacity: 0,
              y: 30,
              duration: 0.6,
            },
            "-=0.4"
          );
        }

        if (ctaRef.current) {
          entranceTl.from(
            ctaRef.current,
            {
              opacity: 0,
              scale: 0.9,
              duration: 0.8,
            },
            "-=0.3"
          );
        }
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  const splitText = (text: string, isGradient = false) => {
    return text.split("").map((char, index) => (
      <span
        key={index}
        className={`char inline-block ${isGradient ? "gradient-char" : ""}`}
        style={{
          display: "inline-block",
          ...(isGradient && {
            background:
              "linear-gradient(120deg, #67e8f9 0%, #818cf8 48%, #c084fc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }),
        }}
      >
        {char === " " ? "\u00A0" : char}
      </span>
    ));
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#030308]"
    >
      {/* Obsidian Futuristic Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#0f172a_0%,#030308_65%)]">
        {/* Interactive Physics Playground Canvas */}
        <HeroCanvas mode={physicsMode} />

        {/* Animated depth overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-linear-to-tr from-cyan-950/20 via-violet-950/20 to-transparent pointer-events-none"
        />

        {/* Ambient luminous orbs */}
        <div className="absolute top-1/4 -left-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 -right-24 w-96 h-96 bg-violet-600/15 rounded-full blur-[120px] pointer-events-none" />

        {/* Subtle scanline sweep */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-cyan-400/25 to-transparent animate-scanline" />

        {/* Film grain texture */}
        <div className="film-grain pointer-events-none absolute inset-0" />
      </div>

      {/* Corner HUD Telemetry & Physics Switcher (Desktop) */}
      <div className="hidden lg:flex items-center justify-between absolute bottom-8 inset-x-10 z-20 font-mono text-[11px] tracking-widest text-slate-500 uppercase">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="glass-hud inline-flex items-center gap-1 rounded-full p-1">
            {(
              [
                { id: "constellation", label: "NET", icon: Sparkles },
                { id: "warp", label: "WARP", icon: Zap },
                { id: "gravity", label: "GRAVITY", icon: Orbit },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = physicsMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    soundEngine.playClick();
                    setPhysicsMode(m.id);
                  }}
                  data-cursor={m.label}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] transition-all ${
                    active
                      ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-3 h-3" aria-hidden="true" />
                  {m.label}
                </button>
              );
            })}
          </div>
          <span className="text-slate-600 pointer-events-none">
            CLICK TO PULSE • HOLD FOR VORTEX
          </span>
        </div>
        <div className="flex items-center gap-4 pointer-events-none">
          <span>IST {istTime || "--:--:--"}</span>
          <span className="text-slate-700">|</span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Command className="w-3 h-3 text-cyan-400" />K FOR COMMANDS
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-svh items-center justify-center px-6 md:px-12 pt-12">
        <div className="max-w-5xl text-center">
          {/* HUD Status Pill */}
          <div ref={badgeRef} className="mb-6 flex justify-center">
            <div className="glass-hud inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 font-mono text-xs tracking-wider text-cyan-200/90">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>SYSTEM ONLINE</span>
              <span aria-hidden="true" className="text-white/20">{"//"}</span>
              <span className="text-slate-300">AVAILABLE FOR WORK</span>
            </div>
          </div>

          {/* Main Title */}
          <h1
            ref={titleRef}
            className="mb-6 text-5xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-7xl md:text-8xl lg:text-9xl min-h-[110px] sm:min-h-[160px] md:min-h-[210px] lg:min-h-[260px]"
            style={{ perspective: "1000px" }}
          >
            <span className="sr-only">Rajat Raghuvanshi</span>
            <span
              aria-hidden="true"
              className="first-name drop-shadow-[0_0_25px_rgba(255,255,255,0.12)]"
            >
              {splitText("Rajat", false)}
            </span>
            <br aria-hidden="true" />
            <span aria-hidden="true" className="last-name">
              {splitText("Raghuvanshi", true)}
            </span>
          </h1>

          {/* Kinetic Scramble Subtitle */}
          <p
            ref={subtitleRef}
            className="mb-4 font-mono text-sm sm:text-base md:text-lg text-cyan-300/90 font-medium tracking-[0.22em] uppercase"
          >
            <ScrambleText text="Full-Stack • React Native • Web3 Engineer" />
          </p>

          {/* Description */}
          <p
            ref={descriptionRef}
            className="mb-10 text-base text-slate-400 sm:text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto"
          >
            Architecting high-performance, spatial web &amp; mobile experiences
            with 4+ years of production engineering across Full-Stack, React
            Native, and Blockchain.
          </p>

          {/* CTA Buttons */}
          <div
            ref={ctaRef}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center min-h-[56px]"
          >
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="My Resume (opens PDF in new tab)"
              data-cursor="RESUME"
              className="group w-full sm:w-auto relative px-8 py-4 bg-white text-slate-950 font-semibold text-base rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)] inline-flex items-center justify-center gap-2"
            >
              <span className="relative z-10 inline-flex items-center gap-2 tracking-wide">
                <FileText className="w-4 h-4" aria-hidden="true" />
                My Resume
              </span>
              <div className="absolute inset-0 bg-linear-to-r from-cyan-300 via-sky-300 to-violet-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </a>
            <Button
              asChild
              className="glass-hud px-8 py-4 border border-white/15 text-slate-100 font-semibold text-base rounded-xl transition-all duration-300 hover:border-cyan-400/60 hover:text-white hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(34,211,238,0.2)] tracking-wide h-full bg-white/5 hover:bg-white/10 w-full sm:w-auto"
            >
              <Link
                href="#contact"
                data-cursor="CONNECT"
                className="inline-flex items-center gap-2"
              >
                Get In Touch
                <ArrowUpRight className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Mobile Physics Mode Switcher */}
          <div className="mt-6 flex lg:hidden justify-center">
            <div className="glass-hud inline-flex items-center gap-1 rounded-full p-1 font-mono">
              {(
                [
                  { id: "constellation", label: "NET", icon: Sparkles },
                  { id: "warp", label: "WARP", icon: Zap },
                  { id: "gravity", label: "GRAVITY", icon: Orbit },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = physicsMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      soundEngine.playClick();
                      setPhysicsMode(m.id);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] transition-all ${
                      active
                        ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                        : "text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <Icon className="w-3 h-3" aria-hidden="true" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <ScrollIndicator />
    </section>
  );
}
