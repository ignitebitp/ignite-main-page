'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';

interface TreeParticle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: '0' | '1';
  size: number;
  color: string;
  alpha: number;
  phase: number;
  speed: number;
  layer: 'root' | 'trunk' | 'branch' | 'canopy' | 'rain';
}

const DARK_PALETTE = [
  { color: '232, 132, 91', weight: 0.40 },
  { color: '255, 172, 128', weight: 0.30 },
  { color: '212, 98, 54', weight: 0.20 },
  { color: '255, 210, 180', weight: 0.10 },
];

const LIGHT_PALETTE = [
  { color: '180, 78, 42', weight: 0.40 },
  { color: '216, 104, 62', weight: 0.30 },
  { color: '146, 56, 28', weight: 0.20 },
  { color: '225, 124, 82', weight: 0.10 },
];

function pickWeightedColor(palette: typeof DARK_PALETTE): string {
  const r = Math.random();
  let acc = 0;
  for (const stop of palette) {
    acc += stop.weight;
    if (r <= acc) return stop.color;
  }
  return palette[0].color;
}

/**
 * Interactive Binary Rain Bonsai Tree canvas rendered behind the landing page.
 * Shapes 0/1 particles into roots, trunk, branches, and canopy, reacting to
 * mouse proximity and scroll progress.
 */
const BinaryRainTree: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let particles: TreeParticle[] = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let scrollProgress = 0;

    const buildBonsaiParticles = (w: number, h: number) => {
      particles = [];
      const palette = themeRef.current === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
      const isMobile = w < 768;

      // Anchor bonsai on the right half on desktop, centered-bottom on mobile
      const anchorX = isMobile ? w * 0.5 : w * 0.72;
      const baseBottomY = h * 0.86;
      const treeHeight = Math.min(h * 0.68, isMobile ? 360 : 540);
      const scale = treeHeight / 500;

      const addParticle = (
        px: number,
        py: number,
        layer: TreeParticle['layer'],
        alphaBase: number,
        sizeBase: number
      ) => {
        particles.push({
          baseX: px,
          baseY: py,
          x: px,
          y: py,
          vx: 0,
          vy: 0,
          char: Math.random() > 0.5 ? '1' : '0',
          size: sizeBase + Math.random() * 3,
          color: pickWeightedColor(palette),
          alpha: alphaBase * (0.65 + Math.random() * 0.35),
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.8,
          layer,
        });
      };

      // 1. Roots (flaring outward at base)
      const rootCount = isMobile ? 35 : 70;
      for (let i = 0; i < rootCount; i++) {
        const t = Math.random();
        const side = Math.random() > 0.5 ? 1 : -1;
        const rx = anchorX + side * Math.pow(t, 1.1) * 140 * scale + (Math.random() - 0.5) * 16;
        const ry = baseBottomY + t * 22 * scale + (Math.random() - 0.5) * 10;
        addParticle(rx, ry, 'root', 0.45, 10);
      }

      // 2. Curved organic bonsai trunk (S-curve)
      const trunkCount = isMobile ? 75 : 140;
      for (let i = 0; i < trunkCount; i++) {
        const t = i / trunkCount;
        const curveX = Math.sin(t * Math.PI * 1.35) * 42 * scale - t * 24 * scale;
        const width = (1 - t * 0.68) * 34 * scale;
        const tx = anchorX + curveX + (Math.random() - 0.5) * width;
        const ty = baseBottomY - t * 260 * scale;
        addParticle(tx, ty, 'trunk', 0.65, 11);
      }

      // 3. Primary & secondary branches
      const branches = [
        { startT: 0.52, angle: -2.45, len: 135 },
        { startT: 0.65, angle: -0.65, len: 145 },
        { startT: 0.78, angle: -2.15, len: 115 },
        { startT: 0.88, angle: -1.15, len: 105 },
        { startT: 0.96, angle: -1.58, len: 85 },
      ];

      const canopyCenters: { x: number; y: number; rx: number; ry: number }[] = [];

      branches.forEach((b) => {
        const originX =
          anchorX + Math.sin(b.startT * Math.PI * 1.35) * 42 * scale - b.startT * 24 * scale;
        const originY = baseBottomY - b.startT * 260 * scale;
        const steps = isMobile ? 16 : 30;
        let endX = originX;
        let endY = originY;

        for (let s = 0; s < steps; s++) {
          const st = s / steps;
          const bx = originX + Math.cos(b.angle) * b.len * st * scale;
          const by = originY + Math.sin(b.angle) * b.len * st * scale - Math.sin(st * Math.PI) * 14 * scale;
          addParticle(bx + (Math.random() - 0.5) * 8, by + (Math.random() - 0.5) * 8, 'branch', 0.55, 10);
          if (s === steps - 1) {
            endX = bx;
            endY = by;
          }
        }

        canopyCenters.push({
          x: endX,
          y: endY - 12 * scale,
          rx: (68 + Math.random() * 28) * scale,
          ry: (32 + Math.random() * 16) * scale,
        });
      });

      // 4. Canopy foliage pads (elliptical clouds of 0s and 1s)
      const perPad = isMobile ? 38 : 75;
      canopyCenters.forEach((pad) => {
        for (let i = 0; i < perPad; i++) {
          const theta = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random());
          const cx = pad.x + Math.cos(theta) * pad.rx * rad;
          const cy = pad.y + Math.sin(theta) * pad.ry * rad;
          addParticle(cx, cy, 'canopy', 0.58, 10);
        }
      });

      // 5. Gentle falling binary rain motes around canopy
      const rainCount = isMobile ? 20 : 45;
      for (let i = 0; i < rainCount; i++) {
        const rx = anchorX + (Math.random() - 0.5) * 380 * scale;
        const ry = baseBottomY - Math.random() * 440 * scale;
        addParticle(rx, ry, 'rain', 0.25, 9);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBonsaiParticles(w, h);
    };

    const renderFrame = (time: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const t = time * 0.001;
      const scrollDrift = scrollProgress * 90;
      const palette = themeRef.current === 'light' ? LIGHT_PALETTE : DARK_PALETTE;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Occasional bit flip
        if (!prefersReducedMotion && Math.random() < 0.006) {
          p.char = p.char === '1' ? '0' : '1';
        }

        const sway =
          p.layer === 'canopy'
            ? Math.sin(t * p.speed + p.phase) * 3.5
            : p.layer === 'rain'
              ? 0
              : Math.sin(t * 0.6 + p.phase) * 1.2;

        let targetX = p.baseX + sway;
        let targetY =
          p.baseY -
          scrollDrift * (p.layer === 'canopy' ? 1.15 : p.layer === 'trunk' ? 0.85 : 0.6);

        if (p.layer === 'rain' && !prefersReducedMotion) {
          p.baseY += 0.45 * p.speed;
          if (p.baseY > h * 0.9) {
            p.baseY = h * 0.22 + Math.random() * 60;
          }
          targetY = p.baseY;
        }

        // Mouse proximity repulsion
        if (mouse.active && !prefersReducedMotion) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const radius = 120;
          if (dist < radius && dist > 0.01) {
            const force = (1 - dist / radius) * 18;
            p.vx += (dx / dist) * force * 0.14;
            p.vy += (dy / dist) * force * 0.14;
          }
        }

        p.vx += (targetX - p.x) * 0.08;
        p.vy += (targetY - p.y) * 0.08;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        // Re-tint smoothly when theme switches
        if (prefersReducedMotion) {
          p.color = palette[i % palette.length].color;
        }

        const pulseAlpha =
          p.alpha * (0.82 + 0.18 * Math.sin(t * 1.4 + p.phase));

        ctx.font = `600 ${p.size}px "JetBrains Mono", monospace`;
        ctx.fillStyle = `rgba(${p.color}, ${pulseAlpha.toFixed(3)})`;
        ctx.fillText(p.char, p.x, p.y);
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(renderFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    resize();
    handleScroll();

    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      animationId = requestAnimationFrame(renderFrame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 opacity-75"
    />
  );
};

export default BinaryRainTree;
