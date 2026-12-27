"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skills } from "@/lib/constants";
import Image from "next/image";
import { InteractiveGlobe } from "./InteractiveGlobe";
import { Tilt3D } from "./Tilt3D";
import { soundEngine } from "@/lib/sound";

const STACK_DOMAINS = [
  {
    id: "fullstack",
    label: "Full-Stack",
    metrics: [
      { name: "Next.js / React", level: 96 },
      { name: "TypeScript", level: 94 },
      { name: "Node.js / Express", level: 90 },
      { name: "MongoDB / SQL", level: 88 },
    ],
  },
  {
    id: "mobile",
    label: "Mobile",
    metrics: [
      { name: "React Native", level: 92 },
      { name: "Expo / Native Modules", level: 88 },
      { name: "Animations & Gestures", level: 90 },
      { name: "App Store / Play Deploy", level: 86 },
    ],
  },
  {
    id: "web3",
    label: "Web3 / AI",
    metrics: [
      { name: "Solidity / Smart Contracts", level: 86 },
      { name: "Ethers.js / Wagmi", level: 89 },
      { name: "GSAP / Spatial UI", level: 93 },
      { name: "Docker / CI-CD", level: 84 },
    ],
  },
] as const;

gsap.registerPlugin(ScrollTrigger);

export function About() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const [activeDomain, setActiveDomain] = useState<string>("fullstack");
  const currentDomain =
    STACK_DOMAINS.find((d) => d.id === activeDomain) ?? STACK_DOMAINS[0];

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const cards = cardsContainerRef.current?.querySelectorAll(".skill-card");
      const yearsElement = document.querySelector(".years-count");
      const projectsElement = document.querySelector(".projects-count");

      const mm = gsap.matchMedia();

      // Mobile animations (below 768px)
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        // Simple fade in heading
        gsap.from(headingRef.current, {
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power2.out",
        });

        // Fade in description
        gsap.from(descriptionRef.current, {
          scrollTrigger: {
            trigger: descriptionRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power2.out",
        });

        // Fade in stats
        gsap.from(statsRef.current, {
          scrollTrigger: {
            trigger: statsRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.8,
          ease: "power2.out",
        });

        // Simple fade in for cards
        if (cards && cards.length > 0) {
          gsap.from(cards, {
            scrollTrigger: {
              trigger: cardsContainerRef.current,
              start: "top 80%",
              toggleActions: "play none none none",
            },
            opacity: 0,
            y: 40,
            stagger: 0.1,
            duration: 0.6,
            ease: "power2.out",
          });
        }

        // Counter animations
        if (yearsElement) {
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: "top 80%",
            onEnter: () => {
              gsap.from(yearsElement, {
                textContent: 0,
                duration: 1.5,
                ease: "power1.inOut",
                snap: { textContent: 1 },
                onUpdate: function () {
                  if (yearsElement instanceof HTMLElement) {
                    yearsElement.textContent = Math.ceil(
                      parseFloat(yearsElement.textContent || "0")
                    ).toString();
                  }
                },
              });
            },
            once: true,
          });
        }

        if (projectsElement) {
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: "top 80%",
            onEnter: () => {
              gsap.from(projectsElement, {
                textContent: 0,
                duration: 2,
                ease: "power1.inOut",
                snap: { textContent: 1 },
                onUpdate: function () {
                  if (projectsElement instanceof HTMLElement) {
                    projectsElement.textContent = Math.ceil(
                      parseFloat(projectsElement.textContent || "0")
                    ).toString();
                  }
                },
              });
            },
            once: true,
          });
        }
      });

      // Desktop animations (768px and above) — smooth natural reveals without scroll pinning
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(headingRef.current, {
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 40,
          duration: 0.7,
          ease: "power3.out",
        });

        gsap.from(descriptionRef.current, {
          scrollTrigger: {
            trigger: descriptionRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.7,
          delay: 0.1,
          ease: "power3.out",
        });

        gsap.from(statsRef.current, {
          scrollTrigger: {
            trigger: statsRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 30,
          duration: 0.7,
          ease: "power3.out",
        });

        if (cards && cards.length > 0) {
          gsap.from(cards, {
            scrollTrigger: {
              trigger: cardsContainerRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
            opacity: 0,
            y: 50,
            stagger: 0.12,
            duration: 0.7,
            ease: "power3.out",
          });
        }

        // Counter animations for desktop
        if (yearsElement) {
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: "top 80%",
            onEnter: () => {
              gsap.from(yearsElement, {
                textContent: 0,
                duration: 2,
                ease: "power1.inOut",
                snap: { textContent: 1 },
                onUpdate: function () {
                  if (yearsElement instanceof HTMLElement) {
                    yearsElement.textContent = Math.ceil(
                      parseFloat(yearsElement.textContent || "0")
                    ).toString();
                  }
                },
              });
            },
            once: true,
          });
        }

        if (projectsElement) {
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: "top 80%",
            onEnter: () => {
              gsap.from(projectsElement, {
                textContent: 0,
                duration: 2.5,
                ease: "power1.inOut",
                snap: { textContent: 1 },
                onUpdate: function () {
                  if (projectsElement instanceof HTMLElement) {
                    projectsElement.textContent = Math.ceil(
                      parseFloat(projectsElement.textContent || "0")
                    ).toString();
                  }
                },
              });
            },
            once: true,
          });
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [] }
  );

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#030308]"
    >
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-violet-600/12 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-24 md:px-12">
        <div className="max-w-7xl w-full">
          {/* Section Heading */}
          <div className="text-center mb-16">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3.5 py-1 font-mono text-xs tracking-widest text-cyan-300 uppercase">
              <span>01</span>
              <span className="text-white/20">{"//"}</span>
              <span>Profile</span>
            </div>
            <h2
              ref={headingRef}
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight"
            >
              About{" "}
              <span className="bg-linear-to-r from-cyan-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Me
              </span>
            </h2>
            <p
              ref={descriptionRef}
              className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-light"
            >
              Experienced web developer skilled in crafting, enhancing, and
              sustaining high-performing, user-centric applications. Proficient
              in modern technologies and adheres to best design practices.
            </p>
          </div>

          {/* Stats Section */}
          <div
            ref={statsRef}
            className="flex justify-center items-center gap-12 mb-20"
          >
            <div className="text-center">
              <div className="text-6xl md:text-7xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                <span className="years-count">4</span>+
              </div>
              <p className="text-slate-400 text-lg font-medium">
                Years Experience
              </p>
            </div>
            <div className="h-20 w-px bg-slate-700" />
            <div className="text-center">
              <div className="text-6xl md:text-7xl font-bold bg-linear-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                <span className="projects-count">50</span>+
              </div>
              <p className="text-slate-400 text-lg font-medium">
                Projects Completed
              </p>
            </div>
          </div>

          {/* Interactive Mission Control Bento Row: Globe + Stack Telemetry */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
            {/* Draggable 3D Dot-Matrix Globe */}
            <div
              onMouseMove={handleCardMouseMove}
              className="spotlight-card lg:col-span-5 rounded-2xl bg-[#080a16]/90 backdrop-blur-xl border border-white/10 p-6 overflow-hidden flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs tracking-widest text-cyan-300 uppercase">
                  GEO // TELEMETRY
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  UTC+5:30
                </span>
              </div>
              <InteractiveGlobe />
            </div>

            {/* Interactive Stack Telemetry */}
            <div
              onMouseMove={handleCardMouseMove}
              className="spotlight-card lg:col-span-7 rounded-2xl bg-[#080a16]/90 backdrop-blur-xl border border-white/10 p-6 sm:p-8 flex flex-col justify-between"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <span className="font-mono text-xs tracking-widest text-cyan-300 uppercase">
                    SYS // CAPABILITY MATRIX
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                    Interactive Stack Diagnostics
                  </h3>
                </div>
                <div
                  role="tablist"
                  aria-label="Stack diagnostic domains"
                  className="inline-flex items-center gap-1 rounded-xl bg-black/40 border border-white/10 p-1"
                >
                  {STACK_DOMAINS.map((domain) => {
                    const active = domain.id === activeDomain;
                    return (
                      <button
                        key={domain.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveDomain(domain.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg font-mono text-xs transition-all ${
                          active
                            ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35"
                            : "text-slate-400 hover:text-white border border-transparent"
                        }`}
                      >
                        {domain.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                {currentDomain.metrics.map((metric) => (
                  <div key={metric.name} className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-slate-200">{metric.name}</span>
                      <span className="text-cyan-300">{metric.level}%</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={metric.name}
                      aria-valuenow={metric.level}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 w-full rounded-full bg-white/5 overflow-hidden border border-white/5"
                    >
                      <div
                        className="h-full rounded-full bg-linear-to-r from-cyan-400 via-indigo-400 to-violet-400 transition-all duration-500 ease-out shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                        style={{ width: `${metric.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3D Skill Cards */}
          <div
            ref={cardsContainerRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            style={{ perspective: "1000px" }}
          >
            {skills.map((skill, index) => (
              <div key={index} className="skill-card relative group">
                {/* 3D Spatial Tilt Card */}
                <Tilt3D
                  maxTilt={6}
                  className="relative h-64 rounded-2xl bg-[#080a16]/85 backdrop-blur-xl border border-white/10 overflow-hidden"
                >
                  {/* Gradient overlay */}
                  <div
                    className={`absolute inset-0 bg-linear-to-br ${skill.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                  />

                  {/* Content */}
                  <div className="relative z-10 p-6 h-full flex flex-col justify-between">
                    {/* Image & Icon */}
                    <div className="relative mb-4">
                      <div className="relative w-24 h-24 mx-auto transform group-hover:scale-110 transition-transform duration-300">
                        <Image
                          src={skill.image}
                          alt={skill.title}
                          width={96}
                          height={96}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>

                    {/* Text */}
                    <div>
                      <h3 className="text-xl font-bold text-white mb-3 tracking-tight">
                        {skill.title}
                      </h3>
                      <p className="text-sm text-slate-400 font-light leading-relaxed">
                        {skill.description}
                      </p>
                    </div>
                  </div>

                  {/* Shine effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                    <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  </div>
                </Tilt3D>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
