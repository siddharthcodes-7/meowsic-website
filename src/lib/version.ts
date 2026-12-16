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
  "https://github.com/siddharthcodes-7/meowsic/releases/latest/download/Meowsic-release.apk";

export const FALLBACK_VERSION: VersionInfo = {
  versionCode: 4,
  versionName: "3.0.1",
  changelog:
    "Fixed Library playlist grid not saving after restart, moved Updates to the top of Settings, added siddharth-dev footer, and updated the Lyrics icon across all players.",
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
          ...data,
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
