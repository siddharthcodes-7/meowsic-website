# Meowsic website

[meowsicx.vercel.app](https://meowsicx.vercel.app/) is the download and support site for [Meowsic for Android](https://github.com/siddharthcodes-7/meowsic).

- Scroll past the Android download and install guide to try the interactive phone. The seven covers in `public/covers` use three instrumental samples for playback and downloads. Audio starts on user input. Favourites and the playlist last until you leave or reload the page. The particle field reacts to the pointer and stays still when the system requests reduced motion.
- [Support](https://meowsicx.vercel.app/support) builds the QR and app link locally. The preset buttons, amount slider and custom input all update the same payment link. Payment details live in `src/config/support.ts`. The phone chooses the handler for the standard UPI link. The site never confirms a transfer.
- [version.json](https://meowsicx.vercel.app/version.json) supplies the version, changelog and release APK URL. Keep `public/version.json` in sync with the Android release.

## Local build

Use Node.js and npm. Run `npm ci`, `npx tsc --noEmit`, then `npm run build`. Use `npm start` to preview the production build.

The site uses Next.js 15, React 19, TypeScript, Tailwind CSS 4 and Lucide. The [Liquid Glass UI kit](https://github.com/bilalgursen/liquid-glass) is vendored under `src/components/liquid-glass` with its [MIT license](Liquid-Glass-LICENSE.txt). Keep the UI SDK packages pinned together. The extracted reference project is excluded from builds and version control.
