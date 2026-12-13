# Meowsic Website Redesign — Implementation Plan

## Step 1: Asset Verification & OTA Config
- Confirm extracted assets (`public/meowsic-logo.png`, `public/logo.svg`, `public/favicon-512.png`, `src/components/liquid-glass/*`).
- Create `public/version.json` with starter OTA schema and `vercel.json` with `Cache-Control: no-cache, no-store, must-revalidate` for `/version.json`.
- Create `src/lib/version.ts` for shared OTA fetching and safe download link resolution.
- Delete or update `src/lib/extractLogoPalette.ts` only if referenced; keep `globals.css` optical tokens authoritative.

## Step 2: Design Tokens, Typography & Metadata
- Update `src/app/globals.css` with exact Liquid Glass optical tokens (`--meowsic-crimson`, `--meowsic-crimson-hi`, `--meowsic-crimson-soft`, `--glass-cobalt`, `--glass-cyan`, `--glass-ice`, `--ink-primary`, `--ink-inactive-nav`, `--ink-secondary`), `.liquid-glass` utility, `prefers-reduced-transparency` / `prefers-contrast` / `prefers-reduced-motion` safeguards, and `overflow-x: clip`.
- Update `src/app/layout.tsx` icons (`/favicon-512.png`, `/meowsic-logo.png`), OpenGraph metadata, and descriptions.

## Step 3: Hero, Navigation & Particle Physics
- Update `src/components/AntigravityCanvas.tsx` to pre-render 4-color sprite sets (70% silver-white, 15% cyan, 9% cobalt, 6% crimson) preserving existing physics.
- Rewrite `src/components/Logo3DStage.tsx` to wrap client-only `<LiquidGlassLogo logo="/logo.svg" ending="logo" />` in a `framer-motion` 3D tilt & levitation stage with prismatic radial glow, click-to-replay, and `/meowsic-logo.png` fallback (`quality={100}`).
- Update `src/components/Navbar.tsx`, `src/components/Hero.tsx`, and `src/components/DownloadFooter.tsx` to use squircle `/meowsic-logo.png` (`rounded-[22%]`, `quality={100}`), dynamic `/version.json` data, accessible text contrast, and `#FE0345` / prismatic accents.

## Step 4: Interactive Liquid Glass Showcase
- Replace `src/components/WavyMiniPlayer.tsx` usage with a new `src/components/PhoneShowcaseUI.tsx` featuring:
  - Faithful **Home**, **Search**, and **Library** tabs (5-point Star icons, 2x2 circular playlist collages, circular profile glass ring, browse mood cards).
  - Scrollable feed inside device preview with real sibling-backdrop `.liquid-glass` refraction and scroll-collapse behavior (3-tab dock -> single compact active circle + inline mini-player).
  - Expandable **Now Playing** screen with interactive **Liquid Glass | Ambient | AMOLED** 3-theme switcher pill, queue toggle, lyrics/sleep timer pills, and active `#5AC8FA` / `#FE0345` states.
  - Seamless optional support for real screenshots in `public/screens/` if added.
- Update `src/components/ScrollShowcase.tsx` (`lg:h-[340vh]` sticky stage + clean mobile stacked layout) with 4 editorial beats covering Liquid Glass navigation, Discovery/Search, Offline Library & 4-layer caching, and 3 Now Playing Worlds.
- Convert `src/app/page.tsx` to a Server Component that reads `public/version.json` and checks `public/screens/` cleanly before rendering `<HomeClient />`.

## Step 5: Verification & Final UI/UX Audit
- Run `cmd /c npm run build` and `cmd /c npm run lint`.
- Run programmatic WCAG contrast verification on every foreground/background pair (`>= 4.5:1`).
- Run final UI/UX & Apple Liquid Glass audit, save `artifacts/superpowers/review.md` and `artifacts/superpowers/finish.md`.
