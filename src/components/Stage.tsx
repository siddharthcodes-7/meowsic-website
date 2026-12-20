"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Coffee, Pause, Play } from "lucide-react";
import AntigravityCanvas from "./AntigravityCanvas";
import { GlassButton } from "./liquid-glass";

export const repository = "https://github.com/siddharthcodes-7/meowsic";

export default function Stage({ children, coffee = false }: { children: ReactNode; coffee?: boolean }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={coffee ? "stage support" : "stage"} data-paused={paused || undefined}>
      <header className="edge">
        <Link href="/" className="brand">
          <Image src="/meowsic-logo.png" width={41} height={41} priority alt="" />
          Meowsic
        </Link>
        <nav aria-label="Main">
          <a className="quiet-link source" href={repository} rel="noopener noreferrer">GitHub <ArrowUpRight size={15} /></a>
          {coffee ? (
            <GlassButton asChild icon={<ArrowLeft />} iconPosition="start">
              <Link href="/">Back home</Link>
            </GlassButton>
          ) : (
            <GlassButton asChild icon={<Coffee />} iconPosition="start">
              <Link href="/support">Buy me a coffee</Link>
            </GlassButton>
          )}
        </nav>
      </header>
      <main>
        <AntigravityCanvas coffee={coffee} paused={paused} />
        {children}
      </main>
      <footer className="edge">
        <a className="quiet-link" href="https://github.com/siddharthcodes-7" rel="noopener noreferrer">Surya Siddharth - DEV</a>
        <a className="quiet-link mobile-source" href={repository} rel="noopener noreferrer">GitHub <ArrowUpRight size={14} /></a>
        <button className="motion-button quiet-link" onClick={() => setPaused(!paused)}
          aria-label={paused ? "Resume motion" : "Pause motion"} title={paused ? "Resume motion" : "Pause motion"}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </footer>
    </div>
  );
}
