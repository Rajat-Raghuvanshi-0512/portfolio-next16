"use client";

import { useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Layers,
  Terminal,
} from "lucide-react";
import { projects, type Project } from "@/lib/constants";
import { soundEngine } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

function ProjectBlueprint({ project }: { project: Project }) {
  const layers = [
    {
      label: "CLIENT INTERFACE",
      nodes: project.tech.slice(0, 2),
      color: "from-cyan-400/20 to-sky-500/10 border-cyan-400/40 text-cyan-200",
    },
    {
      label: "CORE RUNTIME",
      nodes:
        project.tech.length > 2
          ? project.tech.slice(2, 4)
          : [project.details.role],
      color:
        "from-indigo-400/20 to-violet-500/10 border-indigo-400/40 text-indigo-200",
    },
    {
      label: "DELIVERY & TELEMETRY",
      nodes: [
        project.isComplete === false ? "ACTIVE CI/CD" : "PRODUCTION LIVE",
        `RELEASE ${project.details.year}`,
      ],
      color:
        "from-violet-400/20 to-fuchsia-500/10 border-violet-400/40 text-violet-200",
    },
  ];

  return (
    <div className="relative rounded-2xl bg-black/45 border border-white/10 p-5 sm:p-6 overflow-hidden">
      {/* Subtle blueprint grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(34,211,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.12) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between mb-5 font-mono text-[10px] tracking-widest text-cyan-300/80 uppercase">
        <span>SYS.BLUEPRINT // {project.title}</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          SIGNAL NOMINAL
        </span>
      </div>

      {/* Connected Node Pipeline */}
      <div className="relative z-10 space-y-4">
        {layers.map((layer, idx) => (
          <div key={layer.label}>
            <div
              className={`rounded-xl bg-linear-to-r ${layer.color} border p-3.5 backdrop-blur-md`}
            >
              <div className="font-mono text-[10px] tracking-widest opacity-75 mb-2">
                0{idx + 1} {"//"} {layer.label}
              </div>
              <div className="flex flex-wrap gap-2">
                {layer.nodes.map((node) => (
                  <span
                    key={node}
                    className="rounded-lg bg-black/50 border border-white/10 px-2.5 py-1 font-mono text-xs text-white"
                  >
                    {node}
                  </span>
                ))}
              </div>
            </div>

            {idx < layers.length - 1 && (
              <div className="flex justify-center py-1">
                <div className="relative h-6 w-px bg-linear-to-b from-cyan-400/70 to-violet-400/70">
                  <span className="absolute -left-[3px] top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-cyan-300 animate-ping" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const railButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    []
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedId, setSelectedId] = useState<number>(projects[0].id);
  const [inspectorTab, setInspectorTab] = useState<"overview" | "blueprint">(
    "overview"
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const activeProject =
    filteredProjects.find((p) => p.id === selectedId) ?? filteredProjects[0];

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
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

        gsap.from(deckRef.current, {
          scrollTrigger: {
            trigger: deckRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          opacity: 0,
          y: 50,
          duration: 0.8,
          ease: "power3.out",
        });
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

  const handleRailKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const currentIdx = filteredProjects.findIndex(
      (p) => p.id === activeProject.id
    );
    if (currentIdx === -1) return;
    const nextIdx =
      e.key === "ArrowDown"
        ? (currentIdx + 1) % filteredProjects.length
        : (currentIdx - 1 + filteredProjects.length) % filteredProjects.length;
    soundEngine.playClick();
    setSelectedId(filteredProjects[nextIdx].id);
    railButtonRefs.current[nextIdx]?.focus();
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#05050d] py-24"
    >
      {/* Ambient Background Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[130px]" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-violet-600/12 rounded-full blur-[130px]" />
      </div>

      <div className="relative z-10 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3.5 py-1 font-mono text-xs tracking-widest text-cyan-300 uppercase">
              <span>03</span>
              <span className="text-white/20">{"//"}</span>
              <span>Mission Console</span>
            </div>
            <h2
              ref={headingRef}
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 tracking-tight"
            >
              Featured{" "}
              <span className="bg-linear-to-r from-cyan-300 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Projects
              </span>
            </h2>
            <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto font-light">
              Select a deployment to inspect its architecture, features, and
              live telemetry.
            </p>
          </div>

          {/* Interactive Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count =
                cat === "All"
                  ? projects.length
                  : projects.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCategory(cat);
                    const nextList =
                      cat === "All"
                        ? projects
                        : projects.filter((p) => p.category === cat);
                    if (nextList[0]) {
                      setSelectedId(nextList[0].id);
                    }
                  }}
                  data-cursor="FILTER"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs tracking-wider transition-all ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/45 shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                      : "bg-white/5 text-slate-400 border border-white/10 hover:text-white hover:border-white/20"
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[10px] opacity-70">
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Master-Detail Futuristic Command Deck */}
          <div
            ref={deckRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left Rail: Interactive Project List (Supports ↑/↓ Keyboard Nav) */}
            <div
              className="lg:col-span-5 space-y-3 focus:outline-none"
              onKeyDown={handleRailKeyDown}
            >
              {filteredProjects.map((project, idx) => {
                const isSelected = activeProject.id === project.id;
                return (
                  <button
                    key={project.id}
                    ref={(el) => {
                      railButtonRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(project.id);
                    }}
                    data-cursor="INSPECT"
                    className={`w-full text-left group relative rounded-2xl p-4 sm:p-5 transition-all duration-300 border overflow-hidden ${
                      isSelected
                        ? "bg-[#0a0f22]/95 border-cyan-400/50 shadow-[0_0_35px_rgba(34,211,238,0.15)]"
                        : "bg-[#080a16]/70 border-white/10 hover:border-white/25 hover:bg-[#0a0d1d]/85"
                    }`}
                  >
                    {/* Active Left Energy Beam */}
                    {isSelected && (
                      <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-linear-to-b from-cyan-400 via-indigo-400 to-violet-500 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                    )}

                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs ${
                            isSelected ? "text-cyan-300" : "text-slate-500"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-200 transition-colors">
                          {project.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {project.isComplete === false && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                            WIP
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-slate-500">
                          {project.details.year}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-6">
                      <span className="text-xs text-slate-400 line-clamp-1 font-light">
                        {project.description}
                      </span>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected
                            ? "text-cyan-400 translate-x-0.5 -translate-y-0.5"
                            : "text-slate-600 group-hover:text-slate-300"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Stage: Holographic Project Inspector */}
            <div
              onMouseMove={handleCardMouseMove}
              className="spotlight-card lg:col-span-7 rounded-3xl bg-[#080a16]/90 backdrop-blur-xl border border-white/12 p-6 sm:p-8 lg:sticky lg:top-24 overflow-hidden"
            >
              {/* Top Console Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-white/10">
                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span className="text-cyan-300 uppercase tracking-wider">
                    {activeProject.category}
                  </span>
                  <span className="text-white/20">{"//"}</span>
                  <span className="text-slate-400">
                    {activeProject.details.role}
                  </span>
                </div>

                {/* Overview / Architecture Blueprint Toggle */}
                <div
                  role="tablist"
                  aria-label="Project view mode"
                  className="inline-flex items-center gap-1 rounded-xl bg-black/45 border border-white/10 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === "overview"}
                    onClick={() => {
                      soundEngine.playClick();
                      setInspectorTab("overview");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[11px] transition-all ${
                      inspectorTab === "overview"
                        ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35"
                        : "text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    OVERVIEW
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === "blueprint"}
                    onClick={() => {
                      soundEngine.playClick();
                      setInspectorTab("blueprint");
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-mono text-[11px] transition-all ${
                      inspectorTab === "blueprint"
                        ? "bg-violet-500/20 text-violet-200 border border-violet-400/35"
                        : "text-slate-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                    BLUEPRINT
                  </button>
                </div>
              </div>

              {/* Project Title + Status */}
              <div
                key={`${activeProject.id}-${inspectorTab}`}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                    {activeProject.title}
                  </h3>
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light mt-2">
                    {activeProject.description}
                  </p>
                </div>
                {activeProject.isComplete === false && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/35 px-3 py-1 font-mono text-[11px] text-amber-300 shrink-0">
                    <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                    ACTIVE BUILD
                  </span>
                )}
              </div>

              {inspectorTab === "overview" ? (
                <div className="relative z-10 space-y-6">
                  {/* Key Features */}
                  <div>
                    <h4 className="font-mono text-xs tracking-widest text-cyan-300/90 uppercase mb-3">
                      Core Capabilities
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeProject.details.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex items-start gap-2.5 rounded-xl bg-white/[0.03] border border-white/8 p-3 text-sm text-slate-200 font-light"
                        >
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tech Stack */}
                  <div>
                    <h4 className="font-mono text-xs tracking-widest text-cyan-300/90 uppercase mb-3">
                      Tech Stack
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeProject.tech.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg bg-cyan-500/10 border border-cyan-400/25 px-3 py-1.5 font-mono text-xs text-cyan-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative z-10">
                  <ProjectBlueprint project={activeProject} />
                </div>
              )}
              </div>

              {/* Action Buttons */}
              <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                <a
                  href={activeProject.websiteLink || "#"}
                  target={activeProject.websiteLink ? "_blank" : "_self"}
                  rel={
                    activeProject.websiteLink
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={() => soundEngine.playClick()}
                  data-cursor="LAUNCH"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-cyan-400 via-sky-400 to-violet-400 hover:opacity-95 px-5 py-3.5 text-sm font-semibold text-slate-950 transition-all shadow-[0_0_25px_rgba(34,211,238,0.28)]"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  Launch Live App
                </a>
                <a
                  href={activeProject.codeLink || "#"}
                  target={activeProject.codeLink ? "_blank" : "_self"}
                  rel={
                    activeProject.codeLink ? "noopener noreferrer" : undefined
                  }
                  onClick={() => soundEngine.playClick()}
                  data-cursor="SOURCE"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-cyan-400/45 px-5 py-3.5 text-sm font-semibold text-white transition-all"
                >
                  <Code2 className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                  Inspect Source
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
