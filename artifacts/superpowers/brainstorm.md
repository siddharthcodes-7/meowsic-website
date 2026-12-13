# Meowsic Website Redesign — Brainstorm

## Goal
Upgrade the Meowsic Next.js marketing website (`#000000` AMOLED canvas + antigravity cursor-reactive physics) to match the redesigned **Meowsic Android** app:
1. **New Liquid Glass Music Note identity** (`Liquid-Glass.png` + interactive ReactDrops WebGL `<LiquidGlassLogo />`).
2. **Real redesigned Meowsic Android UI** (iOS 26-inspired Liquid Glass floating mini-player + 3-tab dock with scroll collapse, `#FE0345` crimson-pink accent, 5-point Star favourites, 2x2 circular playlist collages, and 3 switchable Now Playing themes: Liquid Glass Frosted, Full-Bleed Ambient, AMOLED Classic).
3. **Single-source Vercel OTA integration** (`public/version.json` + `vercel.json` with `no-cache, no-store, must-revalidate` consumed by both Android OTA and website download CTAs).

## Constraints & Risks
- **Sticky scroll ancestor bug**: Existing `src/app/page.tsx` used `overflow-x-hidden` on `<main>`, which disables `position: sticky` in browsers. Replace with `overflow-x-clip` so sticky scroll works and `390px` mobile has zero horizontal overflow.
- **SSR & WebGL safety**: Next.js 15 SSR has no `window`/WebGL. Mount `<LiquidGlassLogo />` strictly client-side behind a mounted guard, pass `background="transparent"` so the particle field remains visible behind it, and fall back to `/meowsic-logo.png` (`quality={100}`) when WebGL is unavailable or `prefers-reduced-motion: reduce` is set.
- **Resting state of `<LiquidGlassLogo ending="logo" />`**: The ReactDrops shader clears its glass tile after `t = 1.58s` and leaves only the white note silhouette. Fading in an aligned obsidian specular squircle container behind the settled note at `t >= 1.35s` (and hiding it on click-to-replay) keeps the signature dark obsidian prismatic look at rest while preserving the live WebGL drop animation.
- **Contrast compliance (Apple HIG)**: Existing `#52525B` muted labels on `#000000` fail 4.5:1 (~2.7:1). Raise muted metadata labels to `#8E8E93` (~6.4:1) or `#7D7D85` (~5.0:1).
- **Placeholder `apkUrl` safety**: `public/version.json` uses the starter schema (`https://github.com/YOUR_USERNAME/...`). Website CTAs will automatically resolve to `/meowsic.apk` whenever `apkUrl` still contains `YOUR_USERNAME`, switching seamlessly to the configured URL once updated.

## Acceptance Criteria
- All 9 files from `Music-Note-Liquid-Glass.zip` verified in `public/` and `src/components/liquid-glass/` (including `ReactDrops-LICENSE.txt`).
- Hero renders interactive `<LiquidGlassLogo />` inside a 3D cursor-reactive tilt stage (`±12°`, `perspective: 1000px`) with prismatic cobalt/cyan/crimson emitter and reduced-motion / no-WebGL fallback.
- Particle field uses 4 chromatic sprite caches (70% `#F5F5F7`, 15% `#64D2FF`, 9% `#1E6BFF`, 6% `#FE0345`).
- Interactive showcase supports Home, Search, Library, scroll-collapsible floating dock/mini-player, and expanded Now Playing with all 3 themes (Liquid Glass, Ambient, AMOLED), using 5-point Star icons (zero hearts).
- `cmd /c npm run build` passes with Exit code 0 and zero TypeScript/ESLint errors.
