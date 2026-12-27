"use client";

import { useEffect, useRef } from "react";
import { soundEngine } from "@/lib/sound";

type Vec3 = [number, number, number];

// Golden ratio icosahedron vertices & edges
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_ICO: Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const ICO_VERTS: Vec3[] = RAW_ICO.map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});

const ICO_EDGES: [number, number][] = [];
for (let i = 0; i < ICO_VERTS.length; i++) {
  for (let j = i + 1; j < ICO_VERTS.length; j++) {
    const d = Math.hypot(
      ICO_VERTS[i][0] - ICO_VERTS[j][0],
      ICO_VERTS[i][1] - ICO_VERTS[j][1],
      ICO_VERTS[i][2] - ICO_VERTS[j][2]
    );
    if (d < 1.1) ICO_EDGES.push([i, j]);
  }
}

// Nested octahedron core
const OCT_VERTS: Vec3[] = [
  [0.52, 0, 0],
  [-0.52, 0, 0],
  [0, 0.52, 0],
  [0, -0.52, 0],
  [0, 0, 0.52],
  [0, 0, -0.52],
];

const OCT_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

export function QuantumPrism3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rotX = 0.4;
    let rotY = 0.6;
    let velX = 0.002;
    let velY = 0.007;
    let pulse = 0;
    let dragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPos = { x: 0, y: 0 };
    let isVisible = true;
    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 240;
      height = canvas.clientHeight || 240;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPos = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      lastPos = { x: e.clientX, y: e.clientY };
      velY = dx * 0.012;
      velX = dy * 0.012;
      rotY += velY;
      rotX += velX;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (moved < 6) {
        // Click triggers harmonic 3D expansion pulse
        pulse = 1;
        velY += 0.06;
        soundEngine.playChime();
      }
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

    const project = (
      v: Vec3,
      rx: number,
      ry: number,
      scale: number,
      cx: number,
      cy: number
    ) => {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = v[0] * cosY + v[2] * sinY;
      const z1 = -v[0] * sinY + v[2] * cosY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;

      const persp = 3.1 / (3.1 - z2);
      return {
        sx: cx + x1 * scale * persp,
        sy: cy - y2 * scale * persp,
        z: z2,
      };
    };

    let t = 0;

    const render = () => {
      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(render);
      }
      if (!isVisible) return;

      t += 0.016;
      pulse *= 0.92;

      if (!dragging && !prefersReducedMotion) {
        rotY += velY;
        rotX += velX;
        velY = velY * 0.96 + 0.006 * 0.04;
        velX = velX * 0.95 + 0.002 * 0.05;
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.34;
      const expand = 1 + pulse * 0.22;

      // Ambient center core glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseRadius * 1.45);
      glow.addColorStop(0, `rgba(34, 211, 238, ${0.28 + pulse * 0.25})`);
      glow.addColorStop(0.5, "rgba(139, 92, 246, 0.10)");
      glow.addColorStop(1, "rgba(3, 3, 8, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Draw counter-rotating inner octahedron
      const octProj = OCT_VERTS.map((v) =>
        project(v, -rotX * 1.3, -rotY * 1.4, baseRadius * (1 + pulse * 0.35), cx, cy)
      );
      for (const [a, b] of OCT_EDGES) {
        const pa = octProj[a];
        const pb = octProj[b];
        const depth = ((pa.z + pb.z) * 0.5 + 1) * 0.5;
        ctx.strokeStyle = `rgba(167, 139, 250, ${0.25 + depth * 0.55})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // Draw outer icosahedron edges
      const icoProj = ICO_VERTS.map((v) =>
        project(v, rotX, rotY, baseRadius * expand, cx, cy)
      );
      for (const [a, b] of ICO_EDGES) {
        const pa = icoProj[a];
        const pb = icoProj[b];
        const depth = ((pa.z + pb.z) * 0.5 + 1) * 0.5;
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.18 + depth * 0.65})`;
        ctx.lineWidth = 1.1 + depth * 0.6;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // Draw glowing vertex nodes
      for (let i = 0; i < icoProj.length; i++) {
        const p = icoProj[i];
        const depth = (p.z + 1) * 0.5;
        const r = 1.8 + depth * 2.2 + pulse * 1.2;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(196, 181, 253, ${0.4 + depth * 0.6})`
            : `rgba(103, 232, 249, ${0.4 + depth * 0.6})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle orbiting ring ellipse
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(t * 0.4) * 0.25 - 0.2);
      ctx.strokeStyle = `rgba(34, 211, 238, ${0.18 + pulse * 0.35})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * 1.26, baseRadius * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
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
      data-cursor="SPIN / PULSE"
      className="relative w-full h-56 flex items-center justify-center select-none"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive 3D wireframe quantum prism"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
      <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-widest text-cyan-300/70 uppercase whitespace-nowrap">
        DRAG TO SPIN • CLICK TO RESONATE
      </div>
    </div>
  );
}
