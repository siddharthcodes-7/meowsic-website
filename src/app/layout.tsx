import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GlassStyles } from "@/components/liquid-glass";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://meowsicx.vercel.app"),
  title: "Meowsic — Liquid Glass Music Player for Android",
  description:
    "A weightless Android music player crafted with iOS 26–inspired Liquid Glass optics, Media3 ExoPlayer Opus streaming, 4-layer instant caching, and three switchable Now Playing worlds.",
  keywords: [
    "Meowsic",
    "Android music player",
    "Liquid Glass",
    "ExoPlayer",
    "Media3",
    "Opus streaming",
    "Offline music player",
  ],
  authors: [{ name: "Surya Siddharth - DEV" }],
  creator: "Surya Siddharth - DEV",
  icons: {
    icon: [
      { url: "/favicon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/meowsic-logo.png", type: "image/png" },
    ],
    apple: "/favicon-512.png",
  },
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "Meowsic — Liquid Glass Music Player for Android",
    description:
      "Refracting Liquid Glass navigation, Media3 ExoPlayer Opus streaming, 4-layer instant caching, and three switchable Now Playing themes.",
    images: [
      {
        url: "/meowsic-logo.png",
        width: 1254,
        height: 1254,
        alt: "Meowsic Liquid Glass Music Note Icon",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-[#000000] text-[#F5F5F7] antialiased selection:bg-[#FE0345]/30">
        <GlassStyles />
        {children}
        <GlassToaster side="bottom" align="end" />
      </body>
    </html>
  );
}
