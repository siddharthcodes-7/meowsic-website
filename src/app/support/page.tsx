import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, AudioLines, Coffee, CodeXml, Globe, Layers, Sparkles } from "lucide-react";
import AntigravityCanvas from "@/components/AntigravityCanvas";
import UpiCheckoutCard from "@/components/UpiCheckoutCard";
import { SUPPORT_CONFIG as support } from "@/config/support";

export const metadata: Metadata = {
  title: "Support Meowsic — Buy Me a Coffee",
  description: "Support Surya Siddharth - DEV in building Meowsic, a free and ad-free Liquid Glass music player for Android.",
};

const benefits = [
  [Sparkles, "Zero ads & free updates forever (v3.0.0 & beyond)"],
  [AudioLines, "Faster streaming, caching & Liquid Glass polish"],
  [Layers, "Future cross-platform experiments"],
] as const;

export default function SupportPage() {
  return (
    <main className="relative isolate min-h-screen bg-black [--coffee:#FFDD00] [--amber:#FF9F0A] [&_:focus-visible]:outline [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[var(--coffee)]">
      <div className="opacity-40"><AntigravityCanvas /></div>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_32%,#ff9f0a12,transparent_38%),radial-gradient(ellipse_at_78%_20%,#fe03451c,transparent_32%)]" />
      <div className="relative mx-auto max-w-5xl px-6 py-6">
        <header className="flex items-center justify-between gap-2">
          <Link href="/" className="liquid-glass liquid-glass-interactive flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium">
            <ArrowLeft size={16} /> Back to Meowsic
          </Link>
          <div className="flex items-center gap-3">
            <Image src="/meowsic-logo.png" alt="Meowsic" width={40} height={40} className="rounded-xl" />
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-1 font-mono text-xs">v3.0.0</span>
          </div>
        </header>
        <div className="mx-auto grid max-w-lg items-center gap-10 py-12 lg:max-w-none lg:grid-cols-[1fr_440px] lg:gap-16 lg:py-24">
          <section>
            <p className="inline-block rounded-full border border-white/15 bg-white/5 px-3 py-2 text-center font-mono text-[10px] tracking-wide text-zinc-200 sm:text-xs">
              INDEPENDENT • 100% FREE &amp; AD-FREE • 0% GATEWAY CUT
            </p>
            <h1 className="my-6 font-heading text-6xl font-extrabold leading-[1.07] tracking-display sm:text-[5rem]">
              Buy Me a<br />
              <span className="bg-gradient-to-r from-[var(--amber)] via-[#ffda87] to-white bg-clip-text text-transparent">Coffee</span>
              <Coffee aria-hidden className="ml-4 inline-block size-[0.76em] align-baseline text-[var(--coffee)] -rotate-12" strokeWidth={1.6} />
            </h1>
            <p className="leading-7 text-zinc-300">
              Meowsic is built and maintained independently with zero ads or paywalls. If its Liquid Glass interface and gapless playback make your daily listening better, a coffee helps fund updates, hosting, and late-night coding.
            </p>
            <h2 className="mb-4 mt-9 font-heading text-lg font-bold">What Your Support Fuels</h2>
            <ul className="space-y-4 text-sm leading-5 text-zinc-200">
              {benefits.map(([Icon, text]) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon aria-hidden size={20} className="shrink-0 text-[var(--amber)]" />{text}
                </li>
              ))}
            </ul>
            <div className="liquid-glass mt-9 flex w-fit items-center gap-2 rounded-full p-2 pr-3 text-xs font-semibold sm:gap-3 sm:text-sm">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border border-crimson bg-crimson/20 font-heading text-lg shadow-[inset_0_2px_6px_#ffffff40]">S</span>
              {support.creatorName}
              <a href="https://github.com/siddharthcodes-7/meowsic" aria-label="Meowsic on GitHub" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"><CodeXml size={18} /></a>
              <a href={support.website} aria-label="Meowsic website" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"><Globe size={18} /></a>
            </div>
          </section>
          <UpiCheckoutCard />
        </div>
      </div>
    </main>
  );
}
