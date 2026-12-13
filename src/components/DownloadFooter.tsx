"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Download, Smartphone, ShieldCheck, AudioLines, Layers, Zap } from "lucide-react";
import {
  FALLBACK_VERSION,
  resolveDownloadTarget,
  useVersionInfo,
  type VersionInfo,
} from "@/lib/version";

interface DownloadFooterProps {
  initialVersion?: VersionInfo;
}

const ARCHITECTURE_PILLARS = [
  {
    icon: AudioLines,
    eyebrow: "Media3 + Opus",
    title: "Multi-Client Stream Resolver",
    detail: "Prioritizes high-bitrate Opus audio, gapless playback, and resilient offline downloads.",
  },
  {
    icon: Layers,
    eyebrow: "4-Layer Cache",
    title: "Zero-Lag Navigation",
    detail:
      "Native MeowsicQueryClient SWR with next-track lyrics prefetch, Coil cache, Home snapshot, and SimpleCache.",
  },
  {
    icon: Zap,
    eyebrow: "Vercel OTA",
    title: "Featherweight & Self-Updating",
    detail:
      "Lean minified Android APK with zero bloat and instant release checks via /version.json.",
  },
] as const;

export default function DownloadFooter({ initialVersion = FALLBACK_VERSION }: DownloadFooterProps) {
  const version = useVersionInfo(initialVersion);
  const { href, isLocalApk } = resolveDownloadTarget(version.apkUrl);

  return (
    <footer id="download" className="relative z-10 bg-[#000000] text-[#F5F5F7]">
      {/* Architectural Spec Strip (minimal hairline typography, zero generic SaaS cards) */}
      <div className="max-w-[1120px] mx-auto px-6 pt-12 sm:pt-20">
        <div className="border-t border-white/[0.1] pt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {ARCHITECTURE_PILLARS.map(({ icon: Icon, eyebrow, title, detail }) => (
            <div key={eyebrow} className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[#5AC8FA] tracking-wide">
                <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{eyebrow}</span>
              </div>
              <h3 className="font-heading text-lg font-semibold text-[#F5F5F7] tracking-tight">
                {title}
              </h3>
              <p className="text-sm text-[#8E8E93] leading-relaxed">{detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Closing Download Callout */}
      <div className="py-20 sm:py-28 px-6 max-w-[1120px] mx-auto text-center">
        <div className="relative rounded-[32px] sm:rounded-[40px] p-8 sm:p-14 lg:p-16 bg-[#07090F] border border-white/[0.1] shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden">
          <div
            aria-hidden="true"
            className="prismatic-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[540px] h-[360px] sm:h-[540px] rounded-full blur-3xl"
          />

          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center">
            {/* Release Metadata Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs font-mono text-[#F5F5F7] mb-6 tabular-nums">
              <Smartphone className="w-3.5 h-3.5 text-[#5AC8FA]" strokeWidth={1.75} />
              <span>v{version.versionName}</span>
              <span aria-hidden="true" className="opacity-40">•</span>
              <span className="text-[#8E8E93]">Android • Liquid Glass</span>
            </div>

            {/* Heading */}
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-display text-white mb-4 leading-tight">
              Experience Weightless Listening.
            </h2>

            {/* Subtitle + Live OTA Changelog */}
            <p className="text-base sm:text-lg text-[#8E8E93] mb-8 leading-relaxed max-w-lg">
              {version.changelog}
            </p>

            {/* High Contrast White Download Button */}
            <a
              href={href}
              download={isLocalApk ? "meowsic.apk" : undefined}
              target={isLocalApk ? undefined : "_blank"}
              rel={isLocalApk ? undefined : "noopener noreferrer"}
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-white text-black font-medium text-base tracking-tight hover:bg-[#EDEDED] active:scale-95 transition-all shadow-[0_4px_30px_rgba(255,255,255,0.28)] mb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE0345]"
            >
              <Download className="w-4 h-4 stroke-[2.2]" />
              <span>Download Meowsic v{version.versionName}</span>
            </a>

            {/* Safety & Version Specs */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono text-[#8E8E93] tabular-nums">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5AC8FA]" strokeWidth={1.75} />
              <span>Zero Trackers • Android 8.0+ • OTA Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Single-Row Minimal Footer */}
      <div className="border-t border-white/[0.08] py-8 px-6 max-w-[1120px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#8E8E93]">
        {/* Brand & Squircle Mark */}
        <div className="flex items-center gap-2.5">
          <span className="relative w-5 h-5 aspect-square rounded-[22%] overflow-hidden border border-white/20 bg-[#060C18] shrink-0">
            <Image
              src="/meowsic-logo.png"
              alt="Meowsic Logo"
              fill
              quality={100}
              sizes="20px"
              className="object-contain scale-[1.14]"
            />
          </span>
          <span className="font-heading font-medium text-white tracking-display">
            Meowsic
          </span>
          <span className="text-[#8E8E93]">© 2026 Meowsic</span>
        </div>

        {/* Developer Credit */}
        <p className="text-center font-medium text-[#F5F5F7]/90 tracking-tight">
          Built by Surya Siddharth - DEV
        </p>

        {/* Quick Links: Download, Buy Me a Coffee, GitHub */}
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs">
          <a
            href="#download"
            className="text-[#8E8E93] hover:text-white transition-colors py-1 focus-visible:outline-none focus-visible:text-white"
          >
            Download
          </a>
          <Link
            href="/support"
            className="text-[#8E8E93] hover:text-[#FFDD00] transition-colors py-1 focus-visible:outline-none focus-visible:text-[#FFDD00]"
          >
            Buy Me a Coffee
          </Link>
          <a
            href="https://github.com/siddharthcodes-7/meowsic"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[#8E8E93] hover:text-white transition-colors py-1 focus-visible:outline-none focus-visible:text-white"
          >
            <svg
              className="w-3.5 h-3.5 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
