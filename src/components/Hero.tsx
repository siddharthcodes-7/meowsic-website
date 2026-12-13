"use client";

import React from "react";
import Logo3DStage from "./Logo3DStage";
import { Download, ArrowDown } from "lucide-react";
import {
  FALLBACK_VERSION,
  resolveDownloadTarget,
  useVersionInfo,
  type VersionInfo,
} from "@/lib/version";

interface HeroProps {
  initialVersion?: VersionInfo;
}

export default function Hero({ initialVersion = FALLBACK_VERSION }: HeroProps) {
  const version = useVersionInfo(initialVersion);
  const { href, isLocalApk } = resolveDownloadTarget(version.apkUrl);

  return (
    <section
      id="hero"
      className="relative z-20 min-h-[100svh] w-full flex flex-col items-center justify-center px-6 pt-20 sm:pt-24 pb-12 overflow-hidden text-center"
    >
      <div className="relative max-w-[1120px] mx-auto flex flex-col items-center">
        {/* Studio-Grade 3D Liquid Glass Medallion */}
        <div className="relative mb-3 sm:mb-5">
          <Logo3DStage />
        </div>

        {/* Display Headline with subtle vertical metallic white sheen */}
        <h1 className="font-heading font-semibold tracking-[-0.045em] text-[clamp(3.25rem,7.2vw,6rem)] leading-[0.98] bg-gradient-to-b from-white via-white to-white/75 bg-clip-text text-transparent mb-3.5">
          Meowsic
        </h1>

        {/* Concise 1-Line Subtitle */}
        <p className="font-body text-base sm:text-lg md:text-xl text-[#8E8E93] max-w-xl mx-auto leading-relaxed mb-7 sm:mb-9 font-normal">
          Liquid Glass music player for Android. Built to feel weightless.
        </p>

        {/* Action Pills (48px+ touch targets) */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
          <a
            href={href}
            download={isLocalApk ? "meowsic.apk" : undefined}
            target={isLocalApk ? undefined : "_blank"}
            rel={isLocalApk ? undefined : "noopener noreferrer"}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-[#FFFFFF] text-[#000000] font-medium text-sm sm:text-base tracking-tight hover:bg-[#EDEDED] active:scale-95 transition-all shadow-[0_4px_26px_rgba(255,255,255,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE0345]"
          >
            <Download className="w-4 h-4 stroke-[2.2]" />
            <span>Download for Android</span>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-black/70 tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FE0345]" aria-hidden="true" />
              v{version.versionName}
            </span>
          </a>

          <a
            href="#craft"
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 rounded-full liquid-glass liquid-glass-interactive text-[#F5F5F7] font-medium text-sm sm:text-base tracking-tight hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64D2FF]"
          >
            <span>Explore Interface</span>
            <ArrowDown className="w-4 h-4 opacity-80" />
          </a>
        </div>

        {/* Compact Audio & Architecture Metadata */}
        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-mono text-[#8E8E93] tracking-wide tabular-nums">
          <span>Media3 ExoPlayer</span>
          <span aria-hidden="true" className="opacity-45">•</span>
          <span>Opus Streaming</span>
          <span aria-hidden="true" className="opacity-45">•</span>
          <span>4-Layer Cache</span>
        </div>
      </div>
    </section>
  );
}
