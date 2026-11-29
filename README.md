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

## Deployment

This is a static Vite site. `npm run build` publishes `dist`; no environment variables or server-side functions are required. The existing `netlify.toml` remains available for Netlify.

The current deployment target is the existing Vercel project named `brewmaster`, which detects Vite. Deploy from the repository root with `vercel deploy --prod --project brewmaster`. The project is not connected to a Git repository, so CLI deployment is required unless its Git integration is configured later. `.vercelignore` excludes local-only source media, development artifacts, build output, and environment files while preserving the runtime assets in `public/`.

The production output is approximately 131 MiB, including 1,200 brewing frames (about 92 MiB). Confirm the Vercel plan's deployment size, storage, and bandwidth allowances before deployment; the original supplied frames remain in the project and the runtime copies are included in the build.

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
