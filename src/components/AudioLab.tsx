"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, SlidersHorizontal } from "lucide-react";
import { GlassButton } from "./liquid-glass";
import { GlassSelect } from "./liquid-glass/glass-select";
import { RangeSlider } from "./liquid-glass/controls/RangeSlider";
import { Switch } from "./liquid-glass/controls/Switch";
import { Checkbox } from "./liquid-glass/controls/Checkbox";
import { GlassDateReel } from "./liquid-glass/glass-date-reel";
import { toast } from "./liquid-glass/glass-toast";

const codecs = ["Opus 160 kbps", "Opus 128 kbps", "AAC 256 kbps", "Offline Cache Only"].map(label => ({label, value: label}));

type Props = {
  volume: number;
  setVolume: (v: number) => void;
  bass: number;
  setBass: (v: number) => void;
  theme: string;
  setTheme: (v: string) => void;
  stop: () => void;
};

export default function AudioLab({volume, setVolume, bass, setBass, theme, setTheme, stop}: Props) {
  const [codec, setCodec] = useState<string | null>(codecs[0].value);
  const [fade, setFade] = useState(0);
  const [gapless, setGapless] = useState(true);
  const [cache, setCache] = useState(true);
  const [normalize, setNormalize] = useState(false);
  const [ota, setOta] = useState(true);
  const [time, setTime] = useState("22:00");
  const [alarm, setAlarm] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function schedule() {
    clearTimeout(timer.current);
    if (alarm) { setAlarm(""); return; }
    const [hour, minute] = time.split(":").map(Number);
    const end = new Date();
    end.setHours(hour, minute, 0, 0);
    if (+end <= Date.now()) end.setDate(end.getDate() + 1);
    setAlarm(time);
    timer.current = window.setTimeout(() => { stop(); setAlarm(""); }, +end - Date.now());
    toast.info("Playback will pause at " + time);
  }

  return (
    <section id="audio-lab" className="wrap section">
      <span className="kicker"><SlidersHorizontal size={16} /> Audio Lab</span>
      <h2>Find your sound.</h2>
      <div className="lab grid gap-6 lg:grid-cols-2">
        <div className="panel flex flex-col items-start gap-6">
          <h3>Audio engine</h3>
          <p className="muted">Play a track above to hear volume and bass changes.</p>
          <RangeSlider label="Volume (%)" color="#FE0345" value={volume} onChange={setVolume} />
          <RangeSlider label="Bass boost (%)" color="#1E6BFF" value={bass} onChange={setBass} />
          <Switch label="AMOLED True Black" checked={theme === "amoled"} onChange={v => setTheme(v ? "amoled" : "frosted")} />
          <div className="eyebrow w-full border-t border-white/15 pt-6">Android settings preview</div>
          <GlassSelect className="w-full!" label="Streaming Codec" options={codecs} value={codec} onValueChange={setCodec} />
          <RangeSlider label="Crossfade (seconds)" max={12} value={fade} onChange={v => { setFade(v); if (v) setGapless(false); }} />
          <Switch label="Gapless playback" checked={gapless} onChange={v => { setGapless(v); if (v) setFade(0); }} />
          <Switch label="4-Layer Smart Cache" checked={cache} onChange={setCache} />
          <Checkbox label="Normalize loudness" checked={normalize} onChange={setNormalize} />
          <Checkbox label="Auto-check Vercel OTA (version.json)" checked={ota} onChange={setOta} />
        </div>
        <div className="panel timer flex flex-col items-center justify-center gap-6 text-center">
          <Moon size={35} className="text-sky-200" />
          <h3>Sleep timer</h3>
          <p className="muted max-w-xs">Choose when to pause this player. Keep this tab open for the timer to run.</p>
          <GlassDateReel mode="time" aria-label="Pause playback at" defaultValue="22:00" minuteStep={5} onValueChange={v => { if (v) setTime(v); }} />
          <GlassButton size="lg" material="clear" onClick={schedule}>{alarm ? "Cancel timer · " + alarm : "Set Timer"}</GlassButton>
        </div>
      </div>
    </section>
  );
}
