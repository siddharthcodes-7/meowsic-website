"use client";

import React from "react";
import { Coffee } from "lucide-react";

// TODO: Replace with your exact Buy Me a Coffee URL
const BUY_ME_A_COFFEE_URL = "https://buymeacoffee.com/suryasiddharth";

export default function SupportSection() {
  return (
    <section
      id="support"
      aria-labelledby="support-heading"
      className="relative z-10 max-w-2xl mx-auto px-6 py-24"
    >
      <div className="liquid-glass relative rounded-3xl p-8 sm:p-10 text-center overflow-hidden">
        {/* Subtle localized warm-amber specular accent behind coffee mark */}
        <div
          aria-hidden="true"
          className="absolute top-12 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full blur-3xl opacity-[0.10] pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, #FFDD00 0%, #FF9F0A 45%, transparent 75%)",
          }}
        />

        <div className="relative z-10 flex flex-col items-center">
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-[11px] font-mono tracking-widest text-[#F5F5F7] mb-5">
            <span>INDEPENDENT • FREE &amp; AD-FREE</span>
          </div>

          {/* Tasteful Warm Coffee Icon Ring */}
          <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] flex items-center justify-center mb-5">
            <Coffee className="w-5 h-5 text-[#FFDD00]" strokeWidth={1.85} />
          </div>

          {/* Heading */}
          <h2
            id="support-heading"
            className="font-heading text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-display text-[#F5F5F7] mb-3"
          >
            Fuel Meowsic&apos;s Development
          </h2>

          {/* Copy */}
          <p className="font-body text-sm sm:text-base text-[#8E8E93] max-w-md mx-auto leading-relaxed mb-7">
            Meowsic is built and maintained independently with zero ads or paywalls. If
            it makes your daily listening better, consider buying me a coffee.
          </p>

          {/* Primary High-Contrast CTA */}
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-[#FFDD00] text-black font-semibold text-sm sm:text-base tracking-tight hover:bg-[#FFE64D] active:scale-95 transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_28px_rgba(255,221,0,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDD00]"
          >
            <Coffee className="w-4 h-4 stroke-[2.2]" />
            <span>Buy Me a Coffee</span>
          </a>

          {/* Dividerless Creator Signature Pill */}
          <div className="mt-6 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1]">
            <span className="w-6 h-6 rounded-full bg-white/[0.08] border border-white/[0.2] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center text-[11px] font-heading font-semibold text-white">
              S
            </span>
            <span className="text-xs font-medium text-[#F5F5F7]/90 tracking-tight">
              Crafted by Surya Siddharth - DEV
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
