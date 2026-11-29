# BrewMaster website

The website implements the first four BrewMaster sections from the original Figma file. It uses React, Vite, TypeScript, CSS Modules, Motion for React, and locally bundled fonts and artwork.

## Run locally

```sh
npm install
npm run dev
```

## Checks

```sh
npm run typecheck
npm run build
```

## Deploy to Netlify

This is a static Vite site. `netlify.toml` sets the build command to `npm run build`, publishes `dist`, and selects Node 22.12.0. No environment variables or server-side functions are currently required.

To deploy, create or import a Netlify site connected to this repository and use the repository root as the base directory. The app uses root-relative assets and URL fragments for section navigation, so it should be served at the domain root; no SPA rewrite rule is needed. This repository has no deployment remote or public domain configured, so connect the intended repository and choose the production branch in Netlify before deploying.

The current production output is approximately 131 MiB, including 1,200 brewing frames (about 92 MiB). Confirm the site's storage and bandwidth allowances before deployment; the original supplied frames are retained and loaded by the existing renderer.

After a public domain is selected, update the Open Graph and Twitter image URLs in `index.html` to absolute URLs for that domain so social preview crawlers can fetch them. Do not configure DNS until the domain and change are approved.

## Structure

- `src/components/DesktopHero.tsx` and its CSS Module render the 1440 × 900 desktop artboard, four independently masked cups, shadows, and Figma entrance motion.
- `src/components/MobileHero.tsx` and its CSS Module render the 390 × 844 mobile artboard using its dedicated original composite artwork.
- `src/components/FlavourWorld.tsx` renders the four flavour-specific worlds from their original Figma SVG layers.
- `src/components/BrewingExperience.tsx` renders the four original 300-frame brewing sequences. Frame selection remains tied to scroll progress in reduced-motion mode; decorative crossfades are disabled there.
- `src/components/CoffeeMultiverse.tsx` renders Section 4 with responsive world artwork, flavour descriptions, manual keyboard/touch selection, and the original flavour-specific cup artwork.
- `public/figma/coffee-multiverse/` contains the downloaded Section 4 world, cup masks, atmosphere, portal, ingredient, particle, and control assets. The cups use the supplied masks and original artwork rather than hand-drawn replacements.
- `src/animations.ts` holds the timing and keyframes recorded from Figma; reduced-motion mode settles the artwork and copy without moving the layout.
- `src/styles/tokens.css` defines the shared palette and font families.
- `src/assets/figma/` contains the downloaded artwork, SVG masks, shadows, and icons. See its README for the asset inventory and source notes.
- `artifacts/screenshots/` contains the 1440 × 900 desktop and 390 × 844 mobile browser captures used for visual review.

The Phase 4 selector is manual; flavours do not auto-cycle. The Phase 3 ending links to the multiverse, and its “Explore the Worlds” action points to the selector.
