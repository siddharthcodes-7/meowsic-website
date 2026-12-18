# Meowsic website

[meowsicx.vercel.app](https://meowsicx.vercel.app/) is the download and support site for [Meowsic for Android](https://github.com/siddharthcodes-7/meowsic).

- The homepage has a particle logo, a direct APK download, an install guide and a muted app preview. The preview loads on request. Visitors can pause the particles, and the page respects reduced motion.
- [Support](https://meowsicx.vercel.app/support) builds the QR and app link locally. Set a complete UPI ID in `src/config/support.ts` to enable payments. Until then, the page offers sharing and a GitHub link. The phone chooses the handler for the standard UPI link. The site never confirms a transfer.
- [version.json](https://meowsicx.vercel.app/version.json) supplies the version, changelog and release APK URL. Keep `public/version.json` in sync with the Android release.

## Local build

Use Node.js and npm. Run `npm ci`, `npx tsc --noEmit`, then `npm run build`. Use `npm start` to preview the production build.

The site uses Next.js 15, React 19, TypeScript, Tailwind CSS 4 and Lucide. The [Liquid Glass UI kit](https://github.com/bilalgursen/liquid-glass) is vendored under `src/components/liquid-glass` with its [MIT license](Liquid-Glass-LICENSE.txt). Keep the UI SDK packages pinned together. The extracted reference project is excluded from builds and version control.
