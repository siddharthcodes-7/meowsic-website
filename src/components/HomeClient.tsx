"use client";

import React from "react";
import AntigravityCanvas from "@/components/AntigravityCanvas";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ScrollShowcase from "@/components/ScrollShowcase";
import SupportSection from "@/components/SupportSection";
import DownloadFooter from "@/components/DownloadFooter";
import type { ScreenKey } from "@/components/PhoneShowcaseUI";
import type { VersionInfo } from "@/lib/version";

interface HomeClientProps {
  initialVersion: VersionInfo;
  availableScreens: Partial<Record<ScreenKey, string>>;
}

export default function HomeClient({
  initialVersion,
  availableScreens,
}: HomeClientProps) {
  return (
    <main className="relative min-h-screen bg-[#000000] text-[#F5F5F7] overflow-x-clip selection:bg-[#FE0345]/30">
      {/* Weightless 3D Perspective Particle Physics Field */}
      <AntigravityCanvas />

      {/* Floating Liquid Glass Capsule Navbar */}
      <Navbar initialVersion={initialVersion} />

      {/* Full-Viewport Hero with Interactive WebGL Liquid Glass Logo */}
      <Hero initialVersion={initialVersion} />

      {/* Sticky 4-Beat Editorial Showcase & Interactive Android Device */}
      <ScrollShowcase availableScreens={availableScreens} />

      {/* Independent Buy Me a Coffee Support Card */}
      <SupportSection />

      {/* Architectural Specs, OTA Release Callout & Minimal Footer */}
      <DownloadFooter initialVersion={initialVersion} />
    </main>
  );
}
