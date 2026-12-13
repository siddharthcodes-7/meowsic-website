"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Download } from "lucide-react";
import {
  FALLBACK_VERSION,
  resolveDownloadTarget,
  useVersionInfo,
  type VersionInfo,
} from "@/lib/version";

interface NavbarProps {
  initialVersion?: VersionInfo;
}

export default function Navbar({ initialVersion = FALLBACK_VERSION }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const version = useVersionInfo(initialVersion);
  const { href, isLocalApk } = resolveDownloadTarget(version.apkUrl);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-4 sm:top-5 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className={`liquid-glass pointer-events-auto flex items-center justify-between gap-4 sm:gap-8 px-3.5 sm:px-5 py-2 rounded-full transition-all duration-300 ${
          scrolled
            ? "bg-[#07090F]/80 border-white/[0.16] shadow-[0_16px_48px_rgba(0,0,0,0.82)]"
            : ""
        }`}
      >
        {/* Left: Squircle Meowsic Liquid Glass Icon + Wordmark */}
        <Link
          href="#hero"
          className="flex items-center gap-2.5 group rounded-full pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64D2FF]"
        >
          <span className="relative w-7 h-7 sm:w-8 sm:h-8 aspect-square rounded-[22%] overflow-hidden border border-white/20 bg-[#060C18] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] shrink-0">
            <Image
              src="/meowsic-logo.png"
              alt="Meowsic"
              fill
              priority
              quality={100}
              sizes="32px"
              className="object-contain scale-[1.14] transition-transform duration-300 group-hover:scale-[1.2]"
            />
          </span>
          <span className="font-heading font-semibold text-sm sm:text-base tracking-display text-[#F5F5F7]">
            Meowsic
          </span>
        </Link>

        {/* Center: 3 Minimal Links */}
        <div className="hidden md:flex items-center gap-6 text-xs sm:text-sm text-[#8E8E93]">
          <Link
            href="#hero"
            className="hover:text-[#F5F5F7] transition-colors tracking-tight py-1 focus-visible:outline-none focus-visible:text-white"
          >
            Overview
          </Link>
          <Link
            href="#craft"
            className="hover:text-[#F5F5F7] transition-colors tracking-tight py-1 focus-visible:outline-none focus-visible:text-white"
          >
            Showcase
          </Link>
          <Link
            href="#download"
            className="hover:text-[#F5F5F7] transition-colors tracking-tight py-1 focus-visible:outline-none focus-visible:text-white"
          >
            Download
          </Link>
        </div>

        {/* Right: High-Contrast Pill Action */}
        <a
          href={href}
          download={isLocalApk ? "meowsic.apk" : undefined}
          target={isLocalApk ? undefined : "_blank"}
          rel={isLocalApk ? undefined : "noopener noreferrer"}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white text-black text-xs sm:text-sm font-medium tracking-tight hover:bg-[#EDEDED] active:scale-95 transition-all shadow-[0_2px_14px_rgba(255,255,255,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FE0345]"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Get APK</span>
          <span className="hidden sm:inline text-[11px] font-mono text-black/65 tabular-nums">
            v{version.versionName}
          </span>
        </a>
      </nav>
    </header>
  );
}
