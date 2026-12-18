"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  BatteryFull, BellOff, Check, ChevronDown, CircleCheck, CirclePlus, FastForward, Home,
  List, MessageSquareQuote, Music2, Pause, Play, Repeat, Rewind, Search, Shuffle, Signal,
  Smartphone, Star, Volume1, Volume2, VolumeX, Wifi, X,
} from "lucide-react";
import { GlassButton } from "./liquid-glass";
import "./phone.css";

const tracks = [
  { id: "khalifa", title: "Asalayavale", artist: "Sid Sriram", sample: "tidal" },
  { id: "starboy", title: "Starboy", artist: "The Weeknd, Daft Punk", sample: "eclipse" },
  { id: "levitating", title: "Levitating", artist: "Dua Lipa · Finlay C Remix", sample: "orbit" },
  { id: "aeroplane", title: "Aeroplane", artist: "Paal Dabba", sample: "tidal" },
  { id: "pavazha-malli", title: "Pavazha Malli", artist: "Sai Abhyankkar, Shruti Haasan", sample: "orbit" },
  { id: "peaches", title: "Peaches", artist: "Justin Bieber", sample: "eclipse" },
  { id: "taylor-swift", title: "The Fate of Ophelia", artist: "Taylor Swift", sample: "orbit" },
] as const;
const seconds = { tidal: 48, eclipse: 40, orbit: 32 };
const order = tracks.map((_, i) => i);
const tabs = [
  { name: "Home", icon: Home },
  { name: "Search", icon: Search },
  { name: "Library", icon: Star },
];
const time = (value: number) => "0:" + String(Math.floor(value)).padStart(2, "0");

function Artwork({ index }: { index: number }) {
  return <Image unoptimized alt="" className="record-art" width={640} height={640}
    src={`/covers/${tracks[index].id}.webp`} />;
}

function Slider({ label, value, max, onChange }: {
  label: "Playback position" | "Volume";
  value: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const seek = label === "Playback position";
  const percent = Math.min(100, 100 * value / max) + "%";
  return (
    <div className={seek ? "scrub seek" : "scrub level"}>
      <div className="rail" aria-hidden>
        <span style={{ width: percent }} />
        {seek && <i style={{ left: percent }} />}
      </div>
      <input type="range" min={0} max={max} value={value} step={seek ? 0.1 : 1}
        aria-label={label} aria-valuetext={seek ? time(value) : percent}
        onChange={e => onChange(e.currentTarget.valueAsNumber)} />
    </div>
  );
}

function Phone() {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [screen, setScreen] = useState("Now playing");
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState<number[]>([]);
  const [playlist, setPlaylist] = useState<number[]>([]);
  const [collection, setCollection] = useState("Favourites");
  const [queue, setQueue] = useState(order);
  const [repeating, setRepeating] = useState(false);
  const [lyrics, setLyrics] = useState(false);
  const [downloaded, setDownloaded] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(37);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = audio.current!;
    return () => el.pause();
  }, []);
  useEffect(() => { audio.current!.volume = volume / 100; }, [volume]);

  const track = tracks[index];
  const duration = seconds[track.sample];
  const player = screen === "Now playing";
  const shuffled = queue !== order;
  const results = screen === "Playing queue" ? queue
    : screen === "Library" ? (collection === "Favourites" ? stars : playlist)
    : screen === "Search" ? order.filter(i => {
      const { id, title, artist } = tracks[i];
      return [id, title, artist].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    }) : order;

  function toggle(items: number[]) {
    return items.includes(index) ? items.filter(i => i !== index) : [...items, index];
  }

  function shuffle() {
    if (shuffled) return setQueue(order);
    const rest = order.filter(i => i !== index);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    setQueue([index, ...rest]);
  }

  async function play(i: number) {
    const el = audio.current!;
    setError(false);
    if (index !== i) {
      el.src = `/${tracks[i].sample}.mp3`;
      setElapsed(0);
      setIndex(i);
      setLyrics(false);
    }
    try {
      await el.play();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setError(true);
    }
  }

  function choose(i: number) {
    setScreen("Now playing");
    void play(i);
  }

  const skip = (step: number) => play(queue[(queue.indexOf(index) + step + queue.length) % queue.length]);
  const playButton = (
    <button className="listen" aria-label={playing ? "Pause" : "Play"} onClick={() => {
      if (audio.current?.paused) void play(index);
      else audio.current?.pause();
    }}>
      {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
    </button>
  );

  return (
    <div className="handset">
      <audio ref={audio} src={`/${tracks[0].sample}.mp3`} preload="metadata" loop={repeating}
        onTimeUpdate={e => setElapsed(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { if (index !== queue[queue.length - 1]) void skip(1); }} />
      <div className="pixel-display">
        <div className="phone-status">
          <span><span aria-hidden>10:32</span><Music2 aria-hidden />Demo audio</span>
          <i aria-hidden />
          <span aria-hidden><BellOff /><Wifi /><Signal /><BatteryFull />93%</span>
        </div>
        {error && <p role="alert" className="audio-error">Couldn’t play the demo. Try again.</p>}
        {player ? (
          <div className="now-playing">
            <div className="ambient"><Artwork index={index} /></div>
            {lyrics ? (
              <div className="demo-lyrics">
                <MessageSquareQuote />
                <strong>Lyrics</strong>
                <p>The demo audio is instrumental. Open this song in Meowsic to check for lyrics.</p>
                <button onClick={() => setLyrics(false)}>Back to artwork</button>
              </div>
            ) : (
              <button className="cover" aria-label="Show home" title="Show home" onClick={() => setScreen("Home")}>
                <Artwork index={index} />
              </button>
            )}
            <div className="track-info">
              <div aria-live="polite" className="song">
                <strong className={track.title.length > 14 ? "long-title" : ""}>{track.title}</strong>
                <small>{track.artist}</small>
              </div>
              <button aria-label="Add to playlist" aria-pressed={playlist.includes(index)}
                title={playlist.includes(index) ? "Remove from My playlist" : "Add to My playlist"}
                onClick={() => setPlaylist(toggle)}>
                {playlist.includes(index) ? <CircleCheck /> : <CirclePlus />}
              </button>
              <a href={`/${track.sample}.mp3`} download={`meowsic-demo-${track.sample}.mp3`}
                aria-label="Download demo audio" title="Download demo audio"
                onClick={() => { if (!downloaded.includes(index)) setDownloaded([...downloaded, index]); }}>
                {downloaded.includes(index) ? <Check /> : (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M9 3h6v7h4l-7 7-7-7h4z"/><rect x="4" y="19" width="16" height="2.3" rx="1.15" />
                  </svg>
                )}
              </a>
              <button aria-label="Favourite" aria-pressed={stars.includes(index)}
                title="Favourite" onClick={() => setStars(toggle)}>
                <Star fill={stars.includes(index) ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="timeline">
              <Slider label="Playback position" max={duration} value={elapsed}
                onChange={v => { audio.current!.currentTime = v; setElapsed(v); }} />
              <div className="times"><span>{time(elapsed)}</span><span>{time(duration)}</span></div>
            </div>
            <div className="transport">
              <button aria-label="Previous track" onClick={() => skip(-1)}><Rewind fill="currentColor" /></button>
              {playButton}
              <button aria-label="Next track" onClick={() => skip(1)}><FastForward fill="currentColor" /></button>
            </div>
            <div className="volume-row">
              <button aria-label="Mute" onClick={() => setVolume(0)}>{volume ? <Volume1 /> : <VolumeX />}</button>
              <Slider label="Volume" max={100} value={volume} onChange={setVolume} />
              <button aria-label="Full volume" onClick={() => setVolume(100)}><Volume2 /></button>
            </div>
            <div className="player-tools">
              <button aria-label="Playing queue" title="Playing queue" onClick={() => setScreen("Playing queue")}><List /></button>
              <div>
                <button aria-label="Shuffle" aria-pressed={shuffled} title="Shuffle" onClick={shuffle}><Shuffle /></button>
                <button aria-label="Repeat" aria-pressed={repeating} title="Repeat" onClick={() => setRepeating(!repeating)}><Repeat /></button>
              </div>
              <button aria-label="Lyrics" aria-pressed={lyrics} title="Lyrics" onClick={() => setLyrics(!lyrics)}><MessageSquareQuote /></button>
            </div>
          </div>
        ) : (
          <div className="phone-library">
            <div className="library-title">
              <h2>{screen === "Home" ? "Start listening" : screen}</h2>
              <button aria-label="Show player" onClick={() => setScreen("Now playing")}><ChevronDown /></button>
            </div>
            {screen === "Search" && <input type="search" aria-label="Search tracks" placeholder="Search songs or artists" maxLength={80} value={query} onChange={e => setQuery(e.target.value)} />}
            {screen === "Library" && (
              <div className="collections">
                {["Favourites", "My playlist"].map(name => <button key={name} aria-pressed={collection === name}
                  onClick={() => setCollection(name)}>{name}</button>)}
              </div>
            )}
            <div className="track-list" key={screen}>
              {results.map(i => (
                <button key={i} onClick={() => choose(i)} aria-current={i === index}>
                  <Artwork index={i} />
                  <span><b>{tracks[i].title}</b><small>{tracks[i].artist}</small></span>
                  <Play size={15} fill={i === index ? "currentColor" : "none"} />
                </button>
              ))}
              {!results.length && <p>{screen === "Search" ? "No matching tracks." : collection === "Favourites"
                ? "Tap the star on a song to save it here." : "Tap the plus on a song to add it here."}</p>}
            </div>
            <div className="mini">
              <button aria-label="Return to player" onClick={() => setScreen("Now playing")}><Artwork index={index} />{track.title}</button>
              {playButton}
              <button aria-label="Next track" onClick={() => skip(1)}><FastForward fill="currentColor" /></button>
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
