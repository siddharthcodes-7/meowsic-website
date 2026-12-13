import fs from "fs";
import path from "path";
import HomeClient from "@/components/HomeClient";
import type { ScreenKey } from "@/components/PhoneShowcaseUI";
import { FALLBACK_VERSION, type VersionInfo } from "@/lib/version";

function readInitialVersion(): VersionInfo {
  try {
    const versionPath = path.join(process.cwd(), "public", "version.json");
    const raw = fs.readFileSync(versionPath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<VersionInfo>;
    return {
      versionCode:
        typeof parsed.versionCode === "number"
          ? parsed.versionCode
          : FALLBACK_VERSION.versionCode,
      versionName:
        typeof parsed.versionName === "string"
          ? parsed.versionName
          : FALLBACK_VERSION.versionName,
      changelog:
        typeof parsed.changelog === "string"
          ? parsed.changelog
          : FALLBACK_VERSION.changelog,
      apkUrl:
        typeof parsed.apkUrl === "string" ? parsed.apkUrl : FALLBACK_VERSION.apkUrl,
      forceUpdate: Boolean(parsed.forceUpdate),
    };
  } catch {
    return FALLBACK_VERSION;
  }
}

function discoverPublicScreens(): Partial<Record<ScreenKey, string>> {
  const screensDir = path.join(process.cwd(), "public", "screens");
  const keys: ScreenKey[] = [
    "home",
    "search",
    "library",
    "player-glass",
    "player-ambient",
    "player-amoled",
  ];
  const exts = [".png", ".jpg", ".jpeg", ".webp"];
  const found: Partial<Record<ScreenKey, string>> = {};

  if (!fs.existsSync(screensDir)) return found;

  for (const key of keys) {
    for (const ext of exts) {
      const candidate = path.join(screensDir, `${key}${ext}`);
      if (fs.existsSync(candidate)) {
        found[key] = `/screens/${key}${ext}`;
        break;
      }
    }
  }
  return found;
}

export default function HomePage() {
  const initialVersion = readInitialVersion();
  const availableScreens = discoverPublicScreens();

  return (
    <HomeClient
      initialVersion={initialVersion}
      availableScreens={availableScreens}
    />
  );
}
