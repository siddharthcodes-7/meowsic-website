"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Coffee, MoreHorizontal } from "lucide-react";
import { GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem } from "./liquid-glass";
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from "./liquid-glass/glass-dropdown-menu";
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from "./liquid-glass/glass-dialog";

const sections = [
  ["showcase", "Showcase"], ["audio-lab", "Audio Lab"], ["features", "Features"], ["faq", "FAQ"],
];

export function InstallSteps() {
  return (
    <ol className="my-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
      <li>Download the release APK on a device running Android 10 or later.</li>
      <li>Open the file. If prompted, allow installs from this browser in Settings.</li>
      <li>Tap Install, then switch that permission off again.</li>
    </ol>
  );
}

export default function Navbar({ release }: { release: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <header className="wrap relative z-20 flex items-center justify-between gap-2 py-6">
      <a href="#home" className="flex items-center gap-2.5 font-heading text-xl font-bold tracking-tight">
        <Image priority src="/meowsic-logo.png" width={40} height={40} alt="" className="rounded-xl" />
        Meowsic
        <span className="hidden sm:inline-flex"><GlassBadge>{release}</GlassBadge></span>
      </a>
      <nav className="hidden lg:block">
        <GlassButtonGroup aria-label="Primary navigation" size="md" material="clear">
          {sections.map(([id, title]) => <GlassButtonGroupItem key={id} asChild><a href={"#" + id}>{title}</a></GlassButtonGroupItem>)}
        </GlassButtonGroup>
      </nav>
      <div className="flex items-center gap-2">
        <GlassButton asChild size="md" material="tinted" className="bg-[#FE0345] text-white">
          <Link href="/support" aria-label="Buy Me a Coffee"><Coffee size={17} /><span className="hidden sm:inline">Buy Me a Coffee</span></Link>
        </GlassButton>
        <GlassDropdownMenu over="edge">
          <GlassButtonGroup aria-label="Site links" size="md" material="clear">
            <GlassDropdownMenuTrigger asChild>
              <GlassButtonGroupItem aria-label="More links"><MoreHorizontal /></GlassButtonGroupItem>
            </GlassDropdownMenuTrigger>
          </GlassButtonGroup>
          <GlassDropdownMenuContent>
            {sections.map(([id, title]) => <GlassDropdownMenuItem key={id} className="lg:hidden!" onSelect={() => location.hash = id}>{title}</GlassDropdownMenuItem>)}
            <GlassDropdownMenuItem onSelect={() => location.assign("https://github.com/siddharthcodes-7/meowsic/releases")}>GitHub Releases · {release}</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => location.assign("/version.json")}>Live OTA · version.json</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => setOpen(true)}>Install Guide</GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem onSelect={() => router.push("/support")}>Support Meowsic</GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>
      <GlassDialog open={open} onOpenChange={setOpen}>
        <GlassDialogContent>
          <GlassDialogTitle>Install Meowsic</GlassDialogTitle>
          <InstallSteps />
          <GlassDialogFooter><GlassDialogClose variant="solid">Got it</GlassDialogClose></GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </header>
  );
}
