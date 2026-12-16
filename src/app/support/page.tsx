import type { Metadata } from "next";
import { SUPPORT_CONFIG } from "@/config/support";
import UpiCheckoutCard from "@/components/UpiCheckoutCard";

const title = "Support Meowsic — Buy Me a Coffee";
const description = "Support Surya Siddharth - DEV in building Meowsic, a free and ad-free Liquid Glass music player for Android.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/support" },
  openGraph: { title, description, url: "/support", images: ["/meowsic-logo.png"] },
};

export default function SupportPage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-clip">
      <div className="support-sky" aria-hidden />
      <div className="wrap max-w-5xl!">
        <UpiCheckoutCard />
        <footer className="flex flex-wrap justify-between gap-4 border-t border-white/15 py-8 text-sm text-zinc-300">
          <span>{SUPPORT_CONFIG.creatorName}</span>
          <a href={SUPPORT_CONFIG.website}>meowsicx.vercel.app ↗</a>
        </footer>
      </div>
    </main>
  );
}
