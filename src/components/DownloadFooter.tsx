"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coffee } from "lucide-react";
import { SUPPORT_CONFIG } from "@/config/support";
import { GlassButton } from "./liquid-glass";
import { sweepFrom, sweepPage } from "./liquid-glass/glass-sweep";

export default function DownloadFooter() {
  const router = useRouter();
  return (
    <footer className="wrap flex flex-wrap items-center justify-between gap-6 border-t border-white/15 py-10 text-sm text-zinc-300">
      <div><a className="font-heading text-lg font-bold text-white" href={SUPPORT_CONFIG.website}>Meowsic</a><p>{SUPPORT_CONFIG.creatorName}</p></div>
      <a href="https://github.com/siddharthcodes-7/meowsic">Android on GitHub ↗</a>
      <a href="https://github.com/siddharthcodes-7/meowsic-website">Website source ↗</a>
      <GlassButton asChild material="tinted" className="bg-[#FE0345] text-white">
        <Link href="/support" onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (sweepPage({ ...sweepFrom(event.currentTarget), work: Promise.resolve(), change: () => router.push("/support"), colors: ["#1E6BFF", "#FE0345", "#FF3B6B", "#64D2FF"] })) event.preventDefault();
        }}><Coffee size={16} /> Support Meowsic</Link>
      </GlassButton>
    </footer>
  );
}
