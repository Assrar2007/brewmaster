# BrewMaster hero foundation

Phase 1 implements the BrewMaster desktop and mobile cinematic hero from the original Figma file. It uses React, Vite, TypeScript, CSS Modules, Motion for React, and locally bundled fonts and Figma assets.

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

## Structure

- `src/components/DesktopHero.tsx` and its CSS Module render the 1440 × 900 desktop artboard, four independently masked cups, shadows, and Figma entrance motion.
- `src/components/MobileHero.tsx` and its CSS Module render the 390 × 844 mobile artboard using its dedicated original composite artwork.
- `src/animations.ts` holds the timing and keyframes recorded from Figma; reduced-motion mode settles the artwork and copy without moving the layout.
- `src/styles/tokens.css` defines the shared palette and font families.
- `src/assets/figma/` contains the downloaded artwork, SVG masks, shadows, and icons. See its README for the asset inventory and source notes.
- `artifacts/screenshots/` contains the 1440 × 900 desktop and 390 × 844 mobile browser captures used for visual review.

The current implementation is limited to the hero. Later Figma sections and new interactions are intentionally outside this phase.
