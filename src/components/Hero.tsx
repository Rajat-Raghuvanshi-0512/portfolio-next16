"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, FileText } from "lucide-react";
import { HeroCanvas } from "./HeroCanvas";
import { ScrollIndicator } from "./ScrollIndicator";
import { soundEngine } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const backdropTextRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const rimGlowRef = useRef<HTMLDivElement>(null);
  const leftClusterRef = useRef<HTMLDivElement>(null);
  const rightClusterRef = useRef<HTMLDivElement>(null);

  // Scroll parallax + subtle 3D mouse depth & cursor-reactive rim light
  useGSAP(
    () => {
      if (!heroRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (backdropTextRef.current) {
          gsap.to(backdropTextRef.current, {
            y: -60,
            opacity: 0.2,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        if (portraitRef.current) {
          gsap.to(portraitRef.current, {
            y: -24,
            scale: 1.03,
            ease: "none",
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        [leftClusterRef.current, rightClusterRef.current].forEach((el) => {
          if (el) {
            gsap.to(el, {
              opacity: 0,
              y: -36,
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

        const xBack = backdropTextRef.current
          ? gsap.quickTo(backdropTextRef.current, "x", {
              duration: 0.9,
              ease: "power3.out",
            })
          : null;
        const xPortrait = portraitRef.current
          ? gsap.quickTo(portraitRef.current, "x", {
              duration: 0.75,
              ease: "power3.out",
            })
          : null;
        const xRim = rimGlowRef.current
          ? gsap.quickTo(rimGlowRef.current, "x", {
              duration: 1.1,
              ease: "power2.out",
            })
          : null;
        const yRim = rimGlowRef.current
          ? gsap.quickTo(rimGlowRef.current, "y", {
              duration: 1.1,
              ease: "power2.out",
            })
          : null;

        const handleMouseMove = (e: MouseEvent) => {
          if (window.innerWidth < 1024) return;
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          xBack?.(-nx * 16);
          xPortrait?.(nx * 8);
          xRim?.(nx * 46);
          yRim?.(ny * 28);
        };

        window.addEventListener("mousemove", handleMouseMove, { passive: true });
        return () => window.removeEventListener("mousemove", handleMouseMove);
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // Smooth staggered entrance
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        if (backdropTextRef.current) {
          tl.from(backdropTextRef.current, {
            opacity: 0,
            y: 26,
            scale: 0.97,
            duration: 0.85,
          });
        }
        if (portraitRef.current) {
          tl.from(
            portraitRef.current,
            { opacity: 0, y: 42, scale: 0.98, duration: 0.95 },
            "-=0.6"
          );
        }
        if (leftClusterRef.current) {
          tl.from(
            leftClusterRef.current,
            { opacity: 0, x: -24, duration: 0.7 },
            "-=0.55"
          );
        }
        if (rightClusterRef.current) {
          tl.from(
            rightClusterRef.current,
            { opacity: 0, x: 24, duration: 0.7 },
            "-=0.6"
          );
        }
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  const jumpToProjects = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    soundEngine.playClick();
    const el = document.getElementById("projects");
    if (el) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-svh lg:h-svh lg:min-h-[760px] lg:max-h-[1080px] w-full overflow-hidden bg-[#030308]"
    >
      <h1 className="sr-only">
        Rajat Raghuvanshi — AI-Powered Software Engineer
      </h1>

      {/* =========================================
          ATMOSPHERIC OBSIDIAN + CYAN/VIOLET STAGE
          ========================================= */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_22%,#0b152a_0%,#050712_48%,#030308_100%)]">
        {/* Subtle Interactive Constellation Canvas */}
        <div className="absolute inset-0 opacity-45">
          <HeroCanvas mode="constellation" />
        </div>

        {/* Left cyan ambient atmospheric bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[12%] left-[5%] w-[34rem] h-[34rem] rounded-full bg-cyan-500/14 blur-[150px]"
        />
        {/* Right indigo-violet ambient atmospheric bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] right-[5%] w-[34rem] h-[34rem] rounded-full bg-violet-600/14 blur-[150px]"
        />

        {/* Film grain texture */}
        <div className="film-grain pointer-events-none absolute inset-0" />
      </div>

      {/* Full-Viewport-Width Seamless Obsidian Floor Vignette (spans 100vw on 24"+ monitors) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-[28%] z-[25] bg-linear-to-t from-[#030308] via-[#030308]/80 to-transparent"
      />

      {/* =========================================
          DESKTOP HERO (lg+)
          ========================================= */}
      <div className="relative hidden lg:block h-full w-full max-w-[1440px] mx-auto px-10 xl:px-14">
        {/* LAYER 1: Single Monumental "AI ENGINEER" Behind Portrait */}
        <div
          ref={backdropTextRef}
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-10 xl:inset-x-14 top-[14%] xl:top-[13%] z-10 flex justify-center"
        >
          <div
            className="font-editorial w-full text-center uppercase leading-[0.82] tracking-[0.015em] text-[clamp(10.5rem,21vw,19.5rem)] origin-top scale-y-[1.24] whitespace-nowrap"
            style={{
              background:
                "linear-gradient(180deg, rgba(224, 247, 255, 0.96) 0%, rgba(103, 232, 249, 0.85) 28%, rgba(129, 140, 248, 0.45) 62%, rgba(99, 102, 241, 0.12) 86%, rgba(3, 3, 8, 0) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            AI ENGINEER
          </div>
        </div>

        {/* LAYER 2: Large Centered Studio-Relit Cutout Portrait (Clean — No Text Over Image) */}
        <div
          ref={portraitRef}
          className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 z-20 flex items-end justify-center"
        >
          {/* Cursor-Reactive Studio Rim Backlight behind Head & Shoulders */}
          <div
            ref={rimGlowRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
          >
            <div className="absolute bottom-[20%] left-[37%] -translate-x-1/2 w-[380px] h-[380px] xl:w-[460px] xl:h-[460px] rounded-full bg-cyan-400/24 blur-[110px]" />
            <div className="absolute bottom-[20%] left-[63%] -translate-x-1/2 w-[380px] h-[380px] xl:w-[460px] xl:h-[460px] rounded-full bg-violet-500/22 blur-[110px]" />
          </div>

          {/* Full Unclipped Chest-Up Portrait with True Alpha Bottom + Edge Fade */}
          <div
            className="relative w-[590px] xl:w-[700px] 2xl:w-[760px] aspect-square"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 0%, black 72%, rgba(0,0,0,0.45) 89%, transparent 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              maskComposite: "intersect",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 72%, rgba(0,0,0,0.45) 89%, transparent 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              WebkitMaskComposite: "source-in",
            }}
          >
            <Image
              src="/me-cutout.webp"
              alt="Rajat Raghuvanshi, AI-Powered Software Engineer"
              width={1024}
              height={1024}
              priority
              unoptimized
              className="w-full h-full object-contain object-bottom"
            />
          </div>
        </div>

        {/* LAYER 3A: Left Founder / Engineer Identity Lockup */}
        <div
          ref={leftClusterRef}
          className="absolute left-10 xl:left-14 bottom-[10%] xl:bottom-[11%] z-30 max-w-[350px] xl:max-w-[390px]"
        >
          {/* Status Pill */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#070b1a]/80 backdrop-blur-md border border-white/10 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-slate-200 uppercase">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Available for work</span>
          </div>

          {/* Sharp Geometric Name */}
          <p className="font-display text-5xl xl:text-[3.4rem] font-extrabold leading-[1.02] tracking-tight text-white mb-4">
            <span className="block">Rajat</span>
            <span className="block bg-linear-to-r from-cyan-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Raghuvanshi
            </span>
          </p>

          {/* Positioning Line */}
          <p className="text-sm xl:text-[15px] leading-relaxed text-slate-300 font-light mb-4 max-w-[320px]">
            Shipping AI-powered web, mobile &amp; Web3 products from idea to
            production.
          </p>

          {/* Compact Inline Proof Strip */}
          <div className="flex items-center gap-3 font-mono text-xs text-slate-400 mb-6">
            <span className="text-slate-200 font-medium">4+ yrs</span>
            <span aria-hidden="true" className="text-cyan-400/60">
              ·
            </span>
            <span className="text-slate-200 font-medium">50+ shipped</span>
          </div>

          {/* Sleek Pill CTAs */}
          <div className="flex items-center gap-3">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="My Resume (opens PDF in new tab)"
              onClick={() => soundEngine.playClick()}
              data-cursor="RESUME"
              className="group relative px-6 py-2.5 bg-white text-slate-950 font-semibold text-xs xl:text-sm rounded-full overflow-hidden transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_28px_rgba(34,211,238,0.45)] inline-flex items-center gap-2"
            >
              <span className="relative z-10 inline-flex items-center gap-1.5 tracking-wide">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                My Resume
              </span>
              <div className="absolute inset-0 bg-linear-to-r from-cyan-300 via-sky-300 to-violet-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </a>

            <Link
              href="#contact"
              onClick={() => soundEngine.playClick()}
              data-cursor="CONNECT"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070b18]/70 backdrop-blur-md px-6 py-2.5 text-xs xl:text-sm font-medium text-slate-100 hover:border-cyan-300/65 hover:text-white hover:bg-cyan-500/10 transition-all duration-300"
            >
              Get In Touch
              <ArrowUpRight
                className="w-3.5 h-3.5 text-cyan-300"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* LAYER 3B: Right Frosted Code Editor (rajat.ts) + Featured Project Card */}
        <div
          ref={rightClusterRef}
          className="absolute right-10 xl:right-14 bottom-[10%] xl:bottom-[11%] z-30 flex flex-col gap-3.5 w-[345px] xl:w-[390px]"
        >
          {/* Frosted IDE Code Card */}
          <div className="w-full rounded-2xl bg-[#070b18]/85 backdrop-blur-xl border border-white/12 overflow-hidden shadow-[0_24px_60px_-14px_rgba(0,0,0,0.88)]">
            {/* Window Title Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/8 bg-white/[0.02]">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-[11px] text-slate-400 tracking-wide">
                rajat.ts
              </span>
              <span className="w-8" aria-hidden="true" />
            </div>

            {/* Syntax-Highlighted Spec */}
            <pre className="p-4 xl:p-5 font-mono text-[11.5px] xl:text-xs leading-[1.75] text-slate-300 overflow-x-auto">
              <code>
                <span className="text-violet-400">export const</span>{" "}
                <span className="text-cyan-300">rajat</span>{" "}
                <span className="text-slate-400">=</span>{" "}
                <span className="text-slate-300">{"{"}</span>
                {"\n"}
                {"  "}
                <span className="text-sky-300">focus</span>
                <span className="text-slate-400">:</span>{" "}
                <span className="text-emerald-300">
                  &quot;AI Agents &amp; Full-Stack&quot;
                </span>
                <span className="text-slate-400">,</span>
                {"\n"}
                {"  "}
                <span className="text-sky-300">stack</span>
                <span className="text-slate-400">:</span>{" "}
                <span className="text-slate-300">[</span>
                <span className="text-amber-200">&quot;Next.js&quot;</span>
                <span className="text-slate-400">, </span>
                <span className="text-amber-200">&quot;TS&quot;</span>
                <span className="text-slate-400">, </span>
                <span className="text-amber-200">&quot;LLMs&quot;</span>
                <span className="text-slate-400">, </span>
                <span className="text-amber-200">&quot;RN&quot;</span>
                <span className="text-slate-300">]</span>
                <span className="text-slate-400">,</span>
                {"\n"}
                {"  "}
                <span className="text-sky-300">experience</span>
                <span className="text-slate-400">:</span>{" "}
                <span className="text-emerald-300">
                  &quot;4+ years · 50+ shipped&quot;
                </span>
                <span className="text-slate-400">,</span>
                {"\n"}
                <span className="text-slate-300">{"}"}</span>
                <span className="text-slate-400">;</span>
              </code>
            </pre>
          </div>

          {/* Clickable Featured Project Shortcut Card */}
          <a
            href="#projects"
            onClick={jumpToProjects}
            data-cursor="PROJECTS"
            className="group flex items-center justify-between gap-3 rounded-2xl bg-[#070b18]/80 backdrop-blur-xl border border-white/10 hover:border-cyan-400/45 px-4 py-3.5 transition-all duration-300 hover:bg-[#0a1024]/90 shadow-[0_16px_40px_-14px_rgba(0,0,0,0.8)]"
          >
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.16em] text-cyan-300/85 uppercase mb-0.5">
                Featured Project · Latest Build
              </div>
              <div className="text-sm font-semibold text-white truncate group-hover:text-cyan-100 transition-colors">
                Jira Clone — Full-Stack Workspace
              </div>
            </div>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 group-hover:bg-cyan-400/20 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>
        </div>
      </div>

      {/* =========================================
          MOBILE / TABLET HERO (< lg)
          ========================================= */}
      <div className="relative z-10 flex lg:hidden flex-col items-center justify-between min-h-svh px-5 pt-22 pb-28 text-center">
        {/* Portrait + Single Stacked AI ENGINEER Behind Head */}
        <div className="relative w-full max-w-md flex items-end justify-center mt-1">
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 top-0 flex flex-col items-center font-editorial uppercase leading-[0.82] tracking-[0.02em] text-[clamp(5rem,24vw,8.5rem)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(224, 247, 255, 0.92) 0%, rgba(103, 232, 249, 0.65) 40%, rgba(129, 140, 248, 0.2) 82%, rgba(3, 3, 8, 0) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            <span>AI</span>
            <span>ENGINEER</span>
          </div>

          {/* Cyan + Violet Rim Glow */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.28)_0%,rgba(139,92,246,0.18)_48%,rgba(3,3,8,0)_76%)] blur-2xl"
          />

          {/* Clean Cutout Portrait with True Alpha Bottom + Edge Fade */}
          <div
            className="relative z-10 w-[290px] sm:w-[330px] aspect-square mt-8"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 0%, black 68%, rgba(0,0,0,0.45) 86%, transparent 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              maskComposite: "intersect",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 68%, rgba(0,0,0,0.45) 86%, transparent 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
              WebkitMaskComposite: "source-in",
            }}
          >
            <Image
              src="/me-cutout.webp"
              alt="Rajat Raghuvanshi, AI-Powered Software Engineer"
              width={1024}
              height={1024}
              priority
              unoptimized
              className="w-full h-full object-contain object-bottom"
            />
          </div>
        </div>

        {/* Identity + Compact Code Card + CTAs */}
        <div className="relative z-30 -mt-7 max-w-md w-full">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#070b1a]/80 backdrop-blur-md border border-white/10 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-slate-200 uppercase">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Available for work</span>
          </div>

          <p className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.04] tracking-tight text-white mb-2">
            Rajat{" "}
            <span className="bg-linear-to-r from-cyan-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Raghuvanshi
            </span>
          </p>

          <p className="text-sm text-slate-300 font-light leading-relaxed mb-4 max-w-xs mx-auto">
            Shipping AI-powered web, mobile &amp; Web3 products from idea to
            production.
          </p>

          {/* Compact Mobile rajat.ts Code Card */}
          <div className="mb-5 text-left rounded-xl bg-[#070b18]/85 backdrop-blur-xl border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/8 bg-white/[0.02]">
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                <span className="h-2 w-2 rounded-full bg-amber-300/80" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                rajat.ts
              </span>
              <span className="w-6" aria-hidden="true" />
            </div>
            <pre className="p-3 font-mono text-[10.5px] leading-[1.65] text-slate-300 overflow-x-auto">
              <code>
                <span className="text-sky-300">focus</span>:{" "}
                <span className="text-emerald-300">
                  &quot;AI Agents &amp; Full-Stack&quot;
                </span>
                {"\n"}
                <span className="text-sky-300">stack</span>: [
                <span className="text-amber-200">&quot;Next.js&quot;</span>,{" "}
                <span className="text-amber-200">&quot;TS&quot;</span>,{" "}
                <span className="text-amber-200">&quot;LLMs&quot;</span>,{" "}
                <span className="text-amber-200">&quot;RN&quot;</span>]{"\n"}
                <span className="text-sky-300">exp</span>:{" "}
                <span className="text-emerald-300">
                  &quot;4+ years · 50+ shipped&quot;
                </span>
              </code>
            </pre>
          </div>

          <div className="flex items-center justify-center gap-3 w-full">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="My Resume (opens PDF in new tab)"
              onClick={() => soundEngine.playClick()}
              className="flex-1 max-w-[165px] py-3 bg-white text-slate-950 font-semibold text-xs sm:text-sm rounded-full inline-flex items-center justify-center gap-1.5 shadow-[0_0_24px_rgba(34,211,238,0.3)]"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              My Resume
            </a>
            <Link
              href="#contact"
              onClick={() => soundEngine.playClick()}
              className="flex-1 max-w-[165px] py-3 rounded-full border border-white/15 bg-[#070b18]/75 backdrop-blur-md text-slate-100 font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
            >
              Get In Touch
              <ArrowUpRight
                className="w-3.5 h-3.5 text-cyan-300"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Original Animated Mouse Scroll Indicator */}
      <ScrollIndicator />
    </section>
  );
}
