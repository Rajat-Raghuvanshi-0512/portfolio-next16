"use client";

import { useRef, useEffect, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [isPointer, setIsPointer] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>("");

  const [isTouchDevice] = useState(() => {
    if (typeof window === "undefined") return false;
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  });

  const [isHidden, setIsHidden] = useState(isTouchDevice);

  // Smooth 120fps cursor follow using gsap.quickTo
  useGSAP(() => {
    if (
      !cursorRef.current ||
      !cursorDotRef.current ||
      !lensRef.current ||
      !labelRef.current
    )
      return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
      const xCursor = gsap.quickTo(cursorRef.current, "x", {
        duration: 0.4,
        ease: "power3.out",
      });
      const yCursor = gsap.quickTo(cursorRef.current, "y", {
        duration: 0.4,
        ease: "power3.out",
      });

      const xDot = gsap.quickTo(cursorDotRef.current, "x", {
        duration: 0.08,
        ease: "power2.out",
      });
      const yDot = gsap.quickTo(cursorDotRef.current, "y", {
        duration: 0.08,
        ease: "power2.out",
      });

      const xLens = gsap.quickTo(lensRef.current, "x", {
        duration: 0.5,
        ease: "power3.out",
      });
      const yLens = gsap.quickTo(lensRef.current, "y", {
        duration: 0.5,
        ease: "power3.out",
      });

      const xLabel = gsap.quickTo(labelRef.current, "x", {
        duration: 0.25,
        ease: "power3.out",
      });
      const yLabel = gsap.quickTo(labelRef.current, "y", {
        duration: 0.25,
        ease: "power3.out",
      });

      const moveCursor = (e: MouseEvent) => {
        let targetX = e.clientX;
        let targetY = e.clientY;

        const targetEl = e.target as HTMLElement | null;
        const button = targetEl?.closest("button") as HTMLElement | null;
        if (button) {
          const rect = button.getBoundingClientRect();
          const buttonCenterX = rect.left + rect.width / 2;
          const buttonCenterY = rect.top + rect.height / 2;
          const pullStrength = 0.22;
          targetX += (buttonCenterX - e.clientX) * pullStrength;
          targetY += (buttonCenterY - e.clientY) * pullStrength;
        }

        xCursor(targetX);
        yCursor(targetY);
        xDot(e.clientX);
        yDot(e.clientY);
        xLens(e.clientX);
        yLens(e.clientY);
        xLabel(e.clientX + 20);
        yLabel(e.clientY + 20);
      };

      window.addEventListener("mousemove", moveCursor, { passive: true });

      return () => {
        window.removeEventListener("mousemove", moveCursor);
      };
    });

    return () => mm.revert();
  });

  // Delegated hover & contextual data-cursor detection
  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labeledEl = target.closest("[data-cursor]") as HTMLElement | null;
      const interactiveEl = target.closest(
        "a, button, input, textarea, .cursor-pointer, .project-card, .skill-card"
      );

      if (labeledEl) {
        setCursorLabel(labeledEl.dataset.cursor || "");
        setIsPointer(true);
      } else if (interactiveEl) {
        setCursorLabel("");
        setIsPointer(true);
      } else {
        setCursorLabel("");
        setIsPointer(false);
      }
    };

    const handleMouseEnterWindow = () => setIsHidden(false);
    const handleMouseLeaveWindow = () => setIsHidden(true);

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseenter", handleMouseEnterWindow);
    document.addEventListener("mouseleave", handleMouseLeaveWindow);

    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseenter", handleMouseEnterWindow);
      document.removeEventListener("mouseleave", handleMouseLeaveWindow);
    };
  }, []);

  useGSAP(() => {
    if (!cursorRef.current || !lensRef.current) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
      gsap.to(cursorRef.current, {
        scale: isPointer ? 0.35 : 1,
        opacity: isPointer ? 0.5 : 1,
        duration: 0.25,
        ease: "power2.out",
      });

      gsap.to(lensRef.current, {
        scale: isPointer ? 1 : 0,
        opacity: isPointer ? 1 : 0,
        duration: 0.45,
        ease: "elastic.out(1, 0.55)",
      });
    });

    return () => mm.revert();
  }, [isPointer]);

  useGSAP(() => {
    if (!cursorRef.current) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
      gsap.to(cursorRef.current, {
        opacity: isHidden ? 0 : 1,
        duration: 0.2,
      });
    });

    return () => mm.revert();
  }, [isHidden]);

  return (
    <>
      {/* Main Cursor Circle */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-9 h-9 pointer-events-none z-9999 hidden md:block motion-reduce:hidden"
        style={{
          transform: "translate(-50%, -50%)",
        }}
      >
        <div
          className={`absolute inset-0 rounded-full border transition-all duration-300 ${
            isPointer
              ? "border-cyan-300 bg-cyan-400/15"
              : "border-cyan-400/50 bg-transparent"
          }`}
        />
      </div>

      {/* Cursor Dot */}
      <div
        ref={cursorDotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-1.5 h-1.5 pointer-events-none z-9999 hidden md:block motion-reduce:hidden"
        style={{
          transform: "translate(-50%, -50%)",
        }}
      >
        <div className="w-full h-full rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
      </div>

      {/* Contextual HUD Label Pill */}
      <div
        ref={labelRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 pointer-events-none z-9999 hidden md:block motion-reduce:hidden transition-opacity duration-200 ${
          cursorLabel && !isHidden ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="inline-block rounded-md bg-[#050816]/90 backdrop-blur-md border border-cyan-400/40 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-cyan-200 uppercase shadow-[0_0_15px_rgba(34,211,238,0.25)]">
          {cursorLabel}
        </span>
      </div>

      {/* Futuristic Crosshair Lens */}
      <div
        ref={lensRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-24 h-24 pointer-events-none z-9998 hidden md:block motion-reduce:hidden"
        style={{
          transform: "translate(-50%, -50%) scale(0)",
          opacity: 0,
        }}
      >
        <div className="absolute inset-0 rounded-full">
          <div className="absolute inset-0 rounded-full bg-linear-to-br from-cyan-500 via-indigo-500 to-violet-500 opacity-45 blur-xl animate-pulse-slow" />
          <div className="absolute inset-2 rounded-full border border-cyan-300/40" />
        </div>

        <div className="absolute inset-3.5 rounded-full overflow-hidden border border-cyan-300/50 shadow-[0_0_25px_rgba(34,211,238,0.25)]">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              backdropFilter: "brightness(1.25) contrast(1.1) saturate(1.2)",
              WebkitBackdropFilter:
                "brightness(1.25) contrast(1.1) saturate(1.2)",
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-10 h-10">
              <div className="absolute top-1/2 left-0 w-full h-px bg-cyan-300/35" />
              <div className="absolute left-1/2 top-0 w-px h-full bg-cyan-300/35" />
            </div>
          </div>
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div
              className="absolute inset-0 bg-linear-to-r from-transparent via-cyan-300/30 to-transparent animate-rotate-slow"
              style={{ width: "200%", height: "2px", left: "-50%", top: "50%" }}
            />
          </div>
        </div>

        <div className="absolute inset-2.5">
          <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-300/70 rounded-tl-md" />
          <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-300/70 rounded-tr-md" />
          <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-300/70 rounded-bl-md" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-300/70 rounded-br-md" />
        </div>
      </div>

      <style jsx global>{`
        @media (min-width: 769px) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
          * {
            cursor: none !important;
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 0.35;
            transform: scale(1);
          }
          50% {
            opacity: 0.55;
            transform: scale(1.05);
          }
        }

        @keyframes rotate-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-rotate-slow {
          animation: rotate-slow 8s linear infinite;
        }
      `}</style>
    </>
  );
}
