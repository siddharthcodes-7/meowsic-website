"use client";

import { useState } from "react";
import { ArrowUpRight, Download, Pause, Play, RotateCcw, X } from "lucide-react";
import { useVersionInfo, resolveDownloadTarget, type VersionInfo } from "@/lib/version";
import Stage, { repository } from "./Stage";
import { GlassButton } from "./liquid-glass";
import {
  GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription,
  GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger,
} from "./liquid-glass/glass-dialog";

function Preview() {
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  return (
    <GlassDialog>
      <GlassDialogTrigger size="lg" icon={<Play fill="currentColor" />} iconPosition="start">See the app</GlassDialogTrigger>
      <GlassDialogContent className="preview">
        <div className="flex items-center justify-between">
          <GlassDialogTitle>Inside Meowsic</GlassDialogTitle>
          <GlassDialogClose aria-label="Close preview" className="px-3!"><X size={19} /></GlassDialogClose>
        </div>
        <GlassDialogDescription className="sr-only">Browse the music library and see Now Playing change from cover art to a full-screen video.</GlassDialogDescription>
        <button className="film" aria-label={ended ? "Replay preview" : playing ? "Pause preview" : "Play preview"}
          onClick={event => {
            const video = event.currentTarget.querySelector("video")!;
            if (video.paused) void video.play();
            else video.pause();
          }}>
          <video autoPlay playsInline muted src="/meowsic-preview.mp4" width={486} height={1000}
            onPlay={() => { setPlaying(true); setEnded(false); }}
            onPause={() => setPlaying(false)} onEnded={() => setEnded(true)} />
          <span className={playing ? "playing" : ""}>{ended ? <RotateCcw /> : playing ? <Pause /> : <Play />}</span>
        </button>
      </GlassDialogContent>
    </GlassDialog>
  );
}

export default function HomeClient({ initialVersion }: { initialVersion: VersionInfo }) {
  const version = useVersionInfo(initialVersion);
  const { href } = resolveDownloadTarget(version.apkUrl);
  return (
    <Stage>
      <h1>Music, <em>uninterrupted.</em></h1>
      <p className="intro">Music and podcasts for Android. No ads, no subscription.</p>
      <div className="actions">
        <GlassButton asChild size="lg" material="tinted" className="primary" icon={<Download />} iconPosition="start">
          <a href={href} download="Meowsic-release.apk">Download for Android</a>
        </GlassButton>
        <Preview />
      </div>
      <div className="release">
        <span>v{version.versionName}</span><span aria-hidden>·</span>
        <GlassDialog>
          <GlassDialogTrigger asChild><button className="quiet-link">Install guide <ArrowUpRight size={14} /></button></GlassDialogTrigger>
          <GlassDialogContent className="guide">
            <GlassDialogTitle>Install Meowsic on Android</GlassDialogTitle>
            <GlassDialogDescription>For Android 10 and later</GlassDialogDescription>
            <div className="min-h-0 space-y-4 overflow-y-auto leading-relaxed text-left">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Download Meowsic-release.apk from the official GitHub release.</li>
                <li>Open the file. If prompted, allow installs from this browser in Settings.</li>
                <li>Tap Install. You can turn the permission off again afterward.</li>
              </ol>
              <h2 className="font-semibold">What’s new in v{version.versionName}</h2>
              <p className="text-white/75">{version.changelog}</p>
              <a className="quiet-link underline" href={repository + "/releases"}>All releases <ArrowUpRight size={15} /></a>
            </div>
            <GlassDialogFooter>
              <GlassDialogClose>Close</GlassDialogClose>
              <GlassDialogClose variant="solid" onClick={() => location.assign(href)}>Download APK</GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      </div>
    </Stage>
  );
}
