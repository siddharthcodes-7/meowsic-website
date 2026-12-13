"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Compass, Layers, Palette, Sparkles } from "lucide-react";
import PhoneShowcaseUI, { type ScreenKey } from "./PhoneShowcaseUI";

interface ScrollShowcaseProps {
  availableScreens?: Partial<Record<ScreenKey, string>>;
}

const EDITORIAL_BEATS = [
  {
    id: 0,
    icon: Sparkles,
    badge: "01 • iOS 26–Inspired Liquid Glass",
    title: "Liquid Glass, Built to Breathe.",
    body: "A floating mini-player and capsule navigation dock that visibly refract scrolling artwork underneath, collapse cleanly into a compact tab button on scroll, and glide across views with 320ms GPU spring transitions.",
    specs: ["#FE0345 Active Accent", "320ms Spring", "Scroll Collapse"],
  },
  {
    id: 1,
    icon: Compass,
    badge: "02 • Discovery & Instant Search",
    title: "Discovery, Moods & Instant Search.",
    body: "Jump right back in with Start listening quick picks, curated regional and global hitlists, a floating glass search capsule with voice discovery, 5-point Star history actions, and vibrant browse mood cards.",
    specs: ["Opus Stream Resolver", "Voice Discovery", "Mood Categories"],
  },
  {
    id: 2,
    icon: Layers,
    badge: "03 • 4-Layer Instant Caching",
    title: "Offline Library & Zero-Lag Caching.",
    body: "5-point Star Favourites, offline Downloads, and 2×2 circular playlist collages backed by native Kotlin MeowsicQueryClient stale-while-revalidate caching, next-track lyrics prefetching, Coil cache, and ExoPlayer SimpleCache.",
    specs: ["2×2 Circular Collages", "Lyrics Prefetch", "ExoPlayer SimpleCache"],
  },
  {
    id: 3,
    icon: Palette,
    badge: "04 • Switchable Now Playing",
    title: "Three Now Playing Worlds.",
    body: "Switch seamlessly between Liquid Glass Frosted, Full-Bleed Ambient, and AMOLED Classic player themes—complete with luminous circular transport controls, Sleep Timer, Lyrics, and a 50-track Radio Queue.",
    specs: ["Liquid Glass Frosted", "Full-Bleed Ambient", "AMOLED Classic"],
  },
] as const;

export default function ScrollShowcase({
  availableScreens = {},
}: ScrollShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeBeat, setActiveBeat] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
  });

  // Update active editorial beat based on scroll position
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.25) setActiveBeat(0);
    else if (latest < 0.5) setActiveBeat(1);
    else if (latest < 0.75) setActiveBeat(2);
    else setActiveBeat(3);
  });

  // 3D Phone Tilt transforms across 4 beats
  const rotateX = useTransform(smoothProgress, [0, 0.35, 0.7, 1], [10, 5, 3, 0]);
  const rotateY = useTransform(smoothProgress, [0, 0.35, 0.7, 1], [-12, -6, -3, 0]);
  const phoneScale = useTransform(smoothProgress, [0, 0.5, 1], [0.95, 0.98, 1]);
  const phoneY = useTransform(smoothProgress, [0, 0.5, 1], [18, 0, -6]);
  const progressRatio = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  const currentBeat = EDITORIAL_BEATS[activeBeat] ?? EDITORIAL_BEATS[0];

  return (
    <section
      id="craft"
      ref={containerRef}
      className="relative py-16 lg:py-0 lg:h-[340vh] bg-[#000000] text-[#F5F5F7]"
    >
      {/* Sticky Desktop Stage / Clean Stacked Mobile Layout */}
      <div className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center justify-center px-5 sm:px-6 lg:px-12">
        {/* Localized prismatic ambient emitter behind showcase device */}
        <div
          aria-hidden="true"
          className="prismatic-glow absolute w-[360px] h-[360px] sm:w-[560px] sm:h-[560px] lg:w-[680px] lg:h-[680px] rounded-full blur-3xl -translate-y-6"
        />

        <div className="relative w-full max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: 4 Focused Editorial Beats */}
          <div className="lg:col-span-6 relative z-10 flex flex-col justify-center">
            {/* Progress Header + Interactive Beat Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-widest text-[#8E8E93] font-mono">
                  Craft & Interface
                </span>
                <div className="hidden lg:block w-24 h-[2px] bg-white/[0.1] relative overflow-hidden rounded-full">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-[#FE0345]"
                    style={{ width: progressRatio }}
                  />
                </div>
              </div>

              {/* Direct interactive beat tabs */}
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
                {EDITORIAL_BEATS.map((b) => {
                  const isActive = activeBeat === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveBeat(b.id)}
                      aria-label={`Preview ${b.title}`}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono tabular-nums transition-colors ${
                        isActive
                          ? "bg-[#D10239] text-white"
                          : "text-[#8E8E93] hover:text-white"
                      }`}
                    >
                      0{b.id + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Editorial Beat Copy */}
            <motion.div
              key={currentBeat.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
              className="space-y-4 min-h-[240px] sm:min-h-[260px]"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs font-mono text-[#F5F5F7]">
                <currentBeat.icon className="w-3.5 h-3.5 text-[#FE0345]" strokeWidth={1.75} />
                <span>{currentBeat.badge}</span>
              </div>

              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-display text-white leading-[1.08]">
                {currentBeat.title}
              </h2>

              <p className="text-base sm:text-lg text-[#8E8E93] leading-relaxed max-w-lg">
                {currentBeat.body}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-[#8E8E93] pt-2">
                {currentBeat.specs.map((spec, idx) => (
                  <React.Fragment key={spec}>
                    {idx > 0 && <span aria-hidden="true" className="opacity-40">•</span>}
                    <span className="text-[#F5F5F7]/85">{spec}</span>
                  </React.Fragment>
                ))}
              </div>
            </motion.div>

            {/* Quick interactive hint */}
            <p className="mt-4 text-xs text-[#8E8E93] font-body">
              Interactive preview: tap tabs, scroll inside Home to test Liquid Glass refraction, or tap the Mini-Player to switch all 3 Now Playing themes.
            </p>
          </div>

          {/* Right Column: Interactive 3D-Tilted Android Device Preview */}
          <div className="lg:col-span-6 flex items-center justify-center [perspective:1400px]">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      rotateX,
                      rotateY,
                      scale: phoneScale,
                      y: phoneY,
                      transformStyle: "preserve-3d",
                    }
              }
              className="relative w-[308px] sm:w-[342px] h-[640px] sm:h-[684px] rounded-[46px] p-[10px] bg-gradient-to-b from-[#2A2C32] via-[#121318] to-[#1E2026] border border-white/[0.18] shadow-[0_30px_80px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] will-change-transform"
            >
              {/* Crisp 1px Outer Titanium Bevel Highlight */}
              <div className="absolute inset-0 rounded-[46px] pointer-events-none border border-white/[0.1]" />

              {/* Physical Right-Edge Hardware Buttons (Volume Rocker + Power Key) */}
              <div
                aria-hidden="true"
                className="absolute -right-[3px] top-28 w-[3px] h-14 bg-gradient-to-b from-white/35 via-white/20 to-white/10 rounded-r"
              />
              <div
                aria-hidden="true"
                className="absolute -right-[3px] top-48 w-[3px] h-10 bg-gradient-to-b from-white/35 via-white/20 to-white/10 rounded-r"
              />

              {/* Inner #000000 Display Frame */}
              <div className="relative w-full h-full rounded-[38px] bg-[#000000] overflow-hidden border border-black">
                <PhoneShowcaseUI
                  activeBeat={activeBeat}
                  availableScreens={availableScreens}
                />

                {/* Whisper-thin diagonal glass screen sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-50 rounded-[38px]"
                  style={{
                    background:
                      "linear-gradient(125deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 32%, transparent 52%)",
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
