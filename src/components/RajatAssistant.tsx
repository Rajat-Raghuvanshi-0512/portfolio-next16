"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bot,
  Gamepad2,
  Send,
  Sparkles,
  Trophy,
  X,
  Zap,
  Copy,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { experiences, projects } from "@/lib/constants";
import { soundEngine } from "@/lib/sound";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

interface SignalNode {
  lane: number;
  kind: "cyan" | "violet" | "glitch";
  id: number;
}

const QUICK_PROMPTS = [
  "Why hire Rajat?",
  "Top projects",
  "Tech stack",
  "Experience & contact",
];

function buildSmartReply(raw: string): string {
  const q = raw.toLowerCase();

  if (q.includes("hire") || q.includes("why") || q.includes("strength")) {
    return "Rajat brings 4+ years of production engineering across Full-Stack (Next.js, React, Node.js, TypeScript), React Native mobile apps, and Web3/Blockchain. He ships fast, obsesses over UI craft & performance, and owns features end-to-end from architecture to deployment.";
  }

  if (q.includes("project") || q.includes("work") || q.includes("build")) {
    const names = projects
      .slice(0, 4)
      .map((p) => `• ${p.title} (${p.category})`)
      .join("\n");
    return `Here are some standout builds:\n${names}\n\nScroll to section 03 (Projects) or press ⌘K to jump straight there!`;
  }

  if (q.includes("stack") || q.includes("skill") || q.includes("tech") || q.includes("react") || q.includes("web3")) {
    return "Core Stack:\n• Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, GSAP\n• Mobile: React Native, Expo\n• Backend & Infra: Node.js, Express, MongoDB, Docker\n• Web3: Solidity, Ethers.js, Smart Contracts";
  }

  if (q.includes("exp") || q.includes("company") || q.includes("job") || q.includes("career")) {
    const roles = experiences
      .slice(0, 3)
      .map((e) => `• ${e.role} @ ${e.company} (${e.period})`)
      .join("\n");
    return `Recent Career Timeline:\n${roles}`;
  }

  if (q.includes("contact") || q.includes("email") || q.includes("avail") || q.includes("location")) {
    return "Rajat is based in Chandigarh, India (UTC+5:30), open to global remote roles & high-impact freelance projects.\nDirect email: rajat.karnal@gmail.com";
  }

  return "I'm RAJAT.OS — ask me about Rajat's tech stack, projects, work experience, or why he's a great fit for your team. Or switch to the BREACH tab to test your reflexes in the cyber mini-game!";
}

function getRank(score: number): string {
  if (score >= 350) return "QUANTUM ARCHITECT";
  if (score >= 200) return "CYBER ENGINEER";
  if (score >= 100) return "SYSTEM OPERATOR";
  return "INITIATE";
}

export function RajatAssistant() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"ai" | "game">("ai");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Welcome to RAJAT.OS. Ask anything about Rajat's stack, projects, or experience — or play BREACH to test your reflexes.",
    },
  ]);

  // BREACH mini-game state
  const [gameState, setGameState] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    const saved = window.localStorage.getItem("rajat_breach_highscore");
    return saved ? parseInt(saved, 10) || 0 : 0;
  });
  const [activeSignal, setActiveSignal] = useState<SignalNode | null>(null);
  const signalIdRef = useRef(0);
  const msgIdRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      window.setTimeout(() => closeBtnRef.current?.focus(), 30);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, tab]);

  const spawnSignal = useCallback(() => {
    signalIdRef.current += 1;
    const lane = Math.floor(Math.random() * 4);
    const roll = Math.random();
    const kind: SignalNode["kind"] =
      roll < 0.2 ? "glitch" : roll < 0.42 ? "violet" : "cyan";
    setActiveSignal({ lane, kind, id: signalIdRef.current });
  }, []);

  const startGame = () => {
    soundEngine.playChime();
    setScore(0);
    setCombo(0);
    setTimeLeft(25);
    setGameState("playing");
    spawnSignal();
  };

  // Countdown timer
  useEffect(() => {
    if (gameState !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameState("over");
          setActiveSignal(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameState]);

  // Signal auto-cycle
  useEffect(() => {
    if (gameState !== "playing") return;
    const speedMs = Math.max(460, 900 - combo * 35);
    const id = window.setInterval(spawnSignal, speedMs);
    return () => window.clearInterval(id);
  }, [gameState, combo, spawnSignal]);

  const handleLaneHit = useCallback(
    (laneIndex: number) => {
      if (gameState !== "playing") return;
      if (!activeSignal || activeSignal.lane !== laneIndex) {
        soundEngine.playError();
        setCombo(0);
        return;
      }

      if (activeSignal.kind === "glitch") {
        soundEngine.playError();
        setScore((s) => Math.max(0, s - 15));
        setCombo(0);
      } else {
        const nextCombo = combo + 1;
        const pts =
          (activeSignal.kind === "violet" ? 25 : 10) *
          Math.min(4, 1 + Math.floor(nextCombo / 4));
        const nextScore = score + pts;
        soundEngine.playScore(nextCombo);
        setCombo(nextCombo);
        setScore(nextScore);
        if (nextScore > highScore) {
          setHighScore(nextScore);
          try {
            window.localStorage.setItem("rajat_breach_highscore", String(nextScore));
          } catch {
            // ignore storage restrictions
          }
        }
      }
      spawnSignal();
    },
    [gameState, activeSignal, combo, score, highScore, spawnSignal]
  );

  // Keyboard 1-4 support while playing BREACH
  useEffect(() => {
    if (!open || tab !== "game" || gameState !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        handleLaneHit(parseInt(e.key, 10) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, tab, gameState, handleLaneHit]);

  const sendQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    soundEngine.playClick();
    msgIdRef.current += 1;
    const uid = msgIdRef.current;
    const userMsg: ChatMessage = {
      id: `u-${uid}`,
      role: "user",
      text: trimmed,
    };
    const replyMsg: ChatMessage = {
      id: `a-${uid}`,
      role: "assistant",
      text: buildSmartReply(trimmed),
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-95 flex flex-col items-end">
      {/* Expanded Futuristic Panel */}
      {open && (
        <div
          id="rajat-os-panel"
          role="dialog"
          aria-label="RAJAT.OS assistant and mini-game"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] glass-hud rounded-2xl border border-cyan-400/25 overflow-hidden shadow-[0_0_60px_rgba(34,211,238,0.16)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-black/30">
            <div className="flex items-center gap-2" role="tablist" aria-label="RAJAT.OS mode">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "ai"}
                onClick={() => {
                  soundEngine.playClick();
                  setTab("ai");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] transition-all ${
                  tab === "ai"
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/35"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                ASK AI
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "game"}
                onClick={() => {
                  soundEngine.playClick();
                  setTab("game");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] transition-all ${
                  tab === "game"
                    ? "bg-violet-500/20 text-violet-200 border border-violet-400/35"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                BREACH
              </button>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setOpen(false);
              }}
              aria-label="Close RAJAT.OS"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {tab === "ai" ? (
            <div className="flex flex-col h-[390px]">
              {/* Messages */}
              <div
                role="log"
                aria-live="polite"
                aria-label="Assistant conversation"
                className="flex-1 overflow-y-auto p-4 space-y-3"
              >
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                        m.role === "user"
                          ? "bg-cyan-500/20 border border-cyan-400/30 text-cyan-50"
                          : "bg-white/5 border border-white/10 text-slate-200"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Quick Prompt Chips */}
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuestion(prompt)}
                    className="rounded-full bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/30 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:text-cyan-200 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Quick Action Bar + Input */}
              <div className="border-t border-white/10 p-3 space-y-2 bg-black/30">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      soundEngine.playClick();
                      try {
                        await navigator.clipboard.writeText("rajat.karnal@gmail.com");
                        toast.success("Email copied to clipboard!");
                      } catch {
                        toast.error("Could not copy email");
                      }
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 py-1.5 font-mono text-[10px] text-slate-300 transition-colors"
                  >
                    <Copy className="w-3 h-3 text-cyan-400" />
                    COPY EMAIL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      window.open("/resume.pdf", "_blank", "noopener,noreferrer");
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 py-1.5 font-mono text-[10px] text-slate-300 transition-colors"
                  >
                    <FileText className="w-3 h-3 text-violet-400" />
                    RESUME
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendQuestion(input);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-black/50 border border-white/10 focus-within:border-cyan-400/40 px-3 py-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    aria-label="Ask a question about Rajat"
                    placeholder="Ask about Rajat..."
                    className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="text-cyan-400 hover:text-cyan-200 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* BREACH Cyber Mini-Game */
            <div className="p-4 h-[390px] flex flex-col justify-between font-mono">
              {/* Top Stats */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-[9px] text-slate-400">SCORE</div>
                  <div className="text-base font-bold text-cyan-300">{score}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-[9px] text-slate-400">COMBO</div>
                  <div className="text-base font-bold text-violet-300">
                    {combo > 0 ? `x${combo}` : "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 py-2">
                  <div className="text-[9px] text-slate-400">TIME</div>
                  <div className="text-base font-bold text-white">{timeLeft}s</div>
                </div>
              </div>

              {gameState === "idle" && (
                <div className="text-center space-y-4 my-auto">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-400/35 text-violet-300">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-white tracking-wider">
                      SIGNAL BREACH // 25s
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Tap glowing <span className="text-cyan-300">CYAN</span> &amp;{" "}
                      <span className="text-violet-300">VIOLET</span> nodes (or keys{" "}
                      <span className="text-white">1–4</span>). Avoid{" "}
                      <span className="text-rose-400">RED</span> firewall glitches!
                    </p>
                  </div>
                  {highScore > 0 && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-300">
                      <Trophy className="w-3.5 h-3.5" />
                      BEST: {highScore}
                    </div>
                  )}
                  <div>
                    <button
                      type="button"
                      onClick={startGame}
                      className="w-full rounded-xl bg-linear-to-r from-cyan-400 to-violet-500 py-2.5 text-xs font-bold text-slate-950 tracking-widest hover:opacity-95 transition-opacity"
                    >
                      INITIATE BREACH
                    </button>
                  </div>
                </div>
              )}

              {gameState === "playing" && (
                <div className="grid grid-cols-2 gap-3 my-auto">
                  {[0, 1, 2, 3].map((lane) => {
                    const isHit = activeSignal?.lane === lane;
                    const kind = isHit ? activeSignal.kind : null;
                    return (
                      <button
                        key={lane}
                        type="button"
                        onClick={() => handleLaneHit(lane)}
                        className={`relative h-24 rounded-2xl border transition-all duration-100 flex flex-col items-center justify-center gap-1 ${
                          kind === "cyan"
                            ? "bg-cyan-500/25 border-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.45)] scale-[1.03]"
                            : kind === "violet"
                              ? "bg-violet-500/30 border-violet-300 shadow-[0_0_28px_rgba(139,92,246,0.5)] scale-[1.03]"
                              : kind === "glitch"
                                ? "bg-rose-500/25 border-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.45)]"
                                : "bg-white/5 border-white/10 hover:bg-white/10"
                        }`}
                      >
                        <span className="text-[10px] text-slate-500">NODE 0{lane + 1}</span>
                        <span className="text-xs font-bold tracking-wider text-white">
                          {kind === "cyan"
                            ? "DATA +10"
                            : kind === "violet"
                              ? "QUANTUM +25"
                              : kind === "glitch"
                                ? "FIREWALL!"
                                : "IDLE"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {gameState === "over" && (
                <div className="text-center space-y-3 my-auto">
                  <div className="text-[10px] tracking-widest text-cyan-300">
                    TRANSMISSION COMPLETE
                  </div>
                  <div className="text-3xl font-extrabold text-white">{score} PTS</div>
                  <div className="inline-block rounded-full bg-violet-500/20 border border-violet-400/40 px-3 py-1 text-[11px] text-violet-200">
                    RANK: {getRank(score)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    HIGH SCORE: {Math.max(score, highScore)}
                  </div>
                  <button
                    type="button"
                    onClick={startGame}
                    className="w-full rounded-xl bg-linear-to-r from-cyan-400 to-violet-500 py-2.5 text-xs font-bold text-slate-950 tracking-widest hover:opacity-95 transition-opacity"
                  >
                    PLAY AGAIN
                  </button>
                </div>
              )}

              <div className="text-center text-[10px] text-slate-500">
                KEYS 1–4 OR CLICK • ENABLE SFX IN NAVBAR
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating Toggle Pill */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setOpen((prev) => !prev);
        }}
        data-cursor="RAJAT.OS"
        aria-label={open ? "Close RAJAT.OS assistant and mini-game" : "Open RAJAT.OS assistant and mini-game"}
        aria-expanded={open}
        aria-controls="rajat-os-panel"
        className="glass-hud group inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 border border-cyan-400/35 hover:border-cyan-300/70 shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-105 transition-all"
      >
        <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
        </span>
        <Sparkles className="w-4 h-4 text-cyan-300" aria-hidden="true" />
        <span className="font-mono text-xs font-semibold tracking-widest text-white">
          RAJAT<span className="text-cyan-400">.OS</span>
        </span>
        <span className="hidden sm:inline rounded-md bg-violet-500/20 border border-violet-400/30 px-1.5 py-0.5 font-mono text-[9px] text-violet-200">
          AI + PLAY
        </span>
      </button>
    </div>
  );
}
