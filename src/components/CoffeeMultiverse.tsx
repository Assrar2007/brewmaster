import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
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
  pixelsX: number;
  pixelsY: number;
  pixelsWidth: number;
  pixelsHeight: number;
  maskX: number;
  maskY: number;
  rotation: number;
};

type Flavor = {
  id: FlavorId;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  tastingNotes: string[];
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
    desktopCup: {
      x: 587.78,
      y: 322.16,
      width: 282.508,
      height: 365.358,
      artworkWidth: 264.448,
      artworkHeight: 352,
      pixelsX: -77.57,
      pixelsY: -151.17,
      pixelsWidth: 1108.224,
      pixelsHeight: 623.744,
      maskX: 85.373,
      maskY: 191.061,
      rotation: -3,
    },
    mobileCup: {
      x: 107.1,
      y: 309.8,
      width: 187.804,
      height: 242.88,
      artworkWidth: 175.798,
      artworkHeight: 234,
      pixelsX: -51.57,
      pixelsY: -100.49,
      pixelsWidth: 736.717,
      pixelsHeight: 414.648,
      maskX: 56.754,
      maskY: 127.012,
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
    desktopCup: {
      x: 604.67,
      y: 315.9,
      width: 260.457,
      height: 370.764,
      artworkWidth: 230.656,
      artworkHeight: 352,
      pixelsX: -264.9,
      pixelsY: -103.94,
      pixelsWidth: 1004.224,
      pixelsHeight: 565.184,
      maskX: 272.947,
      maskY: 147.874,
      rotation: -5,
    },
    mobileCup: {
      x: 118.33,
      y: 305.64,
      width: 173.145,
      height: 246.474,
      artworkWidth: 153.334,
      artworkHeight: 234,
      pixelsX: -176.1,
      pixelsY: -69.09,
      pixelsWidth: 667.581,
      pixelsHeight: 375.719,
      maskX: 181.447,
      maskY: 98.303,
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
    desktopCup: {
      x: 564.84,
      y: 336,
      width: 278.691,
      height: 372.359,
      artworkWidth: 248.96,
      artworkHeight: 352,
      pixelsX: -513.28,
      pixelsY: -135.55,
      pixelsWidth: 1025.28,
      pixelsHeight: 577.024,
      maskX: 519.125,
      maskY: 179.771,
      rotation: 5,
    },
    mobileCup: {
      x: 91.85,
      y: 319,
      width: 185.266,
      height: 247.534,
      artworkWidth: 165.502,
      artworkHeight: 234,
      pixelsX: -341.21,
      pixelsY: -90.11,
      pixelsWidth: 681.578,
      pixelsHeight: 383.59,
      maskX: 345.1,
      maskY: 119.507,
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
    desktopCup: {
      x: 595.2,
      y: 322.94,
      width: 267.68,
      height: 364.581,
      artworkWidth: 249.6,
      artworkHeight: 352,
      pixelsX: -793.6,
      pixelsY: -206.14,
      pixelsWidth: 1118.848,
      pixelsHeight: 629.696,
      maskX: 803.301,
      maskY: 209.821,
      rotation: -3,
    },
    mobileCup: {
      x: 112.04,
      y: 310.32,
      width: 177.946,
      height: 242.363,
      artworkWidth: 165.927,
      artworkHeight: 234,
      pixelsX: -527.56,
      pixelsY: -137.04,
      pixelsWidth: 743.78,
      pixelsHeight: 418.605,
      maskX: 534.013,
      maskY: 139.483,
      rotation: -3,
    },
  },
];

const artboardSize: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

function getAsset(device: Device, flavorId: FlavorId, name: string) {
  if (name === "cup.png") return "/figma/flavour-world/images/original-cup-pixels-7e1505cb3b18.png";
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
  const cup = device === "desktop" ? flavor.desktopCup : flavor.mobileCup;
  const mask = `url("${getAsset(device, flavor.id, "cup-mask.svg")}")`;
  const cropStyle: CSSProperties = {
    left: cup.pixelsX,
    top: cup.pixelsY,
    width: cup.pixelsWidth,
    height: cup.pixelsHeight,
    maskImage: mask,
    WebkitMaskImage: mask,
    maskSize: `${cup.artworkWidth}px ${cup.artworkHeight}px`,
    WebkitMaskSize: `${cup.artworkWidth}px ${cup.artworkHeight}px`,
    maskPosition: `${cup.maskX}px ${cup.maskY}px`,
    WebkitMaskPosition: `${cup.maskX}px ${cup.maskY}px`,
  };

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
            <div className={styles.cupPixels} style={cropStyle}>
              <img src={getAsset(device, flavor.id, "cup.png")} alt="" draggable={false} />
            </div>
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
