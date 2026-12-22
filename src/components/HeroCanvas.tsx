"use client";

import { useEffect, useRef } from "react";
import { soundEngine } from "@/lib/sound";

export type HeroPhysicsMode = "constellation" | "warp" | "gravity";

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  alpha: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hue: number;
}

interface HeroCanvasProps {
  mode: HeroPhysicsMode;
}

export function HeroCanvas({ mode }: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<HeroPhysicsMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    const mouse = { x: -9999, y: -9999, active: false, down: false };
    let particles: Particle[] = [];
    const shockwaves: Shockwave[] = [];

    const createParticles = (w: number, h: number) => {
      const count = w < 768 ? 44 : 95;
      return Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * w,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        radius: Math.random() * 1.8 + 0.8,
        hue: Math.random() > 0.45 ? 190 : 265,
        alpha: Math.random() * 0.55 + 0.3,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active =
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right;
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, input, [role='dialog']")) return;
      const rect = canvas.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;

      mouse.down = true;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      shockwaves.push({
        x: sx,
        y: sy,
        radius: 10,
        maxRadius: Math.min(width, height) * 0.45,
        alpha: 0.85,
        hue: modeRef.current === "gravity" ? 265 : 190,
      });

      soundEngine.playPulse();

      // Radial impulse on nearby particles
      for (const p of particles) {
        const dx = p.x - sx;
        const dy = p.y - sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 260 && dist > 1) {
          const blast = ((260 - dist) / 260) * 6.5;
          p.vx += (dx / dist) * blast;
          p.vy += (dy / dist) * blast;
        }
      }
    };

    const handleMouseUp = () => {
      mouse.down = false;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.down = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseleave", handleMouseLeave);

    let time = 0;

    const draw = () => {
      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(draw);
      }
      if (!isVisible) return;

      time += 0.01;
      const currentMode = modeRef.current;

      // Subtle motion trail in warp/gravity modes
      if (currentMode === "warp" || currentMode === "gravity") {
        ctx.fillStyle = "rgba(3, 3, 8, 0.24)";
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      // Horizon grid in constellation mode
      if (currentMode === "constellation") {
        const horizonY = height * 0.62;
        ctx.save();
        ctx.strokeStyle = "rgba(34, 211, 238, 0.065)";
        ctx.lineWidth = 1;

        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const y = horizonY + Math.pow(t, 1.8) * (height - horizonY);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        const verticals = 14;
        const vanishX = width / 2 + (mouse.active ? (mouse.x - width / 2) * 0.04 : 0);
        for (let i = -verticals; i <= verticals; i++) {
          ctx.beginPath();
          ctx.moveTo(vanishX + (i / verticals) * width * 0.18, horizonY);
          ctx.lineTo(vanishX + (i / verticals) * width * 1.4, height);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw expanding click shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 9;
        sw.alpha *= 0.93;
        if (sw.alpha < 0.02 || sw.radius > sw.maxRadius) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `hsla(${sw.hue}, 95%, 68%, ${sw.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (currentMode === "warp") {
        const cx = width / 2 + (mouse.active ? (mouse.x - width / 2) * 0.2 : 0);
        const cy = height / 2 + (mouse.active ? (mouse.y - height / 2) * 0.2 : 0);
        const speed = mouse.down ? 26 : 11;

        for (const p of particles) {
          const prevZ = p.z;
          p.z -= speed;
          if (p.z <= 2) {
            p.x = Math.random() * width;
            p.y = Math.random() * height;
            p.z = width;
            continue;
          }

          const sx = (p.x - width / 2) * (width / p.z) + cx;
          const sy = (p.y - height / 2) * (width / p.z) + cy;
          const px = (p.x - width / 2) * (width / prevZ) + cx;
          const py = (p.y - height / 2) * (width / prevZ) + cy;

          const size = Math.max(0.6, (1 - p.z / width) * 2.8);
          ctx.strokeStyle = `hsla(${p.hue}, 95%, 72%, ${(1 - p.z / width) * 0.85})`;
          ctx.lineWidth = size;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        return;
      }

      // Constellation & Gravity Well modes
      const connectionDist = width < 768 ? 110 : 155;
      const mouseDist = currentMode === "gravity" ? 320 : 190;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          if (mouse.active) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);

            if (currentMode === "gravity" || mouse.down) {
              if (dist < mouseDist && dist > 12) {
                // Swirl into orbital vortex around cursor
                const pull = ((mouseDist - dist) / mouseDist) * 0.42;
                p.vx += (dx / dist) * pull - (dy / dist) * pull * 0.65;
                p.vy += (dy / dist) * pull + (dx / dist) * pull * 0.65;
              }
            } else if (dist < mouseDist && dist > 1) {
              const force = ((mouseDist - dist) / mouseDist) * 0.35;
              p.vx -= (dx / dist) * force;
              p.vy -= (dy / dist) * force;
            }
          }

          // Smooth damping so velocity settles gracefully
          p.vx *= 0.985;
          p.vy *= 0.985;

          // Maintain minimum gentle drift
          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.22) {
            p.vx += (Math.random() - 0.5) * 0.08;
            p.vy += (Math.random() - 0.5) * 0.08;
          } else if (speed > 7) {
            p.vx = (p.vx / speed) * 7;
            p.vy = (p.vy / speed) * 7;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
          } else if (p.x > width) {
            p.x = width;
            p.vx *= -1;
          }
          if (p.y < 0) {
            p.y = 0;
            p.vy *= -1;
          } else if (p.y > height) {
            p.y = height;
            p.vy *= -1;
          }
        }

        // Draw connections
        if (currentMode === "constellation") {
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
            if (dist < connectionDist) {
              const opacity = (1 - dist / connectionDist) * 0.24;
              ctx.strokeStyle = `hsla(${(p.hue + p2.hue) / 2}, 90%, 68%, ${opacity})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }

        if (mouse.active) {
          const dist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (dist < mouseDist) {
            const opacity = (1 - dist / mouseDist) * (currentMode === "gravity" ? 0.32 : 0.48);
            ctx.strokeStyle =
              currentMode === "gravity"
                ? `rgba(167, 139, 250, ${opacity})`
                : `rgba(34, 211, 238, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        const pulse = 0.78 + 0.22 * Math.sin(time * 3 + i);
        ctx.fillStyle = `hsla(${p.hue}, 95%, 74%, ${p.alpha * pulse})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full pointer-events-none"
    />
  );
}
