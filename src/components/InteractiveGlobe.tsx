"use client";

import { useEffect, useRef } from "react";

interface Hub {
  name: string;
  lat: number;
  lon: number;
  primary?: boolean;
}

const HUBS: Hub[] = [
  { name: "CHANDIGARH", lat: 30.7333, lon: 76.7794, primary: true },
  { name: "SAN FRANCISCO", lat: 37.7749, lon: -122.4194 },
  { name: "LONDON", lat: 51.5072, lon: -0.1276 },
  { name: "DUBAI", lat: 25.2048, lon: 55.2708 },
  { name: "SINGAPORE", lat: 1.3521, lon: 103.8198 },
  { name: "TOKYO", lat: 35.6762, lon: 139.6503 },
];

function latLonToVec3(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const x = Math.cos(lat) * Math.sin(lon);
  const y = Math.sin(lat);
  const z = Math.cos(lat) * Math.cos(lon);
  return [x, y, z];
}

export function InteractiveGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Generate Fibonacci sphere dots
    const dotCount = 460;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const sphereDots: [number, number, number][] = [];
    for (let i = 0; i < dotCount; i++) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      sphereDots.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
    }

    const hubVecs = HUBS.map((h) => ({ ...h, vec: latLonToVec3(h.lat, h.lon) }));
    const originVec = hubVecs[0].vec;

    // Precompute elevated great-circle arc samples from Chandigarh to each hub
    const arcs = hubVecs.slice(1).map((target, idx) => {
      const pts: [number, number, number][] = [];
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = originVec[0] * (1 - t) + target.vec[0] * t;
        const y = originVec[1] * (1 - t) + target.vec[1] * t;
        const z = originVec[2] * (1 - t) + target.vec[2] * t;
        const len = Math.hypot(x, y, z) || 1;
        const lift = 1 + Math.sin(t * Math.PI) * 0.22;
        pts.push([(x / len) * lift, (y / len) * lift, (z / len) * lift]);
      }
      return { pts, phase: idx * 0.65 };
    });

    // Initial rotation facing India
    let rotY = -1.25;
    let rotX = 0.35;
    let velY = 0.0045;
    let velX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let isVisible = true;
    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 300;
      height = canvas.clientHeight || 300;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.006;
      rotY += velY;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const project = (v: [number, number, number], radius: number, cx: number, cy: number) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = v[0] * cosY + v[2] * sinY;
      const z1 = -v[0] * sinY + v[2] * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;

      const persp = 2.6 / (2.6 - z2 * 0.7);
      return {
        sx: cx + x1 * radius * persp,
        sy: cy - y2 * radius * persp,
        z: z2,
      };
    };

    let time = 0;

    const render = () => {
      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(render);
      }
      if (!isVisible) return;

      time += 0.016;
      if (!dragging && !prefersReducedMotion) {
        rotY += velY;
        rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
        velY = velY * 0.96 + 0.0035 * 0.04;
        velX *= 0.92;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.39;

      // Atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.25);
      halo.addColorStop(0, "rgba(34, 211, 238, 0.14)");
      halo.addColorStop(0.6, "rgba(139, 92, 246, 0.07)");
      halo.addColorStop(1, "rgba(3, 3, 8, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Subtle rim circle
      ctx.strokeStyle = "rgba(34, 211, 238, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Fibonacci dots
      for (const dot of sphereDots) {
        const p = project(dot, radius, cx, cy);
        const depth = (p.z + 1) * 0.5;
        if (depth < 0.12) continue;
        const size = 0.7 + depth * 1.4;
        const alpha = 0.12 + depth * 0.55;
        ctx.fillStyle = `rgba(148, 226, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw glowing animated arcs from Chandigarh
      for (const arc of arcs) {
        ctx.beginPath();
        let started = false;
        for (const pt of arc.pts) {
          const p = project(pt, radius, cx, cy);
          if (p.z > -0.15) {
            if (!started) {
              ctx.moveTo(p.sx, p.sy);
              started = true;
            } else {
              ctx.lineTo(p.sx, p.sy);
            }
          }
        }
        ctx.strokeStyle = "rgba(139, 92, 246, 0.32)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Traveling cyan data packet along the arc
        const tIdx = Math.floor(((time * 0.45 + arc.phase) % 1) * (arc.pts.length - 1));
        const pkt = project(arc.pts[tIdx], radius, cx, cy);
        if (pkt.z > 0) {
          ctx.fillStyle = "#67e8f9";
          ctx.beginPath();
          ctx.arc(pkt.sx, pkt.sy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw hub beacons
      for (const hub of hubVecs) {
        const p = project(hub.vec, radius, cx, cy);
        if (p.z < -0.05) continue;
        if (hub.primary) {
          const pulse = (time * 1.4) % 1;
          ctx.strokeStyle = `rgba(34, 211, 238, ${1 - pulse})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 4 + pulse * 14, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = "#22d3ee";
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = "600 10px monospace";
          ctx.fillStyle = "#a5f3fc";
          ctx.fillText("CHANDIGARH • HQ", p.sx + 9, p.sy + 3);
        } else {
          ctx.fillStyle = "#a78bfa";
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <div
      data-cursor="SPIN GLOBE"
      className="relative w-full h-64 sm:h-72 flex items-center justify-center select-none"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive 3D globe showing global remote connectivity from Chandigarh, India"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
      <div className="pointer-events-none absolute bottom-2 right-3 font-mono text-[10px] tracking-widest text-cyan-300/70 uppercase">
        DRAG TO SPIN • GLOBAL REMOTE READY
      </div>
    </div>
  );
}
