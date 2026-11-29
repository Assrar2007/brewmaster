import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useScaledCanvas } from "../hooks/useScaledCanvas";
import styles from "./CoffeeMultiverse.module.css";

type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";
type Device = "desktop" | "mobile";

type CupFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
  artworkWidth: number;
  artworkHeight: number;
  rotation: number;
};

type CupPalette = {
  lid: string;
  bodyTop: string;
  bodyBottom: string;
  sleeve: string;
  accent: string;
  lettering: string;
};

type Flavor = {
  id: FlavorId;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  tastingNotes: string[];
  cupTitle: [string, string];
  cupTagline: [string, string];
  cupPalette: CupPalette;
  desktopCup: CupFrame;
  mobileCup: CupFrame;
};

const flavors: Flavor[] = [
  {
    id: "classic-espresso",
    name: "Espresso",
    eyebrow: "THE ORIGINAL WORLD",
    headline: "Where intensity begins.",
    description: "Roasted mountains. Rivers of caramel. An infinite horizon of velvet crema.",
    tastingNotes: ["Dark roast · Roasted almond", "Velvet crema"],
    cupTitle: ["CLASSIC", "ESPRESSO"],
    cupTagline: ["BOLD AROMA", "RICH TASTE"],
    cupPalette: {
      lid: "#281913",
      bodyTop: "#b9522a",
      bodyBottom: "#71301e",
      sleeve: "#8f3c21",
      accent: "#e1a15b",
      lettering: "#f8e7c9",
    },
    desktopCup: {
      x: 587.78,
      y: 322.16,
      width: 282.508,
      height: 365.358,
      artworkWidth: 264.448,
      artworkHeight: 352,
      rotation: -3,
    },
    mobileCup: {
      x: 107.1,
      y: 309.8,
      width: 187.804,
      height: 242.88,
      artworkWidth: 175.798,
      artworkHeight: 234,
      rotation: -3,
    },
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    eyebrow: "THE FLAVOUR WORLD",
    headline: "A softer kind of infinity.",
    description: "Vanilla-cloud archipelagos, silk-milk rivers and golden horizons. The gentlest escape.",
    tastingNotes: ["Vanilla bean · Silky milk", "Golden sweetness"],
    cupTitle: ["VANILLA", "LATTE"],
    cupTagline: ["SMOOTH", "& CREAMY"],
    cupPalette: {
      lid: "#39291d",
      bodyTop: "#f4d7a2",
      bodyBottom: "#ce914a",
      sleeve: "#f8e9cb",
      accent: "#b97835",
      lettering: "#62401f",
    },
    desktopCup: {
      x: 604.67,
      y: 315.9,
      width: 260.457,
      height: 370.764,
      artworkWidth: 230.656,
      artworkHeight: 352,
      rotation: -5,
    },
    mobileCup: {
      x: 118.33,
      y: 305.64,
      width: 173.145,
      height: 246.474,
      artworkWidth: 153.334,
      artworkHeight: 234,
      rotation: -5,
    },
  },
  {
    id: "dark-mocha",
    name: "Dark Mocha",
    eyebrow: "THE FLAVOUR WORLD",
    headline: "Surrender to the dark.",
    description: "Cocoa monoliths orbit a molten heart. A dark, decadent world with a satin soul.",
    tastingNotes: ["Dark cocoa · Rich espresso", "Satin finish"],
    cupTitle: ["DARK", "MOCHA"],
    cupTagline: ["INTENSE", "& CHOCOLATY"],
    cupPalette: {
      lid: "#171210",
      bodyTop: "#49332d",
      bodyBottom: "#211714",
      sleeve: "#31221d",
      accent: "#c27b4c",
      lettering: "#f1dfc4",
    },
    desktopCup: {
      x: 564.84,
      y: 336,
      width: 278.691,
      height: 372.359,
      artworkWidth: 248.96,
      artworkHeight: 352,
      rotation: 5,
    },
    mobileCup: {
      x: 91.85,
      y: 319,
      width: 185.266,
      height: 247.534,
      artworkWidth: 165.502,
      artworkHeight: 234,
      rotation: 5,
    },
  },
  {
    id: "hazelnut-blend",
    name: "Hazelnut Blend",
    eyebrow: "THE FLAVOUR WORLD",
    headline: "A world, wonderfully wild.",
    description: "Toasted hazelnut moons. Velvet-green groves. A golden caramel river that never ends.",
    tastingNotes: ["Toasted hazelnut · Caramel", "Mellow roast"],
    cupTitle: ["HAZELNUT", "BLEND"],
    cupTagline: ["NUTTY", "& SMOOTH"],
    cupPalette: {
      lid: "#242018",
      bodyTop: "#78864c",
      bodyBottom: "#485b34",
      sleeve: "#647641",
      accent: "#d4954d",
      lettering: "#f7e6c8",
    },
    desktopCup: {
      x: 595.2,
      y: 322.94,
      width: 267.68,
      height: 364.581,
      artworkWidth: 249.6,
      artworkHeight: 352,
      rotation: -3,
    },
    mobileCup: {
      x: 112.04,
      y: 310.32,
      width: 177.946,
      height: 242.363,
      artworkWidth: 165.927,
      artworkHeight: 234,
      rotation: -3,
    },
  },
];

const artboardSize: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

function getAsset(device: Device, flavorId: FlavorId, name: string) {
  return `/figma/coffee-multiverse/${device}/${flavorId}/${name}`;
}

function getSharedAsset(device: Device, name: string) {
  return `/figma/coffee-multiverse/shared/${device}-${name}`;
}

function useDesktopCanvas() {
  const [desktop, setDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return desktop;
}

function CupArtwork({
  device,
  flavor,
  reducedMotion,
}: {
  device: Device;
  flavor: Flavor;
  reducedMotion: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const cup = device === "desktop" ? flavor.desktopCup : flavor.mobileCup;
  const bodyGradient = `cup-body-${id}`;
  const bodyClip = `cup-clip-${id}`;
  const bodyPath = "M38 91 Q140 103 242 91 L219 335 Q140 361 61 335 Z";

  return (
    <div
      className={styles.cupBounds}
      style={{ left: cup.x, top: cup.y, width: cup.width, height: cup.height }}
      aria-hidden="true"
    >
      <div className={styles.cupAngle} style={{ transform: `rotate(${cup.rotation}deg)` }}>
        <motion.div
          className={styles.cupFloat}
          animate={reducedMotion ? undefined : { y: [0, -12, 0, 8, 0], rotate: [0, -1.3, 0] }}
          transition={reducedMotion ? undefined : {
            y: { duration: 8, times: [0, 0.25, 0.5, 0.75, 1], ease: "easeInOut", repeat: Infinity },
            rotate: { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity },
          }}
        >
          <div className={styles.cupArtwork} style={{ width: cup.artworkWidth, height: cup.artworkHeight }}>
            <svg className={styles.cupIllustration} viewBox="0 0 280 380" aria-hidden="true">
              <defs>
                <linearGradient id={bodyGradient} x1="30" y1="80" x2="235" y2="350" gradientUnits="userSpaceOnUse">
                  <stop stopColor={flavor.cupPalette.bodyTop} />
                  <stop offset="1" stopColor={flavor.cupPalette.bodyBottom} />
                </linearGradient>
                <clipPath id={bodyClip}>
                  <path d={bodyPath} />
                </clipPath>
              </defs>
              <ellipse cx="140" cy="350" rx="76" ry="12" fill="#050403" opacity=".32" />
              <path d={bodyPath} fill={`url(#${bodyGradient})`} />
              <path d="M49 105 Q140 115 231 105 L225 128 Q140 140 55 128 Z" fill={flavor.cupPalette.accent} opacity=".48" />
              <g clipPath={`url(#${bodyClip})`}>
                <path d="M51 153 Q140 166 229 153 L218 253 Q140 268 62 253 Z" fill={flavor.cupPalette.sleeve} />
                <path d="M56 157 Q140 170 224 157" fill="none" stroke={flavor.cupPalette.accent} strokeWidth="2" opacity=".8" />
                <path d="M63 249 Q140 263 217 249" fill="none" stroke={flavor.cupPalette.accent} strokeWidth="2" opacity=".65" />
                <path d="M72 141 L83 320" stroke="#fff4dd" strokeWidth="5" opacity=".1" />
                <g fill={flavor.cupPalette.accent} opacity=".88">
                  {flavor.id === "classic-espresso" && (
                    <>
                      <ellipse cx="114" cy="294" rx="11" ry="16" transform="rotate(-32 114 294)" />
                      <ellipse cx="165" cy="306" rx="10" ry="15" transform="rotate(28 165 306)" />
                      <path d="M109 284 Q114 295 118 305 M161 296 Q166 306 168 317" fill="none" stroke={flavor.cupPalette.bodyBottom} strokeWidth="2" />
                    </>
                  )}
                  {flavor.id === "vanilla-latte" && (
                    <>
                      <ellipse cx="140" cy="286" rx="7" ry="15" />
                      <ellipse cx="140" cy="286" rx="7" ry="15" transform="rotate(72 140 286)" />
                      <ellipse cx="140" cy="286" rx="7" ry="15" transform="rotate(144 140 286)" />
                      <ellipse cx="140" cy="286" rx="7" ry="15" transform="rotate(216 140 286)" />
                      <ellipse cx="140" cy="286" rx="7" ry="15" transform="rotate(288 140 286)" />
                      <circle cx="140" cy="286" r="5" fill={flavor.cupPalette.lettering} />
                      <path d="M170 294 Q189 282 203 286 M168 299 Q187 291 198 296" fill="none" stroke={flavor.cupPalette.lettering} strokeWidth="2" />
                    </>
                  )}
                  {flavor.id === "dark-mocha" && (
                    <>
                      <rect x="107" y="280" width="27" height="24" rx="3" />
                      <rect x="138" y="292" width="30" height="25" rx="3" />
                      <path d="M120 281 V304 M107 292 H134 M153 293 V317 M138 305 H168" fill="none" stroke={flavor.cupPalette.bodyBottom} strokeWidth="2" />
                    </>
                  )}
                  {flavor.id === "hazelnut-blend" && (
                    <>
                      <ellipse cx="116" cy="295" rx="12" ry="17" transform="rotate(-26 116 295)" />
                      <ellipse cx="165" cy="303" rx="12" ry="17" transform="rotate(26 165 303)" />
                      <path d="M116 281 Q125 295 116 309 M165 289 Q156 303 165 317" fill="none" stroke={flavor.cupPalette.bodyBottom} strokeWidth="2" />
                      <path d="M134 304 Q139 287 154 281 Q152 296 134 304Z" />
                      <path d="M135 304 Q122 290 113 291 Q119 304 135 304Z" />
                    </>
                  )}
                </g>
              </g>
              <path d="M38 91 Q140 103 242 91 L239 107 Q140 121 41 107 Z" fill={flavor.cupPalette.lid} />
              <ellipse cx="140" cy="82" rx="104" ry="25" fill={flavor.cupPalette.lid} />
              <ellipse cx="140" cy="76" rx="83" ry="15" fill="#fff4dd" opacity=".12" />
              <path d="M61 94 Q140 108 219 94" fill="none" stroke="#fff4dd" strokeWidth="3" opacity=".18" />
              <rect x="127" y="67" width="26" height="5" rx="2.5" fill="#080605" opacity=".7" />
              <g fill={flavor.cupPalette.lettering} textAnchor="middle">
                <path d="M133 174 C126 165 128 155 136 151 C144 155 146 165 139 174 C147 166 154 170 153 177 C147 184 140 182 136 177 C132 182 125 184 119 177 C118 170 125 166 133 174Z" />
                <path d="M135 154 Q138 164 136 177" fill="none" stroke={flavor.cupPalette.sleeve} strokeWidth="1.5" />
                <text className={styles.cupBrand} x="140" y="201">BrewMaster</text>
                <text className={styles.cupDescriptor} x="140" y="217">CRAFTED FOR</text>
                <text className={styles.cupDescriptor} x="140" y="228">BETTER DAYS</text>
                <text className={styles.cupLabel} x="140" y="250">{flavor.cupTitle[0]}</text>
                <text className={styles.cupLabel} x="140" y="266">{flavor.cupTitle[1]}</text>
                <text className={styles.cupDescriptor} x="140" y="279">{flavor.cupTagline[0]}</text>
                <text className={styles.cupDescriptor} x="140" y="289">{flavor.cupTagline[1]}</text>
              </g>
              <path d="M61 335 Q140 359 219 335 L214 345 Q140 371 66 345 Z" fill={flavor.cupPalette.bodyBottom} />
              <path d="M67 341 Q140 361 213 341" fill="none" stroke={flavor.cupPalette.accent} strokeWidth="2" opacity=".75" />
            </svg>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function FlavorScene({
  device,
  flavor,
  reducedMotion,
}: {
  device: Device;
  flavor: Flavor;
  reducedMotion: boolean;
}) {
  const desktop = device === "desktop";
  const world = desktop
    ? { x: 80, y: 285, width: 1280, height: 455 }
    : { x: -175, y: 280, width: 740, height: 330 };
  const portal = desktop
    ? { x: 471, y: 595, width: 500, height: 116, inset: "-29.31% -6.8%" }
    : { x: 77, y: 489, width: 236, height: 60, inset: "-56.67% -14.41%" };
  const artboard = artboardSize[device];

  return (
    <motion.div
      key={`${device}-${flavor.id}-scene`}
      className={styles.sceneLayers}
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
      aria-hidden="true"
    >
      <motion.img
        className={styles.worlds}
        src={getAsset(device, flavor.id, "worlds.png")}
        alt=""
        draggable={false}
        style={{ left: world.x, top: world.y, width: world.width, height: world.height }}
        animate={reducedMotion ? undefined : { x: [0, -8, 0], y: [0, 5, 0] }}
        transition={reducedMotion ? undefined : { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity }}
      />

      <motion.div
        className={styles.portalGlow}
        style={{
          left: portal.x,
          top: portal.y,
          width: portal.width,
          height: portal.height,
        }}
        animate={reducedMotion ? undefined : { opacity: [1, 0.68, 1, 0.78, 1], scaleX: [1, 1.035, 1] }}
        transition={reducedMotion ? undefined : {
          opacity: { duration: 8, times: [0, 0.25, 0.5, 0.75, 1], ease: "easeInOut", repeat: Infinity },
          scaleX: { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity },
        }}
      >
        <div className={styles.portalGlowImage} style={{ inset: portal.inset }}>
          <img
            src={getAsset(device, flavor.id, "portal-glow.svg")}
            alt=""
            draggable={false}
          />
        </div>
      </motion.div>

      <div className={styles.sceneFalloff} />
      {desktop && (
        <>
          <div className={styles.editorialScrim} />
          <div className={styles.profileScrim} />
        </>
      )}

      <CupArtwork device={device} flavor={flavor} reducedMotion={reducedMotion} />

      <motion.div
        className={styles.foregroundIngredients}
        animate={reducedMotion ? undefined : { x: [0, desktop ? 11 : 4, 0], y: [0, desktop ? -8 : -4, 0] }}
        transition={reducedMotion ? undefined : { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity }}
      >
        {desktop ? (
          <>
            <span className={`${styles.floatingIngredient} ${styles.firstDesktopIngredient}`}>
              <img src={getAsset(device, flavor.id, "floating-ingredient.png")} alt="" draggable={false} />
            </span>
            <span className={`${styles.floatingIngredient} ${styles.secondDesktopIngredient}`}>
              <img src={getAsset(device, flavor.id, "floating-ingredient.png")} alt="" draggable={false} />
            </span>
          </>
        ) : (
          <>
            <span className={`${styles.floatingIngredient} ${styles.firstMobileIngredient}`}>
              <img src={getAsset(device, flavor.id, "floating-ingredient.png")} alt="" draggable={false} />
            </span>
            <span className={`${styles.floatingIngredient} ${styles.secondMobileIngredient}`}>
              <img src={getAsset(device, flavor.id, "floating-ingredient.png")} alt="" draggable={false} />
            </span>
          </>
        )}
      </motion.div>

      <motion.img
        className={styles.particles}
        src={getAsset(device, flavor.id, "particles.svg")}
        alt=""
        draggable={false}
        style={{ width: artboard.width, height: artboard.height }}
        animate={reducedMotion ? undefined : { opacity: [1, 0.55, 1], y: [0, desktop ? -10 : -5, 0] }}
        transition={reducedMotion ? undefined : { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity }}
      />
    </motion.div>
  );
}

export default function CoffeeMultiverse() {
  const desktop = useDesktopCanvas();
  const device: Device = desktop ? "desktop" : "mobile";
  const reducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<FlavorId>("classic-espresso");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const viewport = useScaledCanvas(artboardSize[device].width, artboardSize[device].height);
  const activeFlavor = flavors.find((flavor) => flavor.id === activeId) ?? flavors[0];
  const stageStyle = {
    ...viewport.stageStyle,
    width: artboardSize[device].width,
    height: artboardSize[device].height,
  };
  const fadeTransition = reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" as const };

  const selectFlavor = (index: number, focus = false) => {
    const next = (index + flavors.length) % flavors.length;
    setActiveId(flavors[next].id);
    if (focus) requestAnimationFrame(() => tabRefs.current[next]?.focus());
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = index + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = index - 1;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = flavors.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectFlavor(nextIndex, true);
  };

  return (
    <section id="the-coffee-multiverse" className={styles.section} aria-label="The Coffee Multiverse">
      <div className={styles.viewport} ref={viewport.viewportRef}>
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={`${device}-${activeId}-atmosphere`}
            className={styles.atmosphere}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeTransition}
            aria-hidden="true"
          >
            <motion.img
              src={getAsset(device, activeId, "atmosphere.svg")}
              alt=""
              draggable={false}
              animate={reducedMotion ? undefined : { opacity: [1, 0.7, 1] }}
              transition={reducedMotion ? undefined : { duration: 8, times: [0, 0.5, 1], ease: "easeInOut", repeat: Infinity }}
            />
          </motion.div>
        </AnimatePresence>

        <div className={styles.stage} style={stageStyle}>
          <AnimatePresence initial={false} mode="sync">
            <FlavorScene device={device} flavor={activeFlavor} reducedMotion={reducedMotion} />
          </AnimatePresence>

          <header className={styles.identity}>
            <span className={styles.brand}>BrewMaster</span>
            <span className={styles.sectionName}>04 {desktop ? "—" : "/"} BEYOND THE BREW</span>
          </header>

          <div className={styles.introduction}>
            <p className={styles.introEyebrow}>FOUR WORLDS. ONE EXTRAORDINARY RITUAL.</p>
            {desktop ? (
              <h1>The Coffee Multiverse</h1>
            ) : (
              <h1><span>The Coffee</span><span>Multiverse</span></h1>
            )}
            <p className={styles.introDescription}>
              Step beyond the familiar. Drift through extraordinary worlds of flavour, each one born from a single cup.
            </p>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeId}
              className={styles.worldIdentity}
              initial={reducedMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={fadeTransition}
              aria-live="polite"
              aria-atomic="true"
            >
              <p className={styles.worldEyebrow}>
                {String(flavors.indexOf(activeFlavor) + 1).padStart(2, "0")} / {activeFlavor.eyebrow}
              </p>
              <h2>{activeFlavor.headline}</h2>
              {desktop && <p className={styles.worldDescription}>{activeFlavor.description}</p>}
            </motion.div>
          </AnimatePresence>

          <a className={styles.exploreButton} href="#multiverse-selector">
            <span>Explore the Worlds</span>
            <img src={getSharedAsset(device, "arrow-up-right.svg")} alt="" aria-hidden="true" />
          </a>

          {desktop && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeId}-tasting`}
                className={styles.tastingNotes}
                initial={reducedMotion ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={fadeTransition}
                aria-live="polite"
                aria-atomic="true"
              >
                <p className={styles.tastingLabel}>THE CONSTELLATION</p>
                <div>
                  {activeFlavor.tastingNotes.map((note) => <p key={note}>{note}</p>)}
                </div>
                <p className={styles.tastingName}>{activeFlavor.name}</p>
              </motion.div>
            </AnimatePresence>
          )}

          <div id="multiverse-selector" className={styles.selector}>
            <div className={styles.selectorHeading}>
              <span>CHOOSE YOUR WORLD</span>
              <span>{String(flavors.indexOf(activeFlavor) + 1).padStart(2, "0")} / 04</span>
            </div>
            <div
              className={styles.flavorChoices}
              role="tablist"
              aria-label="Choose your flavour"
              aria-orientation="horizontal"
            >
              {flavors.map((flavor, index) => (
                <button
                  key={flavor.id}
                  ref={(element) => { tabRefs.current[index] = element; }}
                  type="button"
                  role="tab"
                  aria-label={flavor.id === "classic-espresso" ? "Classic Espresso" : flavor.name}
                  aria-selected={activeId === flavor.id}
                  aria-controls="multiverse-world-copy"
                  tabIndex={activeId === flavor.id ? 0 : -1}
                  onClick={() => selectFlavor(index)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <span className={styles.tabRule} />
                  <span className={styles.tabLabel}>
                    <span className={styles.tabNumber}>0{index + 1}</span>
                    <span className={styles.tabName}>{flavor.name}</span>
                    {activeId === flavor.id && (
                      <img className={styles.selectedMarker} src={getSharedAsset(device, "selected-marker.svg")} alt="" />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <span id="multiverse-world-copy" className={styles.screenReaderCopy}>
            {activeFlavor.name}. {activeFlavor.headline} {activeFlavor.description} Tasting notes: {activeFlavor.tastingNotes.join(", ")}.
          </span>
        </div>
      </div>
    </section>
  );
}
