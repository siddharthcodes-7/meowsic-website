"use client";

import { useEffect, useState } from "react";

export interface VersionInfo {
  versionCode: number;
  versionName: string;
  changelog: string;
  apkUrl: string;
  forceUpdate: boolean;
}

export const FALLBACK_VERSION: VersionInfo = {
  versionCode: 1,
  versionName: "1.0.0",
  changelog:
    "Liquid Glass UI, new prismatic Music Note icon, 3 switchable Now Playing themes, 4-layer caching, and smooth 320ms tab transitions.",
  apkUrl: "/meowsic.apk",
  forceUpdate: false,
};

/** Resolves a safe download href, falling back to /meowsic.apk while apkUrl is a placeholder. */
export function resolveDownloadTarget(apkUrl?: string): {
  href: string;
  isLocalApk: boolean;
} {
  if (!apkUrl || apkUrl.includes("YOUR_USERNAME")) {
    return { href: "/meowsic.apk", isLocalApk: true };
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
