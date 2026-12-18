"use client";

import { useEffect, useState } from "react";
import { sanitizeApkDownloadUrl, sanitizeTextParam } from "./security";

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

/** Resolves a safe download href, allowlisting only the official GitHub repo release or a root .apk. */
export function resolveDownloadTarget(apkUrl?: string): {
  href: string;
  isLocalApk: boolean;
} {
  return sanitizeApkDownloadUrl(apkUrl, DEFAULT_APK_URL);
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
        const safeVersionName = sanitizeTextParam(data.versionName, 32);
        if (!safeVersionName) return;
        const safeChangelog = sanitizeTextParam(data.changelog, 1000);
        const safeApk = sanitizeApkDownloadUrl(data.apkUrl, initial.apkUrl);
        setVersion({
          versionCode:
            typeof data.versionCode === "number" && Number.isFinite(data.versionCode)
              ? data.versionCode
              : initial.versionCode,
          versionName: safeVersionName,
          changelog: safeChangelog || initial.changelog,
          apkUrl: safeApk.href,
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
