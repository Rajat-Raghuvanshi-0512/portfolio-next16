"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*<>/_";

interface ScrambleTextProps {
  text: string;
  className?: string;
  delay?: number;
  scrambleOnHover?: boolean;
}

export function ScrambleText({
  text,
  className = "",
  delay = 400,
  scrambleOnHover = true,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (frameRef.current) {
      window.cancelAnimationFrame(frameRef.current);
    }

    let iteration = 0;
    const totalLength = text.length;

    const animate = () => {
      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < iteration) return text[idx];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join("");

      setDisplay(next);
      iteration += 0.45;

      if (iteration <= totalLength) {
        frameRef.current = window.requestAnimationFrame(animate);
      } else {
        setDisplay(text);
      }
    };

    frameRef.current = window.requestAnimationFrame(animate);
  }, [text]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setTimeout(runScramble, delay);
    return () => {
      window.clearTimeout(timer);
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [delay, runScramble]);

  return (
    <span
      className={className}
      onMouseEnter={scrambleOnHover ? runScramble : undefined}
    >
      {display}
    </span>
  );
}
