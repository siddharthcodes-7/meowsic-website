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
    "Listen to music and podcasts on Android with Meowsic. Free, ad-free and built independently.",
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
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/favicon.ico?v=2"],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: "Meowsic — Liquid Glass Music Player for Android",
    description:
      "A free Android music player with podcasts, offline listening and no ads.",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased selection:bg-sky-300/25">
        <GlassStyles />
        {children}
        <GlassToaster side="bottom" align="end" />
      </body>
    </html>
  );
}
