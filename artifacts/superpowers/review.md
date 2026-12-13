# Fix Vercel `nextFontGoogleFontLoader` Build Crash — Review Pass

## Findings by Severity
- **Blocker**: None.
- **Major (Fixed)**:
  - Removed `next/font/google` (`Plus_Jakarta_Sans`, `Inter`) from `src/app/layout.tsx` to eliminate the Next.js 15.1.7 `@next/font/dist/google/loader.js:122` build-time crash (`TypeError: Cannot read properties of null (reading '1')`).
  - Added `<link rel="preconnect">` + Google Fonts stylesheet `<link>` in `<head>` and mapped `--font-heading` and `--font-body` in `src/app/globals.css` `:root` to match `tailwind.config.ts`.
- **Minor**:
  - Unmodified vendor `src/components/liquid-glass/liquid-glass-logo.tsx` continues to emit 4 non-blocking ESLint warnings during `next build`.
- **Nit**: None.
