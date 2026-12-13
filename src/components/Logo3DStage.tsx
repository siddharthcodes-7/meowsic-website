"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useAnimationControls,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export default function Logo3DStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const pulseControls = useAnimationControls();

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Smooth spring cursor-reactive 3D tilt (±14deg X, ±16deg Y)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfig = { stiffness: 160, damping: 20, mass: 0.6 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [-1, 1], [14, -14]);
  const rotateY = useTransform(smoothX, [-1, 1], [-16, 16]);

  // Tactile click/tap 360deg Y-axis spin spring
  const spinTarget = useMotionValue(0);
  const smoothSpinY = useSpring(spinTarget, {
    stiffness: 135,
    damping: 18,
    mass: 0.75,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const onMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", onMotionChange);
    return () => mediaQuery.removeEventListener("change", onMotionChange);
  }, []);

  // Track pointer across the entire hero section for fluid 3D tilt + specular sweep
  useEffect(() => {
    if (prefersReducedMotion) return;

    const heroEl = document.getElementById("hero");
    const targetEl = heroEl ?? window;

    const updateSpecular = (clientX: number, clientY: number) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const basisRect = heroEl?.getBoundingClientRect() ?? rect;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const halfSpanX = Math.max(basisRect.width * 0.42, 180);
      const halfSpanY = Math.max(basisRect.height * 0.42, 180);

      const nx = Math.max(-1, Math.min(1, (clientX - centerX) / halfSpanX));
      const ny = Math.max(-1, Math.min(1, (clientY - centerY) / halfSpanY));
      pointerX.set(nx);
      pointerY.set(ny);

      if (sheenRef.current) {
        const sheenX = ((nx + 1) * 0.5) * 100;
        const sheenY = ((ny + 1) * 0.5) * 100;
        sheenRef.current.style.setProperty("--mx", `${sheenX.toFixed(1)}%`);
        sheenRef.current.style.setProperty("--my", `${sheenY.toFixed(1)}%`);
      }
    };

    const onPointerMove = (e: Event) => {
      const pe = e as PointerEvent;
      updateSpecular(pe.clientX, pe.clientY);
    };

    const onPointerLeave = () => {
      pointerX.set(0);
      pointerY.set(0);
      if (sheenRef.current) {
        sheenRef.current.style.setProperty("--mx", "30%");
        sheenRef.current.style.setProperty("--my", "22%");
      }
    };

    targetEl.addEventListener("pointermove", onPointerMove, { passive: true });
    targetEl.addEventListener("pointerleave", onPointerLeave);
    return () => {
      targetEl.removeEventListener("pointermove", onPointerMove);
      targetEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [prefersReducedMotion, pointerX, pointerY]);

  const handleTap = () => {
    if (prefersReducedMotion) return;
    spinTarget.set(spinTarget.get() + 360);
    void pulseControls.start({
      scale: [1, 0.94, 1.03, 1],
      transition: { duration: 0.48, ease: [0.32, 0.72, 0, 1] },
    });
  };

  return (
    <div
      id="hero-logo-stage"
      className="relative z-20 flex items-center justify-center py-3 sm:py-4 select-none"
      style={{ perspective: 1100 }}
    >
      {/* Opaque AMOLED backing disc so zero background particles bleed through */}
      <div
        aria-hidden="true"
        className="absolute w-[232px] h-[232px] sm:w-[292px] sm:h-[292px] rounded-full bg-[#000000] pointer-events-none"
      />

      {/* Tight, crisp cobalt-to-cyan optical underglow (zero muddy smudge) */}
      <div
        aria-hidden="true"
        className="absolute w-[200px] h-[200px] rounded-full blur-[56px] opacity-[0.16] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, #1E6BFF 0%, #64D2FF 48%, transparent 78%)",
        }}
      />

      {/* 3D Cursor-Reactive Tilt + Weightless Levitation Stage */}
      <motion.div
        ref={stageRef}
        onClick={handleTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleTap();
          }
        }}
        aria-label="Meowsic Liquid Glass icon — click to spin"
        style={
          prefersReducedMotion
            ? { transformStyle: "preserve-3d" }
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        className="relative w-[176px] h-[176px] sm:w-[220px] sm:h-[220px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64D2FF] rounded-[24%]"
      >
        {/* Depth-offset ultra-thin rotating prismatic rim ring at translateZ(-24px) */}
        <div
          aria-hidden="true"
          className="absolute -inset-4 sm:-inset-5 pointer-events-none"
          style={{ transform: "translateZ(-24px)" }}
        >
          <div
            className={`w-full h-full rounded-full opacity-[0.22] ${
              prefersReducedMotion ? "" : "meowsic-rim-orbit"
            }`}
            style={{
              background:
                "conic-gradient(from 40deg, rgba(30,107,255,0.75), rgba(100,210,255,0.8), rgba(254,3,69,0.55), rgba(255,255,255,0.2), rgba(30,107,255,0.75))",
              WebkitMask:
                "radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1px))",
            }}
          />
        </div>

        {/* Tactile Click Flourish Wrapper (scale pulse + 360deg Y-axis spin) */}
        <motion.div
          style={
            prefersReducedMotion
              ? { transformStyle: "preserve-3d" }
              : {
                  rotateY: smoothSpinY,
                  transformStyle: "preserve-3d",
                }
          }
          animate={pulseControls}
          className="relative w-full h-full rounded-[24%] overflow-hidden bg-[#000000] shadow-[0_24px_60px_rgba(0,0,0,0.92)]"
        >
          {/* Real full-res 1254x1254 Liquid Glass icon */}
          <Image
            src="/meowsic-logo.png"
            alt="Meowsic Liquid Glass icon"
            width={1254}
            height={1254}
            priority
            unoptimized
            className="w-full h-full object-contain pointer-events-none"
          />

          {/* Live Cursor-Tracking Specular Glass Sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24%] transition-opacity duration-300"
            style={
              {
                "--mx": "30%",
                "--my": "22%",
                mixBlendMode: "screen",
                background:
                  "radial-gradient(circle 150px at var(--mx) var(--my), rgba(255, 255, 255, 0.24) 0%, rgba(100, 210, 255, 0.08) 42%, transparent 72%)",
              } as React.CSSProperties
            }
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
