"use client";

import { useEffect, useState } from "react";

export interface VersionInfo {
  versionCode: number;
  versionName: string;
  changelog: string;
  apkUrl: string;
  forceUpdate: boolean;
}

const DEFAULT_APK_URL =
  "https://github.com/siddharthcodes-7/meowsic/releases/latest/download/Meowsic-debug.apk";

export const FALLBACK_VERSION: VersionInfo = {
  versionCode: 3,
  versionName: "3.0.0",
  changelog:
    "Liquid Glass UI, new prismatic Music Note icon, 3 switchable Now Playing themes, 4-layer caching, and smooth 320ms tab transitions.",
  apkUrl: DEFAULT_APK_URL,
  forceUpdate: false,
};

/** Resolves a safe download href, falling back to the GitHub Release APK while placeholder URLs exist. */
export function resolveDownloadTarget(apkUrl?: string): {
  href: string;
  isLocalApk: boolean;
} {
  if (!apkUrl || apkUrl.includes("YOUR_USERNAME")) {
    return { href: DEFAULT_APK_URL, isLocalApk: false };
  }
  const isLocalApk = apkUrl.startsWith("/") && apkUrl.toLowerCase().endsWith(".apk");
  return { href: apkUrl, isLocalApk };
}

/** Fetches /version.json without caching so web CTAs and Android OTA stay synchronized. */
export function useVersionInfo(initial: VersionInfo = FALLBACK_VERSION): VersionInfo {
  const [version, setVersion] = useState<VersionInfo>(initial);

  useEffect(() => {
    let cancelled = false;

    fetch("/version.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<VersionInfo> | null) => {
        if (cancelled || !data || typeof data.versionName !== "string") return;
        setVersion({
          versionCode: typeof data.versionCode === "number" ? data.versionCode : initial.versionCode,
          versionName: data.versionName,
          changelog: typeof data.changelog === "string" ? data.changelog : initial.changelog,
          apkUrl: typeof data.apkUrl === "string" ? data.apkUrl : initial.apkUrl,
          forceUpdate: Boolean(data.forceUpdate),
        });
      })
      .catch(() => {
        // Keep static fallback if network fetch is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [initial]);

  return version;
}
