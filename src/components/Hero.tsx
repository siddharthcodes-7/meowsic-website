"use client";

import { Download, CircleHelp, ListMusic } from "lucide-react";
import { resolveDownloadTarget, type VersionInfo } from "@/lib/version";
import { GlassActionButton, GlassBadge } from "./liquid-glass";
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from "./liquid-glass/glass-dialog";
import { GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverTitle, GlassPopoverTrigger } from "./liquid-glass/glass-popover";
import { toast } from "./liquid-glass/glass-toast";
import { InstallSteps } from "./Navbar";

export default function Hero({ version }: { version: VersionInfo }) {
  const release = "v" + version.versionName;
  function download() {
    const link = document.createElement("a");
    link.href = resolveDownloadTarget(version.apkUrl).href;
    link.download = "Meowsic-release.apk";
    link.click();
    toast.success("Downloading Meowsic " + release);
  }

  return (
    <div className="relative z-10">
      <div className="flex items-center gap-3">
        <GlassBadge>Free</GlassBadge>
        <span className="eyebrow">Android music player · Zero ads</span>
      </div>
      <h1 className="hero-title">Pure sound,<br /><span>liquid glass.</span></h1>
      <p className="max-w-[31rem] text-base leading-relaxed text-zinc-300 sm:text-lg">
        Stream in Opus, keep your favourites close with four layers of caching, and switch between three Now Playing themes. Meowsic {release} updates over the air.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <GlassActionButton size="lg" material="tinted" className="bg-[#FE0345] text-white" icon={<Download size={19} />}
          pendingLabel="Starting…" successLabel="Downloading ✓" resetAfter={3000} onAction={download}>
          Download {release}
        </GlassActionButton>
        <GlassPopover>
          <GlassPopoverTrigger><CircleHelp size={17} /> Install Help</GlassPopoverTrigger>
          <GlassPopoverContent>
            <GlassPopoverTitle>Install on Android</GlassPopoverTitle>
            <InstallSteps />
            <GlassPopoverClose variant="solid">Got it</GlassPopoverClose>
          </GlassPopoverContent>
        </GlassPopover>
        <GlassDialog>
          <GlassDialogTrigger size="lg" material="clear" icon={<ListMusic size={18} />}>Changelog &amp; OTA</GlassDialogTrigger>
          <GlassDialogContent>
            <GlassDialogTitle>Meowsic {release}</GlassDialogTitle>
            <div className="min-h-0 overflow-y-auto">
              <GlassDialogDescription>{version.changelog}</GlassDialogDescription>
              <a href="/version.json" className="my-3 inline-block text-sm underline">Live version.json</a>
              <pre className="rounded-xl bg-black/40 p-4 text-xs leading-5 break-all whitespace-pre-wrap">{JSON.stringify(version, null, 2)}</pre>
            </div>
            <GlassDialogFooter>
              <GlassDialogClose>Cancel</GlassDialogClose>
              <GlassDialogClose variant="solid" onClick={download}>Download APK</GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      </div>
    </div>
  );
}
