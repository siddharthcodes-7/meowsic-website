"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  phase: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  type: 0 | 1 | 2; // 0: micro-dot, 1: hairline ring, 2: micro-dash
  colorIdx: 0 | 1 | 2 | 3; // 0: silver-white, 1: ice cyan, 2: cobalt, 3: crimson
  baseRadius: number;
  baseAlpha: number;
}

const HUE_PALETTE = [
  { rgb: "245, 245, 247" }, // 70% pure silver-white
  { rgb: "100, 210, 255" }, // 15% ice cyan (#64D2FF)
  { rgb: "30, 107, 255" }, // 9% cobalt (#1E6BFF)
  { rgb: "254, 3, 69" }, // 6% Meowsic crimson (#FE0345)
] as const;

export default function AntigravityCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = mediaQuery.matches;

    const ctx = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });
    if (!ctx) return;

    let animationFrameId = 0;
    let disposed = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let exclusionRadius = 185;
    let logoDocX = 0;
    let logoDocY = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    let scrollY = window.scrollY;

    // Pre-rendered crisp sprite cache (zero fuzzy oversized blobs)
    const SPRITE_SIZE = 32;
    const sprites: HTMLCanvasElement[][] = HUE_PALETTE.map(({ rgb }) => {
      const spriteDot = document.createElement("canvas");
      const spriteRing = document.createElement("canvas");
      const spriteDash = document.createElement("canvas");

      spriteDot.width = SPRITE_SIZE;
      spriteDot.height = SPRITE_SIZE;
      spriteRing.width = SPRITE_SIZE;
      spriteRing.height = SPRITE_SIZE;
      spriteDash.width = SPRITE_SIZE;
      spriteDash.height = SPRITE_SIZE;

      // Crisp luminous micro-dot with tight core falloff
      const dotCtx = spriteDot.getContext("2d");
      if (dotCtx) {
        const half = SPRITE_SIZE / 2;
        const grad = dotCtx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(${rgb}, 1)`);
        grad.addColorStop(0.28, `rgba(${rgb}, 0.85)`);
        grad.addColorStop(0.55, `rgba(${rgb}, 0.16)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        dotCtx.fillStyle = grad;
        dotCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      }

      // Ultra-fine 0.8px hairline ring
      const ringCtx = spriteRing.getContext("2d");
      if (ringCtx) {
        ringCtx.strokeStyle = `rgba(${rgb}, 0.88)`;
        ringCtx.lineWidth = 0.85;
        ringCtx.beginPath();
        ringCtx.arc(SPRITE_SIZE / 2, SPRITE_SIZE / 2, SPRITE_SIZE / 2 - 3, 0, Math.PI * 2);
        ringCtx.stroke();
      }

      // Minimal micro-dash
      const dashCtx = spriteDash.getContext("2d");
      if (dashCtx) {
        dashCtx.fillStyle = `rgba(${rgb}, 0.82)`;
        dashCtx.beginPath();
        dashCtx.roundRect(SPRITE_SIZE / 2 - 4, SPRITE_SIZE / 2 - 1.2, 8, 2.4, 1.2);
        dashCtx.fill();
      }

      return [spriteDot, spriteRing, spriteDash];
    });

    let particles: Particle[] = [];

    const measureLogoAnchor = (w: number, h: number) => {
      exclusionRadius = w < 768 ? 130 : 185;
      const logoEl = document.getElementById("hero-logo-stage");
      if (logoEl) {
        const rect = logoEl.getBoundingClientRect();
        logoDocX = rect.left + rect.width / 2;
        logoDocY = rect.top + window.scrollY + rect.height / 2;
      } else {
        logoDocX = w / 2;
        logoDocY = h * 0.36;
      }
    };

    const initParticles = (w: number, h: number) => {
      const isMobile = w < 768;
      const count = isMobile ? 80 : 180;
      const centerX = w / 2;
      const centerY = h / 2;

      particles = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const minR = exclusionRadius + 16;
        const maxR = Math.max(w, h) * 0.65;
        const orbitRadius = minR + Math.pow(Math.random(), 0.72) * Math.max(80, maxR - minR);

        const homeX = centerX + Math.cos(angle) * orbitRadius;
        const homeY = centerY + Math.sin(angle) * orbitRadius;

        const z = 0.3 + Math.random() * 2.1; // z in [0.3, 2.4]
        const typeRand = Math.random();
        const type: 0 | 1 | 2 = typeRand > 0.84 ? 1 : typeRand > 0.72 ? 2 : 0;

        // 70% silver-white, 15% ice cyan, 9% cobalt, 6% crimson
        const hueRand = Math.random();
        const colorIdx: 0 | 1 | 2 | 3 =
          hueRand < 0.7 ? 0 : hueRand < 0.85 ? 1 : hueRand < 0.94 ? 2 : 3;

        particles.push({
          homeX,
          homeY,
          x: homeX + (Math.random() - 0.5) * 24,
          y: homeY + (Math.random() - 0.5) * 24,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          z,
          phase: Math.random() * Math.PI * 2,
          orbitAngle: angle,
          orbitRadius,
          orbitSpeed: (Math.random() - 0.5) * 0.00032,
          type,
          colorIdx,
          baseRadius:
            type === 0
              ? 1.0 + Math.random() * 1.4 // 1px - 2.4px crisp micro-dots
              : type === 1
                ? 3.0 + Math.random() * 2.2 // ultra-fine hairline rings
                : 1.8 + Math.random() * 1.4,
          baseAlpha: colorIdx === 0 ? 0.28 + Math.random() * 0.5 : 0.34 + Math.random() * 0.48,
        });
      }
    };

    const renderStaticStarfield = () => {
      ctx.clearRect(0, 0, width, height);
      const focalLength = 2.0;
      const logoScreenY = logoDocY - scrollY;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const scale = focalLength / (focalLength + p.z);
        const radius = p.baseRadius * scale;

        // Keep static reduced-motion starfield strictly outside logo exclusion ring
        const distToLogo = Math.hypot(p.homeX - logoDocX, p.homeY - logoScreenY);
        if (distToLogo < exclusionRadius) continue;

        const alpha = p.baseAlpha * scale * 0.72;
        ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
        const sprite = sprites[p.colorIdx][p.type];
        const drawSize = p.type === 0 ? radius * 2.4 : radius * 2.8;
        ctx.drawImage(
          sprite,
          p.homeX - drawSize / 2,
          p.homeY - drawSize / 2,
          drawSize,
          drawSize
        );
      }
      ctx.globalAlpha = 1.0;
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureLogoAnchor(width, height);
      initParticles(width, height);

      if (prefersReducedMotion) {
        renderStaticStarfield();
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    document.fonts?.ready.then(() => {
      if (!disposed) measureLogoAnchor(width, height);
    });

    const handlePointerMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handlePointerLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });

    let lastTime = performance.now();
    const focalLength = 2.0;
    const R_REPULSION = 170;

    const tick = (currentTime: number) => {
      if (prefersReducedMotion) {
        animationFrameId = 0;
        return;
      }

      const dt = Math.min((currentTime - lastTime) / 1000, 0.05);
      lastTime = currentTime;
      const t = currentTime * 0.001;

      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const logoScreenY = logoDocY - scrollY;
      const logoVisible =
        logoScreenY > -exclusionRadius && logoScreenY < height + exclusionRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const scale = focalLength / (focalLength + p.z);

        // 1. Slow orbital drift around center
        p.orbitAngle += p.orbitSpeed * (dt * 60);
        p.homeX = centerX + Math.cos(p.orbitAngle) * p.orbitRadius;
        p.homeY = centerY + Math.sin(p.orbitAngle) * p.orbitRadius;

        // 2. Zero-gravity harmonic drift
        p.vy += Math.sin(t + p.phase) * 0.004 * scale * (dt * 60);
        p.vx += Math.cos(t * 0.8 + p.phase) * 0.003 * scale * (dt * 60);

        // 3. Spring pull toward home coordinate
        p.vx += (p.homeX - p.x) * 0.028 * (dt * 60);
        p.vy += (p.homeY - p.y) * 0.028 * (dt * 60);

        // 4. Inverse-square cursor magnetic repulsion within R = 170px
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < R_REPULSION && dist > 0.001) {
            const force = 2.4 * Math.pow(1 - dist / R_REPULSION, 2) * scale;
            p.vx += (dx / dist) * force * (dt * 60);
            p.vy += (dy / dist) * force * (dt * 60);
          }
        }

        // 5. Velocity damping (0.88 per frame)
        const damping = Math.pow(0.88, dt * 60);
        p.vx *= damping;
        p.vy *= damping;

        p.x += p.vx * (dt * 60);
        p.y += p.vy * (dt * 60);

        // 6. Scroll parallax
        const parallaxOffsetY = (scrollY * 0.15 * scale) % (height * 1.5);
        let screenY = p.y - parallaxOffsetY;

        if (screenY < -60) screenY += height + 120;
        else if (screenY > height + 60) screenY -= height + 120;

        // 7. Soft Orbital Exclusion Zone around hero logo
        let exclusionAlpha = 1.0;
        if (logoVisible) {
          const ldx = p.x - logoDocX;
          const ldy = screenY - logoScreenY;
          const ldist = Math.hypot(ldx, ldy);
          const outerBand = exclusionRadius + 24;

          if (ldist < outerBand && ldist > 0.001) {
            const nx = ldx / ldist;
            const ny = ldy / ldist;
            const push = Math.pow(1 - Math.min(1, ldist / outerBand), 1.6) * 2.2;
            // Radial repulsion + gentle orbital tangent flow around the icon
            p.vx += (nx * push - ny * push * 0.32) * (dt * 60);
            p.vy += (ny * push + nx * push * 0.32) * (dt * 60);
            p.x += nx * push * 0.85;
            p.y += ny * push * 0.85;

            if (ldist < exclusionRadius) {
              exclusionAlpha = Math.max(
                0,
                (ldist - exclusionRadius * 0.72) / (exclusionRadius * 0.28)
              );
            }
          }
        }

        if (exclusionAlpha <= 0.01) continue;

        const radius = p.baseRadius * scale;
        const alpha = Math.min(1, Math.max(0.04, p.baseAlpha * scale)) * exclusionAlpha;
        const drawSize = p.type === 0 ? radius * 2.4 : radius * 2.8;

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprites[p.colorIdx][p.type],
          p.x - drawSize / 2,
          screenY - drawSize / 2,
          drawSize,
          drawSize
        );
      }

      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(tick);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
        renderStaticStarfield();
      } else {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    mediaQuery.addEventListener("change", handleMotionChange);

    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      mediaQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 block w-full h-full"
    />
  );
}
