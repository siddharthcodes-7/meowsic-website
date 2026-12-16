"use client";

import { useEffect, useRef, useState } from "react";
import { useVersionInfo, type VersionInfo } from "@/lib/version";
import { setGlassTempo } from "./liquid-glass";
import { toast } from "./liquid-glass/glass-toast";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Player, { tracks } from "./Player";
import AudioLab from "./AudioLab";
import Explore from "./Explore";
import DownloadFooter from "./DownloadFooter";

export default function HomeClient({ initialVersion }: { initialVersion: VersionInfo }) {
  const version = useVersionInfo(initialVersion);
  const audio = useRef<HTMLAudioElement>(null);
  const context = useRef<AudioContext | null>(null);
  const filter = useRef<BiquadFilterNode | null>(null);
  const [track, setTrack] = useState(0);
  const [theme, setTheme] = useState("frosted");
  const [volume, setVolume] = useState(65);
  const [bass, setBass] = useState(15);

  useEffect(() => {
    setGlassTempo("quick");
    return () => { void context.current?.close(); };
  }, []);
  useEffect(() => {
    if (audio.current) audio.current.volume = volume / 100;
    if (filter.current) filter.current.gain.value = bass * 0.12;
  }, [volume, bass]);

  async function play(index = track) {
    const el = audio.current;
    if (!el) return;
    if (index !== track) {
      setTrack(index);
      el.src = tracks[index].src;
    }
    try {
      if (!filter.current && window.AudioContext) {
        const ctx = new AudioContext();
        context.current = ctx;
        const node = ctx.createBiquadFilter();
        node.type = "lowshelf";
        node.frequency.value = 180;
        node.gain.value = bass * 0.12;
        ctx.createMediaElementSource(el).connect(node).connect(ctx.destination);
        filter.current = node;
      }
      if (context.current?.state === "suspended") await context.current.resume();
      await el.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error("Couldn’t play this preview. Try again.");
    }
  }

  return (
    <div id="home" className="overflow-x-clip">
      <div className="relative isolate">
        <div className="sky" aria-hidden />
        <Navbar release={"v" + version.versionName} />
        <main>
          <section className="wrap hero">
            <Hero version={version} />
            <Player {...{ track, play, audio, theme, setTheme }} />
          </section>
          <Explore onTrack={index => { void play(index); document.getElementById("player")?.scrollIntoView({block:"center"}); }}>
            <AudioLab {...{ volume, setVolume, bass, setBass, theme, setTheme }} stop={() => audio.current?.pause()} />
          </Explore>
        </main>
      </div>
      <DownloadFooter />
    </div>
  );
}
