"use client";

import { useEffect, useRef, useState } from "react";
import {
  BatteryFull, ChevronDown, Home, ListMusic, Pause, Play, Repeat, Search,
  Signal, SkipBack, SkipForward, Smartphone, Star, Wifi, X,
} from "lucide-react";
import { GlassButton } from "./liquid-glass";
import { toast } from "./liquid-glass/glass-toast";
import "./phone.css";

const tracks = [
  { title: "Tidal Light", artist: "Meowsic · Ambient", src: "/tidal.mp3", seconds: 48 },
  { title: "Eclipse", artist: "Meowsic · Synthwave", src: "/eclipse.mp3", seconds: 40 },
  { title: "Orbit", artist: "Meowsic · Electronic", src: "/orbit.mp3", seconds: 32 },
];
const tabs = [
  { name: "Home", icon: Home },
  { name: "Search", icon: Search },
  { name: "Library", icon: Star },
];
const time = (seconds: number) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

function Artwork({ index }: { index: number }) {
  return <span aria-hidden className="record-art" style={{ backgroundPositionX: index * 50 + "%" }} />;
}

function Phone() {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [screen, setScreen] = useState("Now playing");
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState<number[]>([]);
  const [repeating, setRepeating] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const el = audio.current!;
    return () => el.pause();
  }, []);
  const track = tracks[index];
  const player = screen === "Now playing";
  const results = tracks.map((_, i) => i).filter(i => {
    if (screen === "Library") return stars.includes(i);
    if (screen === "Search") return tracks[i].title.toLowerCase().includes(query.trim().toLowerCase());
    return true;
  });

  async function play(i: number) {
    const el = audio.current!;
    if (index !== i) {
      el.src = tracks[i].src;
      setElapsed(0);
      setIndex(i);
    }
    try {
      await el.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error("Couldn’t load this preview track.");
      }
    }
  }

  function choose(i: number) {
    setScreen("Now playing");
    void play(i);
  }

  const playButton = (
    <button className="listen" aria-label={playing ? "Pause" : "Play"} onClick={() => {
      if (audio.current?.paused) void play(index);
      else audio.current?.pause();
    }}>
      {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
    </button>
  );
  const next = () => play((index + 1) % tracks.length);

  return (
    <div className="handset">
      <audio ref={audio} src={tracks[0].src} preload="none" loop={repeating}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { if (index < tracks.length - 1) void next(); }} />
      <div className="pixel-display">
        <div className="phone-status" aria-hidden>
          <span>9:30</span><i /><span><Wifi /><Signal /><BatteryFull /></span>
        </div>
        {player ? (
          <div className="now-playing">
            <div className="ambient"><Artwork index={index} /></div>
            <div className="phone-top">
              <button aria-label="Show home" onClick={() => setScreen("Home")}><ChevronDown /></button>
              <span>Now playing</span>
              <button aria-label="Playing queue" onClick={() => setScreen("Playing queue")}><ListMusic /></button>
            </div>
            <Artwork index={index} />
            <div className="track-info">
              <div aria-live="polite"><strong>{track.title}</strong><small>{track.artist}</small></div>
              <button aria-label="Favourite" aria-pressed={stars.includes(index)}
                onClick={() => setStars(stars.includes(index) ? stars.filter(i => i !== index) : [...stars, index])}>
                <Star fill={stars.includes(index) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="timeline">
              <progress aria-label="Playback position" max={track.seconds} value={elapsed} />
              <div><span>{time(elapsed)}</span><span>{time(track.seconds)}</span></div>
            </div>
            <div className="transport">
              <button aria-label="Previous track" onClick={() => play((index + tracks.length - 1) % tracks.length)}><SkipBack fill="currentColor" /></button>
              {playButton}
              <button aria-label="Next track" onClick={next}><SkipForward fill="currentColor" /></button>
            </div>
            <div className="phone-bar">
              <button onClick={() => setScreen("Home")}><Home />Home</button>
              <button aria-pressed={repeating} onClick={() => setRepeating(!repeating)}><Repeat />Repeat</button>
            </div>
          </div>
        ) : (
          <div className="phone-library">
            <h2>{screen === "Home" ? "Start listening" : screen}</h2>
            {screen === "Search" && <input type="search" aria-label="Search tracks" placeholder="Search tracks" value={query} onChange={e => setQuery(e.target.value)} />}
            <div className="track-list">
              {results.map(i => (
                <button key={i} onClick={() => choose(i)}>
                  <Artwork index={i} />
                  <span><b>{tracks[i].title}</b><small>{tracks[i].artist}</small></span>
                  <Play size={15} />
                </button>
              ))}
              {!results.length && <p>{screen === "Library" ? "Tap the star on a track to save it here." : "No matching tracks."}</p>}
            </div>
            {screen === "Home" && <>
              <h3>Made for you</h3>
              <div className="albums">
                {[1, 2, 0].map(i => <button key={i} onClick={() => choose(i)}><Artwork index={i} />{tracks[i].title}</button>)}
              </div>
            </>}
            <div className="mini">
              <button aria-label="Return to player" onClick={() => setScreen("Now playing")}><Artwork index={index} />{track.title}</button>
              {playButton}
              <button aria-label="Next track" onClick={next}><SkipForward fill="currentColor" /></button>
            </div>
            <div className="phone-bar">
              {tabs.map(({name,icon:Icon}) => <button key={name} aria-pressed={screen === name} onClick={() => setScreen(name)}><Icon />{name}</button>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PhonePreview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <GlassButton size="lg" icon={<Smartphone />} iconPosition="start" aria-haspopup="dialog"
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        See the app
      </GlassButton>
      <dialog ref={dialog} className="app-demo" aria-label="Interactive Meowsic preview" onClose={() => setOpen(false)}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {open && <Phone />}
        <button className="exit-demo" aria-label="Close preview" onClick={() => dialog.current?.close()}><X size={19} /></button>
      </dialog>
    </>
  );
}
