# Fix Vercel `nextFontGoogleFontLoader` Build Crash — Finish Summary

## Changes
- Updated `src/app/layout.tsx`: removed `next/font/google`, added Google Fonts `<link>` tags in `<head>`.
- Updated `src/app/globals.css`: defined `--font-heading` (`"Plus Jakarta Sans"`) and `--font-body` (`"Inter"`) in `:root`.

## Verification
- Confirmed zero remaining `next/font` imports across `src/`.
- Executed clean `cmd /c npm run build` (after clearing `.next`).
- Committed and pushed to `origin/main`.
