"use client";

import { useState, type ReactNode } from "react";
import { AudioLines, CircleHelp, Disc3, Layers, Music2, Sparkles } from "lucide-react";
import { GlassSearch } from "./liquid-glass/glass-search";
import { GlassCarousel, GlassCarouselControls, GlassCarouselIndicators, GlassCarouselItem, GlassCarouselNext, GlassCarouselPlay, GlassCarouselPrevious, GlassCarouselSlides } from "./liquid-glass/glass-carousel";
import { GlassAccordion, GlassAccordionClose, GlassAccordionContent, GlassAccordionItem, GlassAccordionList, GlassAccordionNext, GlassAccordionPrevious, GlassAccordionTrigger } from "./liquid-glass/glass-accordion";
import { tracks } from "./Player";

const features = [
  ["Opus Audio Engine", "Stream with the Opus codec through Android’s Media3 ExoPlayer. Gapless playback keeps the music moving between tracks."],
  ["4-Layer Cache", "Four layers of caching reuse music and artwork you’ve loaded, so returning to a favourite takes less waiting."],
  ["3 Now Playing Themes", "Keep the artwork framed with Frosted, fill the player with colour in Ambient, or switch to a true black canvas in AMOLED."],
  ["Vercel OTA Updates", "Check for a new release from Settings. Review the changes before choosing to install the latest APK."],
  ["Zero Ads", "Listen without commercial breaks or a subscription. Voluntary coffees help fund development."],
];
const faq = [
  ["Is Meowsic really 100% free and ad-free?", "Yes. All listening features are free. Buying a coffee is optional."],
  ["How do OTA updates work?", "Meowsic checks meowsicx.vercel.app/version.json for a newer version code. The manifest lists the changes and links to the APK on GitHub."],
  ["Why does GPU refraction need Android 13+?", "The app uses Android 13’s RuntimeShader API for its glass effects. Earlier supported Android versions use a lighter rendering path."],
  ["How do I install the release APK safely?", "Download Meowsic-release.apk from the official GitHub Releases page. Open it on Android 10 or later, allow installs from that source if prompted, then turn the permission off after installing."],
];
const slides = [
  ["Liquid Glass", "Watch light bend around the player as the artwork changes."],
  ["Opus streaming", "Keep the details in your music while using less data."],
  ["Four layers of cache", "Return to recently played music without starting from scratch."],
  ["Touch and motion", "Drag, tap and swipe through controls that respond in depth."],
  ["Zero ads", "No ad breaks. No paid tier. A little more room for your music."],
];
const items = (rows: string[][]) => rows.map(([label], i) => ({label, value: String(i)}));
const layers = [
  {value:"features", label:"Features", icon:<Layers />, items:items(features)},
  {value:"tracks", label:"Tracks", icon:<Music2 />, items:tracks.map((song, i) => ({label:song.label, value:String(i), description:song.artist}))},
  {value:"faq", label:"FAQ", icon:<CircleHelp />, items:items(faq)},
];

export default function Explore({children, onTrack}: {children: ReactNode; onTrack: (index: number) => void}) {
  const [open, setOpen] = useState<string[]>([]);
  const [questions, setQuestions] = useState<string[]>([]);
  return (
    <>
      <div className="search-strip wrap">
        <GlassSearch className="w-full max-w-xl max-sm:max-w-full!" label="Search Meowsic" placeholder="Search Meowsic features, demo tracks, or FAQ..." layers={layers}
          onAction={(item, layer) => {
            if (layer.value === "tracks") return onTrack(Number(item.value));
            if (layer.value === "faq") setQuestions([item.value]);
            else setOpen([item.value]);
            document.getElementById(layer.value)?.scrollIntoView({block:"center"});
          }} />
      </div>
      <section id="showcase" className="section">
        <div className="wrap text-center"><span className="kicker"><Disc3 size={17} /> Showcase</span><h2>Inside Meowsic.</h2></div>
        <GlassCarousel height="28rem" aria-label="Meowsic highlights" interval={6000} slideSize="min(80cqw, 48rem)">
          <GlassCarouselSlides fade bend>
            {slides.map(([title, body], i) => (
              <GlassCarouselItem key={title}>
                <article className={"slide slide-" + i}>
                  <div className="relative z-10">
                    <p className="eyebrow text-white!">0{i+1} / 05</p>
                    <h3 className="my-2 font-heading text-3xl font-bold tracking-tight sm:text-5xl">{title}</h3>
                    <p className="max-w-sm text-white/85">{body}</p>
                  </div>
                </article>
              </GlassCarouselItem>
            ))}
          </GlassCarouselSlides>
          <GlassCarouselControls><GlassCarouselPrevious /><GlassCarouselIndicators /><GlassCarouselPlay /><GlassCarouselNext /></GlassCarouselControls>
        </GlassCarousel>
      </section>
      {children}
      <section id="features" className="wrap section features grid items-center gap-8 md:grid-cols-2">
        <div><span className="kicker"><AudioLines size={18} /> Features</span><h2>Under the glass.</h2></div>
        <GlassAccordion value={open} onValueChange={setOpen}>
          <div className="absolute top-0 right-0 flex flex-col gap-2"><GlassAccordionClose /><GlassAccordionPrevious /><GlassAccordionNext /></div>
          <GlassAccordionList>
            {features.map(([title, text], i) => (
              <GlassAccordionItem key={title} value={String(i)}>
                <GlassAccordionTrigger>{title}</GlassAccordionTrigger>
                <GlassAccordionContent><div className="p-6"><h3 className="mb-3 text-xl font-bold">{title}</h3><p>{text}</p></div></GlassAccordionContent>
              </GlassAccordionItem>
            ))}
          </GlassAccordionList>
        </GlassAccordion>
      </section>
      <section id="faq" className="wrap section max-w-3xl!">
        <span className="kicker"><Sparkles size={17} /> FAQ</span>
        <h2>Good to know.</h2>
        <GlassAccordion variant="tiles" multiple collapsible value={questions} onValueChange={setQuestions}>
          {faq.map(([title, text], i) => (
            <GlassAccordionItem key={title} value={String(i)}>
              <GlassAccordionTrigger>{title}</GlassAccordionTrigger>
              <GlassAccordionContent>{text}</GlassAccordionContent>
            </GlassAccordionItem>
          ))}
        </GlassAccordion>
      </section>
    </>
  );
}
