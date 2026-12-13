"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Download,
  Home,
  LayoutGrid,
  ListMusic,
  MessageSquareQuote,
  Mic,
  MoreVertical,
  Music2,
  Pause,
  Play,
  Plus,
  PlusCircle,
  Repeat,
  Search,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  Star,
  Timer,
  Users,
  Volume1,
  Volume2,
  X,
  Check,
} from "lucide-react";

export type PhoneTab = "home" | "search" | "library";
export type NowPlayingTheme = "glass" | "ambient" | "amoled";
export type ScreenKey =
  | "home"
  | "search"
  | "library"
  | "player-glass"
  | "player-ambient"
  | "player-amoled";

export interface ShowcaseTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  downloaded: boolean;
  palette: [string, string, string];
  accent: string;
  tag?: string;
}

const TRACKS: ShowcaseTrack[] = [
  {
    id: "asalayavale",
    title: 'Asalayavale (From "Khalifa")',
    artist: "Jakes Bejoy",
    durationSec: 302,
    downloaded: true,
    palette: ["#0E7490", "#D97706", "#9F1239"],
    accent: "#7A4434",
    tag: "KHALIFA",
  },
  {
    id: "veera",
    title: 'Veera Veera (From "O.M")',
    artist: "Sai Abhyankkar, Ritesh G Rao",
    durationSec: 252,
    downloaded: true,
    palette: ["#991B1B", "#450A0A", "#18181B"],
    accent: "#5C1919",
    tag: "O.M",
  },
  {
    id: "bindaas",
    title: 'Bindaas (From "Jailer 2")',
    artist: "Deepthi Suresh, Anirudh",
    durationSec: 215,
    downloaded: false,
    palette: ["#B45309", "#7C2D12", "#292524"],
    accent: "#6B3418",
    tag: "JAILER 2",
  },
  {
    id: "yeshanagula",
    title: 'Yeshanagula (From "The Paradise")',
    artist: "Anirudh Ravichander",
    durationSec: 228,
    downloaded: true,
    palette: ["#BE123C", "#854D0E", "#1E1B4B"],
    accent: "#6E2335",
    tag: "PARADISE",
  },
  {
    id: "qaafirana",
    title: "Qaafirana",
    artist: "Arijit Singh",
    durationSec: 342,
    downloaded: true,
    palette: ["#4338CA", "#7C3AED", "#1E1B4B"],
    accent: "#392F75",
    tag: "KEDARNATH",
  },
  {
    id: "namo",
    title: "Namo Namo",
    artist: "Amit Trivedi",
    durationSec: 322,
    downloaded: false,
    palette: ["#1D4ED8", "#0EA5E9", "#172554"],
    accent: "#1B3F7A",
    tag: "HIMALAYA",
  },
  {
    id: "nazar",
    title: "Nazar Lagi",
    artist: "Goldie Sohel",
    durationSec: 234,
    downloaded: false,
    palette: ["#92400E", "#78350F", "#1C1917"],
    accent: "#573218",
  },
  {
    id: "annakiliye",
    title: "Annakiliye",
    artist: "Smith Asher",
    durationSec: 245,
    downloaded: true,
    palette: ["#334155", "#0F172A", "#020617"],
    accent: "#283548",
  },
];

const CATEGORIES = [
  { title: "Chill & Relax", bg: "#007A61", sub: "Coffee Blend", accent: "#054F3E" },
  { title: "On The Road", bg: "#1B55DF", sub: "Drive Mix", accent: "#17307A" },
  { title: "Pure Energy", bg: "#B45309", sub: "High Tempo", accent: "#7C2D12" },
  { title: "Feel Good", bg: "#926000", sub: "Sunlit Hits", accent: "#6B4400" },
] as const;

const PLAYLISTS = [
  { name: "My Mix", count: 11, indices: [0, 1, 3, 4] },
  { name: "English", count: 6, indices: [4, 5, 7, 2] },
  { name: "Tamil Hits", count: 4, indices: [1, 2, 3, 0] },
  { name: "Late Night Vibes", count: 100, indices: [4, 6, 7, 5] },
  { name: "Tamil Classics", count: 18, indices: [0, 3, 1, 7] },
] as const;

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function CoverArt({
  track,
  sizeClass = "w-11 h-11 rounded-lg",
  showBadge = false,
}: {
  track: ShowcaseTrack;
  sizeClass?: string;
  showBadge?: boolean;
}) {
  const [c1, c2, c3] = track.palette;
  return (
    <div
      className={`relative overflow-hidden shrink-0 select-none border border-white/[0.12] ${sizeClass}`}
      style={{
        background: `radial-gradient(110% 110% at 18% 18%, ${c1} 0%, ${c2} 52%, ${c3} 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 75% 75%, rgba(255,255,255,0.22) 0%, transparent 55%)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Music2 className="w-2/5 h-2/5 text-white/30" strokeWidth={1.5} />
      </div>
      {showBadge && track.tag && (
        <span className="absolute bottom-1.5 inset-x-1.5 text-center font-heading font-bold text-[9px] tracking-wider text-white/95 drop-shadow">
          {track.tag}
        </span>
      )}
    </div>
  );
}

interface PhoneShowcaseUIProps {
  activeBeat: number;
  availableScreens?: Partial<Record<ScreenKey, string>>;
}

export default function PhoneShowcaseUI({
  activeBeat,
  availableScreens = {},
}: PhoneShowcaseUIProps) {
  const [activeTab, setActiveTab] = useState<PhoneTab>("home");
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [playerTheme, setPlayerTheme] = useState<NowPlayingTheme>("glass");
  const [activeTrackId, setActiveTrackId] = useState<string>("asalayavale");
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0.02);
  const [volume, setVolume] = useState(0.32);
  const [favourites, setFavourites] = useState<Record<string, boolean>>({
    asalayavale: true,
    yeshanagula: true,
    qaafirana: true,
  });
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatOn, setRepeatOn] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentIds, setRecentIds] = useState<string[]>([
    "asalayavale",
    "nazar",
    "yeshanagula",
    "annakiliye",
    "veera",
    "qaafirana",
  ]);
  const [viewMode, setViewMode] = useState<"simulator" | "screenshots">("simulator");

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastScrollTop = useRef(0);

  const hasRealScreenshots = Object.keys(availableScreens).length > 0;

  // Sync phone state gently with scroll showcase beats
  useEffect(() => {
    setShowQueue(false);
    if (activeBeat === 0) {
      setIsPlayerOpen(false);
      setActiveTab("home");
    } else if (activeBeat === 1) {
      setIsPlayerOpen(false);
      setActiveTab("search");
    } else if (activeBeat === 2) {
      setIsPlayerOpen(false);
      setActiveTab("library");
    } else if (activeBeat === 3) {
      setIsPlayerOpen(true);
    }
  }, [activeBeat]);

  // Reset scroll collapse when switching tabs
  useEffect(() => {
    setIsDockCollapsed(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // Gentle playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setProgress((prev) => (prev >= 0.99 ? 0 : prev + 0.0033));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const currentTrack = useMemo(
    () => TRACKS.find((t) => t.id === activeTrackId) ?? TRACKS[0],
    [activeTrackId]
  );

  const favCount = useMemo(
    () => 5 + Object.values(favourites).filter(Boolean).length,
    [favourites]
  );

  const filteredRecents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = recentIds
      .map((id) => TRACKS.find((t) => t.id === id))
      .filter((t): t is ShowcaseTrack => Boolean(t));
    if (!q) return list;
    return TRACKS.filter(
      (t) => t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)
    );
  }, [recentIds, searchQuery]);

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectTrack = (track: ShowcaseTrack, openNowPlaying = false) => {
    setActiveTrackId(track.id);
    setProgress(0.02);
    setIsPlaying(true);
    if (openNowPlaying) setIsPlayerOpen(true);
  };

  const handleNext = () => {
    const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
    const next = TRACKS[(idx + 1) % TRACKS.length];
    selectTrack(next);
  };

  const handlePrev = () => {
    const idx = TRACKS.findIndex((t) => t.id === currentTrack.id);
    const prev = TRACKS[(idx - 1 + TRACKS.length) % TRACKS.length];
    selectTrack(prev);
  };

  const handleFeedScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const top = e.currentTarget.scrollTop;
    if (top > 48 && top > lastScrollTop.current) {
      setIsDockCollapsed(true);
    } else if (top < 24) {
      setIsDockCollapsed(false);
    }
    lastScrollTop.current = top;
  };

  const resolvedScreenSrc = useMemo(() => {
    if (!hasRealScreenshots) return null;
    if (isPlayerOpen) {
      return (
        availableScreens[`player-${playerTheme}`] ??
        availableScreens["player-glass"] ??
        availableScreens.home ??
        null
      );
    }
    return availableScreens[activeTab] ?? availableScreens.home ?? null;
  }, [hasRealScreenshots, isPlayerOpen, playerTheme, activeTab, availableScreens]);

  const elapsedSec = Math.floor(progress * currentTrack.durationSec);

  const navItems: { id: PhoneTab; label: string; icon: typeof Home }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "search", label: "Search", icon: Search },
    { id: "library", label: "Library", icon: ListMusic },
  ];

  const ActiveCollapsedIcon =
    navItems.find((n) => n.id === activeTab)?.icon ?? Home;

  return (
    <div className="relative w-full h-full flex flex-col bg-[#07090F] text-[#F5F5F7] select-none overflow-hidden">
      {/* Android Status Bar */}
      <div className="relative z-40 px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-medium text-white/90 tabular-nums pointer-events-none">
        <span>3:29</span>
        {/* Punch-hole camera */}
        <span className="w-3 h-3 rounded-full bg-black border border-white/15" />
        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="inline-block w-2.5 h-2 border border-white/80 rounded-[2px] relative">
            <span className="absolute inset-y-0.5 left-0.5 right-1 bg-white/90 rounded-[1px]" />
          </span>
          <span>86%</span>
        </div>
      </div>

      {/* Optional Real Screenshot Switcher (only shown if public/screens/ files exist) */}
      {hasRealScreenshots && (
        <div className="relative z-40 px-4 pb-1.5 flex justify-end">
          <button
            type="button"
            onClick={() =>
              setViewMode((m) => (m === "simulator" ? "screenshots" : "simulator"))
            }
            className="liquid-glass px-2.5 py-0.5 rounded-full text-[10px] font-mono text-white/90 hover:text-white"
          >
            {viewMode === "simulator" ? "View Real Screenshot" : "Back to Interactive"}
          </button>
        </div>
      )}

      {viewMode === "screenshots" && resolvedScreenSrc ? (
        <div className="relative flex-1 w-full aspect-[9/20] overflow-hidden bg-black">
          <Image
            src={resolvedScreenSrc}
            alt={`Meowsic Android ${isPlayerOpen ? playerTheme : activeTab} screenshot`}
            fill
            unoptimized
            quality={100}
            sizes="340px"
            className="object-cover object-top"
          />
        </div>
      ) : (
        <div className="relative flex-1 overflow-hidden">
          {/* 320ms GPU-accelerated tab stack */}
          <AnimatePresence mode="wait" initial={false}>
            {!isPlayerOpen && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
                className="relative h-full w-full"
              >
                {/* HOME TAB */}
                {activeTab === "home" && (
                  <div className="relative h-full">
                    {/* Floating Glass Top Chrome (refracts scrolling artwork beneath) */}
                    <div className="absolute top-1.5 inset-x-3.5 z-20 flex items-center justify-between pointer-events-none">
                      <button
                        type="button"
                        onClick={() => setActiveTab("library")}
                        aria-label="Open Library profile"
                        className="liquid-glass pointer-events-auto w-9 h-9 rounded-full p-0.5 flex items-center justify-center"
                      >
                        <span className="w-full h-full rounded-full bg-gradient-to-br from-[#38BDF8] via-[#1E3A8A] to-[#0F172A] flex items-center justify-center text-[11px] font-heading font-semibold text-white">
                          S
                        </span>
                      </button>

                      <div className="liquid-glass pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 rounded-full">
                        <button
                          type="button"
                          onClick={() => setIsPlayerOpen(true)}
                          aria-label="Player themes"
                          className="text-white/95 hover:text-[#FE0345] transition-colors"
                        >
                          <Settings className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab("search")}
                          aria-label="Go to Search"
                          className="text-white/95 hover:text-[#64D2FF] transition-colors"
                        >
                          <Search className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>

                    {/* Scrollable Content Layer (Zero Liquid Glass inside content) */}
                    <div
                      ref={scrollContainerRef}
                      onScroll={handleFeedScroll}
                      className="h-full overflow-y-auto no-scrollbar px-3.5 pt-14 pb-36 space-y-5"
                    >
                      <div>
                        <p className="text-[11px] text-[#8E8E93]">
                          Jump into a session based on your tastes
                        </p>
                        <h3 className="font-heading text-xl font-bold tracking-tight text-white mt-0.5">
                          Start listening
                        </h3>
                        <div className="mt-2.5 space-y-2">
                          {TRACKS.slice(1, 4).map((track) => {
                            const isActive = track.id === currentTrack.id;
                            return (
                              <button
                                key={track.id}
                                type="button"
                                onClick={() => selectTrack(track)}
                                className="w-full flex items-center gap-2.5 text-left rounded-xl p-1 hover:bg-white/[0.05] transition-colors"
                              >
                                <CoverArt track={track} sizeClass="w-11 h-11 rounded-lg" />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={`text-[13px] font-semibold truncate ${
                                      isActive ? "text-[#5AC8FA]" : "text-white"
                                    }`}
                                  >
                                    {track.title}
                                  </p>
                                  <p className="text-[11px] text-[#8E8E93] truncate">
                                    {track.artist}
                                  </p>
                                </div>
                                <MoreVertical className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Recents Horizontal Strip */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-heading text-base font-bold text-white">
                            Recents
                          </h4>
                          <span className="text-[11px] text-[#8E8E93]">Show all</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {TRACKS.slice(3, 6).map((track) => (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => selectTrack(track)}
                              className="text-left group"
                            >
                              <CoverArt
                                track={track}
                                sizeClass="w-full aspect-square rounded-lg group-hover:scale-[1.02] transition-transform"
                                showBadge
                              />
                              <p className="text-[11px] font-semibold text-white truncate mt-1">
                                {track.title}
                              </p>
                              <p className="text-[10px] text-[#8E8E93] truncate">
                                {track.artist}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* High-saturation Hitlists right beneath floating glass dock */}
                      <div>
                        <h4 className="font-heading text-base font-bold text-white mb-2">
                          India&apos;s biggest hits
                        </h4>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => selectTrack(TRACKS[1])}
                            className="text-left group"
                          >
                            <div className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#FE0345] via-[#9F1239] to-[#120409] p-2.5 flex flex-col justify-between">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-white/80">
                                Hitlist
                              </span>
                              <span className="font-heading font-extrabold text-sm leading-tight text-white tracking-tight">
                                KOLLYWOOD
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-white mt-1 truncate">
                              Kollywood Hitlist
                            </p>
                            <p className="text-[10px] text-[#8E8E93] truncate">
                              Anirudh, Sai Abhyankkar
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => selectTrack(TRACKS[0])}
                            className="text-left group"
                          >
                            <div className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#10B981] via-[#047857] to-[#041812] p-2.5 flex flex-col justify-between">
                              <span className="text-[9px] font-mono uppercase tracking-widest text-white/80">
                                Hitlist
                              </span>
                              <span className="font-heading font-extrabold text-sm leading-tight text-white tracking-tight">
                                MOLLYWOOD
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-white mt-1 truncate">
                              Mollywood Hitlist
                            </p>
                            <p className="text-[10px] text-[#8E8E93] truncate">
                              Jakes Bejoy, Sushin
                            </p>
                          </button>
                        </div>
                      </div>

                      {/* Extra row so scrolling into collapsed state feels effortless */}
                      <div>
                        <h4 className="font-heading text-base font-bold text-white mb-2">
                          Trending for you
                        </h4>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#A855F7] via-[#7E22CE] to-[#2E1065] p-3 flex items-end border border-white/10">
                            <span className="font-heading text-xs font-bold text-white">
                              Bridal Entry Mix
                            </span>
                          </div>
                          <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#22C55E] via-[#15803D] to-[#052E16] p-3 flex items-end border border-white/10">
                            <span className="font-heading text-xs font-bold text-white">
                              Late Night Opus
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SEARCH TAB */}
                {activeTab === "search" && (
                  <div className="relative h-full">
                    {/* Floating Glass Search Capsule + Mic */}
                    <div className="absolute top-1.5 inset-x-3.5 z-20 flex items-center gap-2">
                      <div className="liquid-glass flex-1 flex items-center gap-2 px-3 py-2 rounded-full">
                        <Search className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search Music, Artists, Album..."
                          aria-label="Search simulated tracks"
                          className="w-full bg-transparent text-[12px] text-white placeholder-[#8E8E93] focus:outline-none"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            aria-label="Clear search"
                            className="text-[#8E8E93] hover:text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label="Voice search"
                        onClick={() => setSearchQuery("Asalayavale")}
                        className="liquid-glass w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white/95 hover:text-[#FE0345] transition-colors"
                      >
                        <Mic className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div
                      ref={scrollContainerRef}
                      onScroll={handleFeedScroll}
                      className="h-full overflow-y-auto no-scrollbar px-3.5 pt-14 pb-36 space-y-4"
                    >
                      <div>
                        <h3 className="font-heading text-base font-bold text-white mb-2">
                          Recents
                        </h3>
                        <div className="space-y-2">
                          {filteredRecents.map((track) => {
                            const isActive = track.id === currentTrack.id;
                            const isFav = Boolean(favourites[track.id]);
                            return (
                              <div
                                key={track.id}
                                className="flex items-center gap-2.5 rounded-xl p-1 hover:bg-white/[0.04] transition-colors"
                              >
                                <button
                                  type="button"
                                  onClick={() => selectTrack(track)}
                                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                                >
                                  <CoverArt track={track} sizeClass="w-10 h-10 rounded-lg" />
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`text-[12.5px] font-semibold truncate ${
                                        isActive ? "text-[#5AC8FA]" : "text-white"
                                      }`}
                                    >
                                      {track.title}
                                    </p>
                                    <p className="text-[10.5px] text-[#8E8E93] truncate">
                                      Song • {track.artist}
                                    </p>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleFavourite(track.id)}
                                  aria-label={`Toggle favourite for ${track.title}`}
                                  className="p-1 text-[#8E8E93] hover:text-white"
                                >
                                  <Star
                                    className={`w-3.5 h-3.5 ${
                                      isFav ? "fill-[#FE0345] text-[#FE0345]" : ""
                                    }`}
                                    strokeWidth={1.75}
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRecentIds((ids) => ids.filter((id) => id !== track.id))
                                  }
                                  aria-label={`Remove ${track.title}`}
                                  className="p-1 text-[#8E8E93] hover:text-white"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-heading text-base font-bold text-white mb-2.5">
                          Browse Categories
                        </h4>
                        <div className="grid grid-cols-2 gap-2.5">
                          {CATEGORIES.map((cat) => (
                            <button
                              key={cat.title}
                              type="button"
                              onClick={() => setSearchQuery("")}
                              className="relative h-20 rounded-xl p-2.5 text-left overflow-hidden transition-transform active:scale-95"
                              style={{ backgroundColor: cat.bg }}
                            >
                              <span className="relative z-10 font-heading text-[12px] font-bold leading-tight text-white block max-w-[75%]">
                                {cat.title}
                              </span>
                              <div
                                className="absolute -bottom-2 -right-2 w-12 h-12 rounded-lg rotate-12 border border-white/25 flex items-center justify-center shadow-lg"
                                style={{ backgroundColor: cat.accent }}
                              >
                                <span className="text-[8px] font-mono text-white/90 text-center leading-tight px-1">
                                  {cat.sub}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* LIBRARY TAB */}
                {activeTab === "library" && (
                  <div className="relative h-full">
                    <div
                      ref={scrollContainerRef}
                      onScroll={handleFeedScroll}
                      className="h-full overflow-y-auto no-scrollbar px-3.5 pt-2 pb-36 space-y-4"
                    >
                      {/* Library Header + Glass Buttons */}
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading text-2xl font-bold tracking-tight text-white">
                          Library
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Community playlists"
                            className="liquid-glass w-8 h-8 rounded-full flex items-center justify-center text-white/95"
                          >
                            <Users className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            aria-label="Create playlist"
                            className="liquid-glass w-8 h-8 rounded-full flex items-center justify-center text-white/95"
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>

                      {/* Favourites & Downloads Cards (Content layer material, zero glass-on-glass) */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => selectTrack(TRACKS[0], true)}
                          className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-3 text-left hover:bg-white/[0.08] transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center">
                              <Star
                                className="w-4 h-4 fill-[#FE0345] text-[#FE0345]"
                                strokeWidth={1.75}
                              />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#8E8E93]" />
                          </div>
                          <p className="font-heading text-[13px] font-semibold text-white">
                            Favourites
                          </p>
                          <p className="text-[11px] text-[#8E8E93] tabular-nums">
                            {favCount} tracks
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => selectTrack(TRACKS[1], true)}
                          className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-3 text-left hover:bg-white/[0.08] transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center">
                              <Download
                                className="w-4 h-4 text-[#FE0345]"
                                strokeWidth={2}
                              />
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#8E8E93]" />
                          </div>
                          <p className="font-heading text-[13px] font-semibold text-white">
                            Downloads
                          </p>
                          <p className="text-[11px] text-[#8E8E93] tabular-nums">
                            23 offline
                          </p>
                        </button>
                      </div>

                      {/* Your Playlists with 2x2 Circular Artwork Collages */}
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-baseline gap-2">
                            <h4 className="font-heading text-base font-bold text-white">
                              Your Playlists
                            </h4>
                            <span className="text-xs text-[#8E8E93] tabular-nums">
                              {PLAYLISTS.length}
                            </span>
                          </div>
                          <LayoutGrid className="w-4 h-4 text-[#8E8E93]" />
                        </div>

                        <div className="space-y-2">
                          {PLAYLISTS.map((pl) => (
                            <button
                              key={pl.name}
                              type="button"
                              onClick={() => selectTrack(TRACKS[pl.indices[0]])}
                              className="w-full flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/[0.06] p-2.5 text-left hover:bg-white/[0.07] transition-colors"
                            >
                              {/* 2x2 Circular Artwork Collage */}
                              <div className="grid grid-cols-2 gap-0.5 w-10 h-10 shrink-0">
                                {pl.indices.map((idx, slot) => (
                                  <CoverArt
                                    key={`${pl.name}-${slot}`}
                                    track={TRACKS[idx]}
                                    sizeClass="w-[18px] h-[18px] rounded-full"
                                  />
                                ))}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-white truncate">
                                  {pl.name}
                                </p>
                                <p className="text-[11px] text-[#8E8E93] tabular-nums">
                                  {pl.count} tracks
                                </p>
                              </div>
                              <MoreVertical className="w-3.5 h-3.5 text-[#8E8E93]" />
                              <ChevronRight className="w-3.5 h-3.5 text-[#8E8E93]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* FLOATING REFRACTING CHROME: Mini-Player + Dock (or Scroll-Collapsed Inline State) */}
          {!isPlayerOpen && (
            <div className="absolute inset-x-3 bottom-3 z-30 pointer-events-none">
              {isDockCollapsed ? (
                /* Scroll-Collapsed: Compact Circular Active Tab Button + Inline Mini-Player */
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="flex items-center gap-2 pointer-events-auto"
                >
                  <button
                    type="button"
                    onClick={() => setIsDockCollapsed(false)}
                    aria-label="Expand navigation dock"
                    className="liquid-glass w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                  >
                    <ActiveCollapsedIcon
                      className="w-5 h-5 text-[#FE0345]"
                      strokeWidth={2}
                    />
                  </button>

                  <div className="liquid-glass flex-1 min-w-0 rounded-full px-2.5 py-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlayerOpen(true)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left"
                    >
                      <CoverArt
                        track={currentTrack}
                        sizeClass="w-8 h-8 rounded-lg"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-semibold text-white truncate">
                          {currentTrack.title}
                        </p>
                        <p className="text-[10px] text-[#8E8E93] truncate">
                          {currentTrack.artist}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="p-1.5 text-white hover:scale-105 transition-transform"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-white" />
                      ) : (
                        <Play className="w-4 h-4 fill-white" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next track"
                      className="p-1.5 text-white hover:scale-105 transition-transform"
                    >
                      <SkipForward className="w-4 h-4 fill-white" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Expanded Stack: Floating Mini-Player Capsule + 3-Tab Liquid Glass Dock */
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="space-y-2 pointer-events-auto"
                >
                  {/* Mini-Player Capsule */}
                  <div className="liquid-glass rounded-full px-2.5 py-1.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsPlayerOpen(true)}
                      aria-label="Expand Now Playing"
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                    >
                      <CoverArt
                        track={currentTrack}
                        sizeClass="w-9 h-9 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-semibold text-white truncate">
                          {currentTrack.title}
                        </p>
                        <p className="text-[10.5px] text-white/70 truncate">
                          {currentTrack.artist}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="p-1.5 text-white hover:scale-110 transition-transform"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-white" />
                      ) : (
                        <Play className="w-4 h-4 fill-white" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next track"
                      className="p-1.5 text-white hover:scale-110 transition-transform"
                    >
                      <SkipForward className="w-4 h-4 fill-white" />
                    </button>
                  </div>

                  {/* Floating 3-Tab Liquid Glass Dock */}
                  <div className="liquid-glass rounded-full p-1 grid grid-cols-3 items-center">
                    {navItems.map(({ id, label, icon: Icon }) => {
                      const active = activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveTab(id)}
                          aria-label={label}
                          className="relative py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium"
                        >
                          {active && (
                            <motion.span
                              layoutId="phone-dock-pill"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="absolute inset-0 rounded-full bg-[#0A0C12]/70 border border-white/[0.14]"
                            />
                          )}
                          <Icon
                            className={`relative z-10 w-4 h-4 transition-colors ${
                              active ? "text-[#FE0345]" : "text-white/[0.94]"
                            }`}
                            strokeWidth={active ? 2.1 : 1.8}
                          />
                          <span
                            className={`relative z-10 leading-none transition-colors ${
                              active ? "text-[#FF3B6B]" : "text-white/[0.94]"
                            }`}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* EXPANDED NOW PLAYING OVERLAY WITH 3 SWITCHABLE THEMES */}
          <AnimatePresence>
            {isPlayerOpen && (
              <motion.div
                key="now-playing"
                initial={{ y: "100%", opacity: 0.6 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0.6 }}
                transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
                className="absolute inset-0 z-30 flex flex-col overflow-hidden"
              >
                {/* Theme Backgrounds */}
                {playerTheme === "glass" && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `radial-gradient(circle at 25% 18%, ${currentTrack.palette[0]}88 0%, #3E4C63 42%, #1D2535 100%)`,
                    }}
                  />
                )}
                {playerTheme === "ambient" && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, ${currentTrack.palette[0]} 0%, ${currentTrack.accent} 55%, #3B1E19 100%)`,
                    }}
                  />
                )}
                {playerTheme === "amoled" && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, #0D1E42 0%, #050914 38%, #000000 72%)",
                    }}
                  />
                )}

                {/* 3-Theme Switcher Strip (Interactive Demo Control) */}
                <div className="relative z-20 px-3 pt-1 pb-2 flex justify-center">
                  <div className="liquid-glass rounded-full p-0.5 inline-flex items-center gap-0.5">
                    {(
                      [
                        { id: "glass", label: "Liquid Glass" },
                        { id: "ambient", label: "Ambient" },
                        { id: "amoled", label: "AMOLED" },
                      ] as const
                    ).map((t) => {
                      const active = playerTheme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setPlayerTheme(t.id)}
                          className={`relative px-2.5 py-1 rounded-full text-[10px] font-medium transition-colors ${
                            active ? "text-white" : "text-white/70 hover:text-white"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="np-theme-pill"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="absolute inset-0 rounded-full bg-[#D10239]"
                            />
                          )}
                          <span className="relative z-10">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* THEME 1: LIQUID GLASS FROSTED */}
                {playerTheme === "glass" && (
                  <div className="relative z-10 flex-1 flex flex-col justify-between px-4 pb-4 pt-1">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setIsPlayerOpen(false)}
                        aria-label="Collapse player"
                        className="liquid-glass w-9 h-9 rounded-full flex items-center justify-center text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowQueue((q) => !q)}
                        className="liquid-glass px-3.5 py-1.5 rounded-full flex items-center gap-1.5 text-[11px] font-medium text-white"
                      >
                        <ListMusic className="w-3.5 h-3.5" />
                        <span className="tabular-nums">Playing Queue (50)</span>
                      </button>
                    </div>

                    <div className="mx-auto w-[78%] aspect-square">
                      <CoverArt
                        track={currentTrack}
                        sizeClass="w-full h-full rounded-2xl shadow-2xl"
                        showBadge
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-heading text-base font-bold text-white truncate">
                            {currentTrack.title}
                          </p>
                          <p className="text-xs text-white/85 truncate">
                            {currentTrack.artist}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            title="Downloaded offline"
                            className="liquid-glass w-8 h-8 rounded-full flex items-center justify-center"
                          >
                            <Check className="w-3.5 h-3.5 text-[#5AC8FA]" strokeWidth={2.5} />
                          </span>
                          <span
                            title="Add to playlist"
                            className="liquid-glass w-8 h-8 rounded-full flex items-center justify-center text-white"
                          >
                            <Plus className="w-4 h-4" />
                          </span>
                        </div>
                      </div>

                      {/* Scrub Bar */}
                      <div>
                        <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
                          <div
                            className="h-full bg-[#5AC8FA] rounded-full transition-all"
                            style={{ width: `${Math.max(4, progress * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-white/85 tabular-nums mt-1">
                          <span>{formatClock(elapsedSec)}</span>
                          <span>{formatClock(currentTrack.durationSec)}</span>
                        </div>
                      </div>

                      {/* 3 Large Circular Liquid Glass Transport Buttons */}
                      <div className="flex items-center justify-center gap-4">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous"
                          className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-white active:scale-95 transition-transform"
                        >
                          <SkipBack className="w-5 h-5 fill-white" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          aria-label={isPlaying ? "Pause" : "Play"}
                          className="liquid-glass w-16 h-16 rounded-full flex items-center justify-center text-white active:scale-95 transition-transform"
                        >
                          {isPlaying ? (
                            <Pause className="w-6 h-6 fill-white" />
                          ) : (
                            <Play className="w-6 h-6 fill-white ml-0.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next"
                          className="liquid-glass w-14 h-14 rounded-full flex items-center justify-center text-white active:scale-95 transition-transform"
                        >
                          <SkipForward className="w-5 h-5 fill-white" />
                        </button>
                      </div>

                      {/* 3-Segment Bottom Liquid Glass Dock */}
                      <div className="liquid-glass rounded-full p-1 grid grid-cols-3 items-center">
                        <button
                          type="button"
                          onClick={() => setShuffleOn((s) => !s)}
                          aria-label="Shuffle"
                          className={`py-2 rounded-full flex justify-center ${
                            shuffleOn ? "text-[#5AC8FA]" : "text-white/90"
                          }`}
                        >
                          <Shuffle className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRepeatOn((r) => !r)}
                          aria-label="Repeat"
                          className={`py-2 rounded-full flex justify-center ${
                            repeatOn ? "text-[#5AC8FA]" : "text-white/90"
                          }`}
                        >
                          <Repeat className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavourite(currentTrack.id)}
                          aria-label="Favourite"
                          className={`py-2 rounded-full flex justify-center ${
                            favourites[currentTrack.id]
                              ? "bg-white/15 border border-white/20"
                              : ""
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              favourites[currentTrack.id]
                                ? "fill-white text-white"
                                : "text-white/85"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* THEME 2: FULL-BLEED AMBIENT */}
                {playerTheme === "ambient" && (
                  <div className="relative z-10 flex-1 flex flex-col justify-between pb-4">
                    <div className="relative h-[52%] w-full overflow-hidden">
                      <CoverArt
                        track={currentTrack}
                        sizeClass="w-full h-full rounded-none border-0"
                        showBadge
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, rgba(0,0,0,0.18) 0%, transparent 45%, ${currentTrack.accent} 100%)`,
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setIsPlayerOpen(false)}
                        aria-label="Collapse player"
                        className="liquid-glass absolute top-2 left-3.5 w-8 h-8 rounded-full flex items-center justify-center text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="px-4 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-heading text-base font-bold text-white truncate">
                            {currentTrack.title}
                          </p>
                          <p className="text-xs text-white/85 truncate">
                            {currentTrack.artist}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 text-white shrink-0">
                          <PlusCircle className="w-4 h-4 opacity-90" />
                          <Check className="w-4 h-4 text-[#5AC8FA]" strokeWidth={2.4} />
                          <button
                            type="button"
                            onClick={() => toggleFavourite(currentTrack.id)}
                            aria-label="Favourite"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                favourites[currentTrack.id]
                                  ? "fill-white text-white"
                                  : "text-white/75"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
                          <div
                            className="h-full bg-white rounded-full"
                            style={{ width: `${Math.max(4, progress * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-white/85 tabular-nums mt-1">
                          <span>{formatClock(elapsedSec)}</span>
                          <span>{formatClock(currentTrack.durationSec)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-9 text-white">
                        <button type="button" onClick={handlePrev} aria-label="Previous">
                          <SkipBack className="w-6 h-6 fill-white" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          aria-label={isPlaying ? "Pause" : "Play"}
                        >
                          {isPlaying ? (
                            <Pause className="w-7 h-7 fill-white" />
                          ) : (
                            <Play className="w-7 h-7 fill-white" />
                          )}
                        </button>
                        <button type="button" onClick={handleNext} aria-label="Next">
                          <SkipForward className="w-6 h-6 fill-white" />
                        </button>
                      </div>

                      {/* Volume Slider */}
                      <div className="flex items-center gap-2.5 text-white/80">
                        <Volume1 className="w-3.5 h-3.5 shrink-0" />
                        <div
                          onClick={() => setVolume((v) => (v > 0.7 ? 0.25 : v + 0.25))}
                          className="flex-1 h-1.5 rounded-full bg-white/25 cursor-pointer overflow-hidden"
                        >
                          <div
                            className="h-full bg-white rounded-full"
                            style={{ width: `${volume * 100}%` }}
                          />
                        </div>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      </div>

                      {/* Bottom Ambient Controls */}
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setShowQueue((q) => !q)}
                          aria-label="Queue"
                          className="liquid-glass w-9 h-9 rounded-full flex items-center justify-center text-white"
                        >
                          <ListMusic className="w-4 h-4" />
                        </button>
                        <div className="liquid-glass rounded-full px-4 py-2 flex items-center gap-6 text-white">
                          <button
                            type="button"
                            onClick={() => setShuffleOn((s) => !s)}
                            aria-label="Shuffle"
                            className={shuffleOn ? "text-[#5AC8FA]" : "text-white"}
                          >
                            <Shuffle className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRepeatOn((r) => !r)}
                            aria-label="Repeat"
                            className={repeatOn ? "text-[#5AC8FA]" : "text-white"}
                          >
                            <Repeat className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label="Lyrics"
                          className="liquid-glass w-9 h-9 rounded-full flex items-center justify-center text-white"
                        >
                          <MessageSquareQuote className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* THEME 3: AMOLED CLASSIC */}
                {playerTheme === "amoled" && (
                  <div className="relative z-10 flex-1 flex flex-col justify-between px-4 pb-4 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPlayerOpen(false)}
                        aria-label="Collapse player"
                        className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <div className="text-center min-w-0">
                        <p className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#8E8E93]">
                          NOW PLAYING
                        </p>
                        <p className="text-[11px] font-medium text-white truncate">
                          &quot;{currentTrack.title.split(" (")[0]}&quot; Radio
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white">
                        <MoreVertical className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="mx-auto w-[80%] aspect-square">
                      <CoverArt
                        track={currentTrack}
                        sizeClass="w-full h-full rounded-2xl shadow-2xl"
                        showBadge
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-[#8E8E93] mb-0.5">
                            <Music2 className="w-3 h-3" />
                          </div>
                          <p className="font-heading text-base font-bold text-white truncate">
                            {currentTrack.title}
                          </p>
                          <p className="text-xs text-[#8E8E93] truncate">
                            {currentTrack.artist}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavourite(currentTrack.id)}
                          aria-label="Favourite"
                          className="p-1.5"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              favourites[currentTrack.id]
                                ? "fill-white text-white"
                                : "text-[#8E8E93]"
                            }`}
                          />
                        </button>
                      </div>

                      <div>
                        <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
                          <div
                            className="h-full bg-white rounded-full"
                            style={{ width: `${Math.max(4, progress * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-[#8E8E93] tabular-nums mt-1">
                          <span>{formatClock(elapsedSec)}</span>
                          <span>{formatClock(currentTrack.durationSec)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between px-1">
                        <button
                          type="button"
                          onClick={() => setShuffleOn((s) => !s)}
                          aria-label="Shuffle"
                          className={shuffleOn ? "text-[#5AC8FA]" : "text-white/90"}
                        >
                          <Shuffle className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={handlePrev} aria-label="Previous">
                          <SkipBack className="w-5 h-5 fill-white text-white" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          aria-label={isPlaying ? "Pause" : "Play"}
                          className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center active:scale-95 transition-transform"
                        >
                          {isPlaying ? (
                            <Pause className="w-5 h-5 fill-black" />
                          ) : (
                            <Play className="w-5 h-5 fill-black ml-0.5" />
                          )}
                        </button>
                        <button type="button" onClick={handleNext} aria-label="Next">
                          <SkipForward className="w-5 h-5 fill-white text-white" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRepeatOn((r) => !r)}
                          aria-label="Repeat"
                          className={repeatOn ? "text-[#5AC8FA]" : "text-white/90"}
                        >
                          <Repeat className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Twin Outlined Action Pills */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 flex items-center gap-4 text-white/90">
                          <Check className="w-3.5 h-3.5 text-[#5AC8FA]" strokeWidth={2.5} />
                          <Timer className="w-3.5 h-3.5" />
                          <MessageSquareQuote className="w-3.5 h-3.5" />
                        </div>
                        <div className="rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 flex items-center gap-3.5 text-white/90">
                          <PlusCircle className="w-3.5 h-3.5" />
                          <button
                            type="button"
                            onClick={() => setShowQueue((q) => !q)}
                            aria-label="Open Queue"
                          >
                            <ListMusic className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Queue Drawer Overlay */}
                <AnimatePresence>
                  {showQueue && (
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "100%" }}
                      transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                      className="absolute inset-x-0 bottom-0 top-14 z-30 bg-[#07090F]/95 backdrop-blur-xl border-t border-white/15 rounded-t-3xl p-4 flex flex-col"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-heading text-sm font-bold text-white tabular-nums">
                          Playing Queue (50)
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowQueue(false)}
                          aria-label="Close queue"
                          className="p-1 text-[#8E8E93] hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
                        {TRACKS.map((track) => {
                          const active = track.id === currentTrack.id;
                          return (
                            <button
                              key={track.id}
                              type="button"
                              onClick={() => {
                                selectTrack(track);
                                setShowQueue(false);
                              }}
                              className="w-full flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white/[0.06] text-left"
                            >
                              <CoverArt track={track} sizeClass="w-9 h-9 rounded-lg" />
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-xs font-semibold truncate ${
                                    active ? "text-[#5AC8FA]" : "text-white"
                                  }`}
                                >
                                  {track.title}
                                </p>
                                <p className="text-[10px] text-[#8E8E93] truncate">
                                  {track.artist}
                                </p>
                              </div>
                              <span className="text-[10px] text-[#8E8E93] tabular-nums">
                                {formatClock(track.durationSec)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Android Bottom Navigation Gesture Bar */}
      <div className="relative z-40 w-full py-2 flex justify-center items-center bg-transparent pointer-events-none">
        <div className="w-24 h-1 rounded-full bg-white/30" />
      </div>
    </div>
  );
}
