"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Briefcase,
  Code2,
  Command,
  Copy,
  ExternalLink,
  FileText,
  Home,
  Mail,
  MessageSquareQuote,
  Search,
  Terminal,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { projects, experiences } from "@/lib/constants";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  label: string;
  category: "Navigation" | "Actions" | "Social";
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

interface TerminalLine {
  type: "input" | "output" | "accent";
  text: string;
}

const INITIAL_TERMINAL_LINES: TerminalLine[] = [
  {
    type: "accent",
    text: "RAJAT.OS v4.2 // Interactive Portfolio Terminal",
  },
  {
    type: "output",
    text: "Type 'help' for available commands (whoami, skills, projects, experience, contact, resume, clear).",
  },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [mode, setMode] = useState<"commands" | "terminal">("commands");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(
    INITIAL_TERMINAL_LINES
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (id: string) => {
    onOpenChange(false);
    const el = document.querySelector(id);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  };

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "home",
        label: "Go to Home",
        category: "Navigation",
        shortcut: "00",
        icon: Home,
        action: () => scrollToSection("#home"),
      },
      {
        id: "about",
        label: "Go to About & Skills",
        category: "Navigation",
        shortcut: "01",
        icon: User,
        action: () => scrollToSection("#about"),
      },
      {
        id: "work",
        label: "Go to Work Experience",
        category: "Navigation",
        shortcut: "02",
        icon: Briefcase,
        action: () => scrollToSection("#work"),
      },
      {
        id: "projects",
        label: "Go to Projects",
        category: "Navigation",
        shortcut: "03",
        icon: Code2,
        action: () => scrollToSection("#projects"),
      },
      {
        id: "testimonials",
        label: "Go to Testimonials",
        category: "Navigation",
        shortcut: "04",
        icon: MessageSquareQuote,
        action: () => scrollToSection("#testimonials"),
      },
      {
        id: "contact",
        label: "Go to Contact",
        category: "Navigation",
        shortcut: "05",
        icon: Mail,
        action: () => scrollToSection("#contact"),
      },
      {
        id: "resume",
        label: "Open Resume (PDF)",
        category: "Actions",
        icon: FileText,
        action: () => {
          onOpenChange(false);
          window.open("/resume.pdf", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "copy-email",
        label: "Copy Email (rajat.karnal@gmail.com)",
        category: "Actions",
        icon: Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText("rajat.karnal@gmail.com");
            toast.success("Email copied to clipboard!");
          } catch {
            toast.error("Could not copy email");
          }
          onOpenChange(false);
        },
      },
      {
        id: "terminal",
        label: "Switch to Interactive Terminal",
        category: "Actions",
        icon: Terminal,
        action: () => {
          setMode("terminal");
        },
      },
      {
        id: "github",
        label: "Open GitHub Profile",
        category: "Social",
        icon: ExternalLink,
        action: () => {
          onOpenChange(false);
          window.open(
            "https://github.com/Rajat-Raghuvanshi-0512",
            "_blank",
            "noopener,noreferrer"
          );
        },
      },
      {
        id: "linkedin",
        label: "Open LinkedIn Profile",
        category: "Social",
        icon: ExternalLink,
        action: () => {
          onOpenChange(false);
          window.open(
            "https://www.linkedin.com/in/rajat-raghuvanshi-315593201/",
            "_blank",
            "noopener,noreferrer"
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.category.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [mode, open]);

  // Trap keyboard focus inside dialog while open
  useEffect(() => {
    if (!open) return;
    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleTab);
    return () => window.removeEventListener("keydown", handleTab);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLines]);

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredCommands.length ? (prev + 1) % filteredCommands.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredCommands.length
          ? (prev - 1 + filteredCommands.length) % filteredCommands.length
          : 0
      );
    } else if (e.key === "Enter" && filteredCommands[selectedIndex]) {
      e.preventDefault();
      filteredCommands[selectedIndex].action();
    }
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    const nextLines: TerminalLine[] = [{ type: "input", text: `$ ${raw}` }];

    switch (cmd) {
      case "help":
        nextLines.push({
          type: "output",
          text: "Commands: whoami | skills | experience | projects | contact | resume | clear | exit",
        });
        break;
      case "whoami":
        nextLines.push({
          type: "accent",
          text: "Rajat Raghuvanshi — Full-Stack, React Native & Blockchain Engineer (4+ yrs)",
        });
        nextLines.push({
          type: "output",
          text: "Based in Chandigarh, India. Building scalable, high-craft web & mobile systems.",
        });
        break;
      case "skills":
        nextLines.push({
          type: "output",
          text: "Frontend: Next.js, React, TypeScript, Tailwind CSS, GSAP, React Native",
        });
        nextLines.push({
          type: "output",
          text: "Backend & Web3: Node.js, Express, MongoDB, Docker, Solidity, Web3",
        });
        break;
      case "experience":
        experiences.slice(0, 4).forEach((exp) => {
          nextLines.push({
            type: "output",
            text: `• ${exp.role} @ ${exp.company} (${exp.period})`,
          });
        });
        break;
      case "projects":
        projects.forEach((p, idx) => {
          nextLines.push({
            type: "output",
            text: `0${idx + 1}. ${p.title} [${p.category}] — ${p.tech.slice(0, 3).join(", ")}`,
          });
        });
        break;
      case "contact":
        nextLines.push({
          type: "accent",
          text: "Email: rajat.karnal@gmail.com | GitHub: Rajat-Raghuvanshi-0512",
        });
        break;
      case "resume":
        window.open("/resume.pdf", "_blank", "noopener,noreferrer");
        nextLines.push({
          type: "accent",
          text: "Opening /resume.pdf in a new tab...",
        });
        break;
      case "clear":
        setTerminalLines(INITIAL_TERMINAL_LINES);
        setTerminalInput("");
        return;
      case "exit":
        onOpenChange(false);
        setTerminalInput("");
        return;
      default:
        nextLines.push({
          type: "output",
          text: `Command not found: '${cmd}'. Type 'help' to see available commands.`,
        });
    }

    setTerminalLines((prev) => [...prev, ...nextLines]);
    setTerminalInput("");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-1000 flex items-start justify-center bg-black/70 backdrop-blur-md px-4 pt-[12vh]"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        ref={dialogRef}
        className="glass-hud w-full max-w-2xl rounded-2xl overflow-hidden border border-cyan-400/20 shadow-[0_0_80px_rgba(34,211,238,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Mode Switcher */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2" role="tablist" aria-label="Palette mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "commands"}
              onClick={() => setMode("commands")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                mode === "commands"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Command className="w-3.5 h-3.5" aria-hidden="true" />
              COMMANDS
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "terminal"}
              onClick={() => setMode("terminal")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                mode === "terminal"
                  ? "bg-violet-500/20 text-violet-300 border border-violet-400/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              TERMINAL
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close command palette"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {mode === "commands" ? (
          <>
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleCommandKeyDown}
                aria-label="Search commands"
                placeholder="Type a command or jump to a section..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <kbd className="hidden sm:inline-block rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-white/10">
                ESC
              </kbd>
            </div>

            {/* Command List */}
            <div className="max-h-80 overflow-y-auto p-2">
              {filteredCommands.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-slate-500">
                  NO MATCHING COMMANDS FOUND
                </div>
              ) : (
                filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={cmd.action}
                      className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-all ${
                        active
                          ? "bg-linear-to-r from-cyan-500/15 to-violet-500/15 text-white border border-cyan-400/25"
                          : "text-slate-300 border border-transparent hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`w-4 h-4 ${
                            active ? "text-cyan-300" : "text-slate-500"
                          }`}
                        />
                        <span className="text-sm font-medium">{cmd.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          {cmd.category}
                        </span>
                        {cmd.shortcut && (
                          <span className="font-mono text-[10px] text-cyan-400/80 bg-cyan-400/10 px-1.5 py-0.5 rounded">
                            {cmd.shortcut}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </>
        ) : (
          /* Interactive Terminal Mode */
          <div className="p-4 font-mono text-xs">
            <div
              role="log"
              aria-live="polite"
              aria-label="Terminal output"
              className="h-64 overflow-y-auto space-y-2 pr-2 mb-3"
            >
              {terminalLines.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.type === "input"
                      ? "text-cyan-300"
                      : line.type === "accent"
                        ? "text-violet-300 font-semibold"
                        : "text-slate-300"
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runTerminalCommand(terminalInput);
              }}
              className="flex items-center gap-2 rounded-xl bg-black/50 border border-white/10 focus-within:border-cyan-400/40 px-3 py-2.5"
            >
              <span aria-hidden="true" className="text-cyan-400">
                rajat@portfolio:~$
              </span>
              <input
                ref={inputRef}
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                aria-label="Terminal command input"
                placeholder="help"
                className="flex-1 bg-transparent text-white placeholder:text-slate-600 focus:outline-none"
              />
            </form>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-black/30 px-4 py-2 font-mono text-[10px] text-slate-500">
          <span>↑↓ NAVIGATE • ↵ SELECT</span>
          <span>RAJAT.OS // HUD</span>
        </div>
      </div>
    </div>
  );
}
