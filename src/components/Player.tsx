"use client";

import { useEffect, useState, type RefObject } from "react";
import { AudioLines, MoreHorizontal, Pause, Play, SkipBack, SkipForward, Star } from "lucide-react";
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassCard, GlassTabs } from "./liquid-glass";
import { GlassMenu, GlassMenuCheckboxItem, GlassMenuContent, GlassMenuItem, GlassMenuLabel, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuSeparator, GlassMenuShortcut, GlassMenuSub, GlassMenuSubContent, GlassMenuSubTrigger, GlassMenuTrigger } from "./liquid-glass/glass-menu";
import { toast } from "./liquid-glass/glass-toast";

export const tracks = [
  { label: "Red Eclipse", artist: "Meowsic · Synthwave", src: "/eclipse.mp3", seconds: 40 },
  { label: "Tidal Light", artist: "Meowsic · Ambient", src: "/tidal.mp3", seconds: 48 },
  { label: "Orbit", artist: "Meowsic · Electronic", src: "/orbit.mp3", seconds: 32 },
];
const themes = ["Frosted", "Ambient", "AMOLED"].map(label => ({label, value: label.toLowerCase()}));
const time = (seconds: number) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

type Props = {
  track: number;
  play: (index?: number) => Promise<void>;
  audio: RefObject<HTMLAudioElement | null>;
  theme: string;
  setTheme: (value: string) => void;
};

export default function Player({ track, play, audio, theme, setTheme }: Props) {
  const song = tracks[track];
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stars, setStars] = useState<number[]>([]);
  const [pins, setPins] = useState<number[]>([]);
  const [repeat, setRepeat] = useState("Off");
  const starred = stars.includes(track);
  const skip = (step: number) => play((track + step + tracks.length) % tracks.length);
  function toggle() {
    if (audio.current?.paused) void play();
    else audio.current?.pause();
  }
  function favourite() {
    setStars(starred ? stars.filter(id => id !== track) : [...stars, track]);
    if (!starred) toast.success("Added to Starred Favourites");
  }

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.target !== document.body || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      switch (event.key.toLowerCase()) {
        case " ": event.preventDefault(); toggle(); break;
        case "s": favourite(); break;
        case "r": setRepeat(repeat === "Off" ? "One" : repeat === "One" ? "All" : "Off"); break;
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <section id="player" aria-label="Interactive player" className="relative flex min-w-0 flex-col items-center gap-6">
      {/* Changes after the first load go through play() so React never interrupts a new track. */}
      <audio ref={audio} src={tracks[0].src} preload="metadata" loop={repeat === "One"}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
        onEnded={() => { if (track < tracks.length - 1 || repeat === "All") void skip(1); }} />
      <div className={"device " + theme} data-song={track}>
        <div className="screen">
          <div className="cover ambience" />
          <div className="relative flex items-center justify-between px-2 pt-1 text-white">
            <AudioLines className="text-crimson-soft" size={20} />
            <span className="eyebrow text-white!">Now playing</span>
            <GlassMenu>
              <GlassMenuTrigger className="px-3!" aria-label="Track options"><MoreHorizontal size={20} /></GlassMenuTrigger>
              <GlassMenuContent side="right">
                <GlassMenuItem onSelect={toggle}>{playing ? "Pause" : "Play"}<GlassMenuShortcut>Space</GlassMenuShortcut></GlassMenuItem>
                <GlassMenuCheckboxItem value="star" checked={starred} onCheckedChange={favourite}>Star Favourite<GlassMenuShortcut>S</GlassMenuShortcut></GlassMenuCheckboxItem>
                <GlassMenuCheckboxItem value="pin" checked={pins.includes(track)} onCheckedChange={checked => setPins(checked ? [...pins, track] : pins.filter(id => id !== track))}>Pin to 4-Layer Cache</GlassMenuCheckboxItem>
                <GlassMenuSeparator />
                <GlassMenuRadioGroup value={repeat} onValueChange={setRepeat}>
                  <GlassMenuLabel>Repeat Mode <GlassMenuShortcut>R</GlassMenuShortcut></GlassMenuLabel>
                  {["Off", "One", "All"].map(item => <GlassMenuRadioItem key={item} value={item}>{item}</GlassMenuRadioItem>)}
                </GlassMenuRadioGroup>
                <GlassMenuSeparator />
                <GlassMenuSub>
                  <GlassMenuSubTrigger>Quick Theme Switch</GlassMenuSubTrigger>
                  <GlassMenuSubContent>{themes.map(item => <GlassMenuItem key={item.value} onSelect={() => setTheme(item.value)}>{item.label}</GlassMenuItem>)}</GlassMenuSubContent>
                </GlassMenuSub>
              </GlassMenuContent>
            </GlassMenu>
          </div>
          <div className="cover artwork" />
          <GlassCard live tint={theme === "amoled" ? 1 : 0.62} className="rounded-[28px] p-4 text-center">
            <p aria-live="polite" className="font-heading text-xl font-bold tracking-tight">{song.label}</p>
            <p className="mt-1 text-xs text-zinc-300">{song.artist}</p>
            <input type="range" className="seek" aria-label="Track position" min="0" max={song.seconds} step="0.1" value={elapsed}
              onChange={event => { if (audio.current) audio.current.currentTime = Number(event.target.value); }} />
            <div className="-mt-1 mb-3 flex justify-between text-[11px] text-zinc-200 tabular-nums"><span>{time(elapsed)}</span><span>{time(song.seconds)}</span></div>
            <div className="flex justify-center">
              <GlassButtonGroup size="md" material="clear" aria-label="Playback controls">
                <GlassButtonGroupItem aria-label="Previous track" onClick={() => skip(-1)}><SkipBack fill="currentColor" /></GlassButtonGroupItem>
                <GlassButtonGroupItem aria-label={playing ? "Pause" : "Play"} onClick={toggle}>{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</GlassButtonGroupItem>
                <GlassButtonGroupItem aria-label="Next track" onClick={() => skip(1)}><SkipForward fill="currentColor" /></GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem aria-label="Star Favourite" aria-pressed={starred} onClick={favourite}><Star className={starred ? "fill-crimson-soft text-crimson-soft" : ""} /></GlassButtonGroupItem>
              </GlassButtonGroup>
            </div>
          </GlassCard>
          <div aria-hidden className="mx-auto mt-4 h-1 w-24 rounded-full bg-white/70" />
        </div>
      </div>
      <GlassTabs size="md" aria-label="Now Playing theme" options={themes} value={theme} onValueChange={setTheme} />
    </section>
  );
}
