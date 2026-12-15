import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useScaledCanvas } from "../hooks/useScaledCanvas";
import { useAutoAdvance, useInView } from "../hooks/useAutoAdvance";
import { linkTo } from "../shop/router";
import BreathingWorlds from "./BreathingWorlds";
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
  spriteX: number;
  spriteY: number;
  spriteWidth: number;
  spriteHeight: number;
  rotation: number;
};

type Flavor = {
  id: FlavorId;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  tastingNotes: string[];
  /** DRAFT copy (sensory preference and ritual only, no claims), pending approval. */
  whoLoves: string;
  whoShort: string;
  ritual: string;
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
    whoLoves: "Anyone who loves a strong, unhurried coffee character and a ritual with focus.",
    whoShort: "For lovers of a bold, focused cup.",
    ritual: "The first quiet minutes of the day, before anything else begins.",
    desktopCup: {
      x: 587.78,
      y: 322.16,
      width: 282.508,
      height: 365.358,
      artworkWidth: 264.448,
      artworkHeight: 352,
      spriteX: -77.57,
      spriteY: -151.17,
      spriteWidth: 1108.224,
      spriteHeight: 623.744,
      rotation: -3,
    },
    mobileCup: {
      x: 107.1,
      y: 309.8,
      width: 187.804,
      height: 242.88,
      artworkWidth: 175.798,
      artworkHeight: 234,
      spriteX: -51.57,
      spriteY: -100.49,
      spriteWidth: 736.717,
      spriteHeight: 414.648,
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
    whoLoves: "Those drawn to soft, comforting flavours with a gentle, golden sweetness.",
    whoShort: "For fans of soft, gentle sweetness.",
    ritual: "A slow afternoon pause, wrapped up and in no hurry at all.",
    desktopCup: {
      x: 604.67,
      y: 315.9,
      width: 260.457,
      height: 370.764,
      artworkWidth: 230.656,
      artworkHeight: 352,
      spriteX: -264.9,
      spriteY: -103.94,
      spriteWidth: 1004.224,
      spriteHeight: 565.184,
      rotation: -5,
    },
    mobileCup: {
      x: 118.33,
      y: 305.64,
      width: 173.145,
      height: 246.474,
      artworkWidth: 153.334,
      artworkHeight: 234,
      spriteX: -176.1,
      spriteY: -69.09,
      spriteWidth: 667.581,
      spriteHeight: 375.719,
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
    whoLoves: "Anyone who likes their coffee deep, rich and a little indulgent.",
    whoShort: "For those who love a rich, indulgent cup.",
    ritual: "The after-dinner moment that feels like dessert.",
    desktopCup: {
      x: 564.84,
      y: 336,
      width: 278.691,
      height: 372.359,
      artworkWidth: 248.96,
      artworkHeight: 352,
      spriteX: -513.28,
      spriteY: -135.55,
      spriteWidth: 1025.28,
      spriteHeight: 577.024,
      rotation: 5,
    },
    mobileCup: {
      x: 91.85,
      y: 319,
      width: 185.266,
      height: 247.534,
      artworkWidth: 165.502,
      artworkHeight: 234,
      spriteX: -341.21,
      spriteY: -90.11,
      spriteWidth: 681.578,
      spriteHeight: 383.59,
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
    whoLoves: "Those who prefer a rounded, mellow cup with a warm and nutty glow.",
    whoShort: "For lovers of warm, mellow, nutty notes.",
    ritual: "A cosy evening, a good book and nowhere to be.",
    desktopCup: {
      x: 595.2,
      y: 322.94,
      width: 267.68,
      height: 364.581,
      artworkWidth: 249.6,
      artworkHeight: 352,
      spriteX: -793.6,
      spriteY: -206.14,
      spriteWidth: 1118.848,
      spriteHeight: 629.696,
      rotation: -3,
    },
    mobileCup: {
      x: 112.04,
      y: 310.32,
      width: 177.946,
      height: 242.363,
      artworkWidth: 165.927,
      artworkHeight: 234,
      spriteX: -527.56,
      spriteY: -137.04,
      spriteWidth: 743.78,
      spriteHeight: 418.605,
      rotation: -3,
    },
  },
];

const artboardSize: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

// Slow inhale / exhale used across the scene. Each element gets its own period so
// the world never moves in lockstep.
// Pair with there-and-back keyframes ([a, b, a]); duration is one full breath.
const breathe = (duration: number, delay = 0) =>
  ({ duration: duration * 2, ease: "easeInOut", repeat: Infinity, delay }) as const;

function getAsset(device: Device, flavorId: FlavorId, name: string) {
  // Same size and placement as the shared artwork, but containing only this flavour's cup,
  // so no tight outline mask is needed (the Figma mask sliced the top of the lid).
  if (name === "cup.png") return `/figma/flavour-world/images/cup-only-${flavorId}.webp`;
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

const CUP_BLEED = 40;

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
  const cupImageStyle: CSSProperties = {
    backgroundImage: `url("${getAsset(device, flavor.id, "cup.png")}")`,
    backgroundSize: `${cup.spriteWidth}px ${cup.spriteHeight}px`,
    // The box is grown by CUP_BLEED on every side (see .cupImage) so the full lid fits;
    // shift the artwork by the same amount so the cup stays exactly where it was.
    backgroundPosition: `${cup.spriteX + CUP_BLEED}px ${cup.spriteY + CUP_BLEED}px`,
    inset: -CUP_BLEED,
  };


  return (
    <div
      className={styles.cupBounds}
      style={{ left: cup.x, top: cup.y, width: cup.width, height: cup.height }}
      aria-hidden="true"
    >
      <motion.div
        className={styles.cupAngle}
        style={{ rotate: cup.rotation }}
        initial={reducedMotion ? false : { scale: 1.45, rotate: cup.rotation - 7 }}
        animate={{ scale: 1, rotate: cup.rotation }}
        transition={reducedMotion ? { duration: 0 } : { delay: 0.55, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          className={styles.cupFloat}
          animate={reducedMotion ? { y: 0, rotate: 0, scale: 1 } : { y: [0, -16, 0], rotate: [0.6, -1.2, 0.6], scale: [1, 1.035, 1] }}
          transition={reducedMotion ? { duration: 0 } : {
            y: breathe(3.6),
            rotate: breathe(5.2),
            scale: breathe(3.6),
          }}
        >
          <div className={styles.cupArtwork} style={{ width: cup.artworkWidth, height: cup.artworkHeight }}>
            <div className={styles.cupImage} style={cupImageStyle} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Figma "Portal transition study": bring the cup forward while the atmosphere darkens,
 * open the coffee surface into concentric rings, then reveal the next world.
 */
function PortalBurst({ device }: { device: Device }) {
  const desktop = device === "desktop";
  const lid = desktop ? { x: 728, y: 352, width: 520 } : { x: 199, y: 334, width: 300 };
  const height = lid.width * (196 / 390);
  return (
    <div className={styles.portalBurst} aria-hidden="true">
      <motion.div
        className={styles.portalDarken}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.62, 0.62, 0] }}
        transition={{ duration: 1.7, times: [0, 0.28, 0.6, 1], ease: "easeInOut" }}
      />
      <motion.img
        className={styles.portalSurface}
        src="/figma/coffee-multiverse/shared/portal-surface.svg"
        alt=""
        draggable={false}
        style={{ left: lid.x - lid.width / 2, top: lid.y - height / 2, width: lid.width, height }}
        initial={{ opacity: 0, scale: 0.15, rotate: -12 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.15, 1, 1.6, 4.2], rotate: [-12, 0, 6, 10] }}
        transition={{ duration: 1.6, times: [0, 0.35, 0.58, 1], ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        className={styles.portalBloom}
        style={{ left: lid.x - lid.width, top: lid.y - lid.width, width: lid.width * 2, height: lid.width * 2 }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: [0, 0.85, 0], scale: [0.2, 1.1, 2.4] }}
        transition={{ duration: 1.5, delay: 0.25, times: [0, 0.45, 1], ease: "easeOut" }}
      />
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
    ? { x: -60, y: 252, width: 1560, height: 555 }
    : { x: -175, y: 280, width: 740, height: 330 };
  const portal = desktop
    ? { x: 471, y: 595, width: 500, height: 116, inset: "-29.31% -6.8%" }
    : { x: 77, y: 489, width: 236, height: 60, inset: "-56.67% -14.41%" };
  const artboard = artboardSize[device];

  return (
    <motion.div
      key={`${device}-${flavor.id}-scene`}
      className={styles.sceneLayers}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0.4 } }
          : { opacity: 0, scale: 1.12, transition: { duration: 0.6, ease: [0.4, 0, 0.6, 1] } }
      }
      transition={reducedMotion ? { duration: 0.4 } : { delay: 0.5, duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: device === "desktop" ? "50.5% 42%" : "51% 40%" }}
      aria-hidden="true"
    >
      <BreathingWorlds flavorId={flavor.id} box={world} reducedMotion={reducedMotion} />

      <motion.div
        className={styles.portalGlow}
        style={{
          left: portal.x,
          top: portal.y,
          width: portal.width,
          height: portal.height,
        }}
        animate={reducedMotion ? { opacity: 1, scaleX: 1 } : { opacity: [0.6, 1, 0.6], scaleX: [0.94, 1.08, 0.94], scaleY: [0.92, 1.1, 0.92] }}
        transition={reducedMotion ? { duration: 0 } : { opacity: breathe(3.6), scaleX: breathe(3.6), scaleY: breathe(3.6) }}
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
        animate={reducedMotion ? { x: 0, y: 0 } : { x: [0, desktop ? 16 : 6, 0], y: [desktop ? 6 : 3, desktop ? -14 : -6, desktop ? 6 : 3], rotate: [-1.5, 1.5, -1.5] }}
        transition={reducedMotion ? { duration: 0 } : { x: breathe(7), y: breathe(4.8, 0.4), rotate: breathe(6) }}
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
        animate={reducedMotion ? { opacity: 1, y: 0 } : { opacity: [0.45, 1, 0.45], y: [desktop ? 8 : 4, desktop ? -14 : -7, desktop ? 8 : 4], scale: [1, 1.02, 1] }}
        transition={reducedMotion ? { duration: 0 } : { opacity: breathe(2.8), y: breathe(6.2), scale: breathe(4.4) }}
      />
    </motion.div>
  );
}

type FinderQuestion = { prompt: string; answers: Array<{ label: string; scores: Partial<Record<FlavorId, number>> }> };

// Taste-preference questions only: each answer nudges toward the worlds that match it.
const finderQuestions: FinderQuestion[] = [
  {
    prompt: "How do you like your coffee to feel?",
    answers: [
      { label: "Bold and direct", scores: { "classic-espresso": 2, "dark-mocha": 1 } },
      { label: "Soft and smooth", scores: { "vanilla-latte": 2, "hazelnut-blend": 1 } },
    ],
  },
  {
    prompt: "How much sweetness?",
    answers: [
      { label: "None, just coffee", scores: { "classic-espresso": 2 } },
      { label: "A gentle touch", scores: { "hazelnut-blend": 2, "vanilla-latte": 1 } },
      { label: "Bring on dessert", scores: { "dark-mocha": 2, "vanilla-latte": 1 } },
    ],
  },
  {
    prompt: "Which note draws you in?",
    answers: [
      { label: "Roasted almond", scores: { "classic-espresso": 2 } },
      { label: "Vanilla bean", scores: { "vanilla-latte": 2 } },
      { label: "Dark cocoa", scores: { "dark-mocha": 2 } },
      { label: "Toasted hazelnut", scores: { "hazelnut-blend": 2 } },
    ],
  },
];

function FlavourFinder({ onChoose, onClose, reducedMotion }: { onChoose: (id: FlavorId) => void; onClose: () => void; reducedMotion: boolean }) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<FlavorId, number>>({
    "classic-espresso": 0,
    "vanilla-latte": 0,
    "dark-mocha": 0,
    "hazelnut-blend": 0,
  });
  const panelRef = useRef<HTMLDivElement>(null);
  const done = step >= finderQuestions.length;
  const match = flavors.reduce((best, flavor) => (scores[flavor.id] > scores[best.id] ? flavor : best), flavors[0]);

  useEffect(() => {
    panelRef.current?.querySelector<HTMLButtonElement>("button[data-autofocus]")?.focus();
  }, [step]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const answer = (answerScores: Partial<Record<FlavorId, number>>) => {
    setScores((current) => {
      const next = { ...current };
      for (const [id, value] of Object.entries(answerScores)) next[id as FlavorId] += value ?? 0;
      return next;
    });
    setStep((current) => current + 1);
  };

  return (
    <motion.div
      ref={panelRef}
      className={styles.finder}
      role="dialog"
      aria-modal="false"
      aria-labelledby="finder-title"
      initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : 10, transition: { duration: 0.2 } }}
      transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.finderTop}>
        <p className={styles.finderEyebrow} id="finder-title">
          FIND YOUR FLAVOUR WORLD {done ? "" : `· ${step + 1} / ${finderQuestions.length}`}
        </p>
        <button type="button" className={styles.finderClose} onClick={onClose} aria-label="Close flavour finder">×</button>
      </div>
      {!done ? (
        <>
          <h3 className={styles.finderPrompt}>{finderQuestions[step].prompt}</h3>
          <div className={styles.finderAnswers}>
            {finderQuestions[step].answers.map((item, index) => (
              <button key={item.label} type="button" data-autofocus={index === 0 ? "" : undefined} onClick={() => answer(item.scores)}>
                {item.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h3 className={styles.finderPrompt}>Your world might be {match.name}.</h3>
          <p className={styles.finderText}>{match.whoLoves}</p>
          <div className={styles.finderAnswers}>
            <button type="button" data-autofocus="" className={styles.finderPrimary} onClick={() => onChoose(match.id)}>
              Enter the {match.name} world
            </button>
            <button type="button" onClick={onClose}>Explore all four</button>
          </div>
        </>
      )}
    </motion.div>
  );
}

export default function CoffeeMultiverse() {
  const desktop = useDesktopCanvas();
  const device: Device = desktop ? "desktop" : "mobile";
  const reducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<FlavorId>("classic-espresso");
  const [burst, setBurst] = useState(0);
  const [userPicked, setUserPicked] = useState(false);
  const [finderOpen, setFinderOpen] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, 0.6);
  const viewport = useScaledCanvas(
    artboardSize[device].width,
    artboardSize[device].height,
    "contain",
  );
  const activeFlavor = flavors.find((flavor) => flavor.id === activeId) ?? flavors[0];
  const stageStyle = {
    ...viewport.stageStyle,
    width: artboardSize[device].width,
    height: artboardSize[device].height,
  };
  const sceneStageStyle = {
    ...(desktop ? viewport.fillStageStyle : viewport.stageStyle),
    width: artboardSize[device].width,
    height: artboardSize[device].height,
  };
  const fadeTransition = reducedMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" as const };

  const goTo = (id: FlavorId) => {
    if (id === activeId) return;
    setActiveId(id);
    setBurst((count) => count + 1);
  };

  const selectFlavor = (index: number, focus = false, manual = true) => {
    const next = (index + flavors.length) % flavors.length;
    if (manual) setUserPicked(true);
    goTo(flavors[next].id);
    if (focus) requestAnimationFrame(() => tabRefs.current[next]?.focus());
  };

  // Slideshow until the visitor takes over: once they choose a world, it stays theirs.
  useAutoAdvance(
    () => selectFlavor(flavors.indexOf(activeFlavor) + 1, false, false),
    7000,
    inView && !userPicked && !finderOpen,
    activeId,
  );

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
    <section ref={sectionRef} id="the-coffee-multiverse" className={styles.section} aria-label="The Coffee Multiverse">
      <div id="multiverse-selector" className={styles.viewport} ref={viewport.viewportRef}>
        <AnimatePresence mode="sync">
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
              animate={reducedMotion ? { opacity: 1 } : { opacity: [0.75, 1, 0.75], scale: [1, 1.06, 1] }}
              transition={reducedMotion ? { duration: 0 } : { opacity: breathe(4.6), scale: breathe(9) }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Artwork fills the screen; text and controls stay at their designed size. */}
        <div className={styles.stage} style={sceneStageStyle}>
          <AnimatePresence mode="sync">
            <FlavorScene key={`${device}-${activeFlavor.id}-scene`} device={device} flavor={activeFlavor} reducedMotion={reducedMotion} />
          </AnimatePresence>
          {!reducedMotion && burst > 0 && <PortalBurst key={burst} device={device} />}
        </div>

        <div className={`${styles.stage} ${styles.uiStage}`} style={stageStyle}>
          <header className={styles.identity}>
            <span className={styles.brand}>BrewMaster</span>
            <span className={styles.identityRight}>
              <a className={styles.backLink} href="#the-art-of-brewing">↑ {desktop ? "Back to the brew" : "The brew"}</a>
              <span className={styles.sectionName}>04 {desktop ? "—" : "/"} BEYOND THE BREW</span>
            </span>
          </header>

          <div className={styles.introduction}>
            {desktop ? (
              <h1 className={styles.breathingTitle}>The Coffee Multiverse</h1>
            ) : (
              <h1><span>The Coffee</span><span>Multiverse</span></h1>
            )}
            <button
              type="button"
              className={styles.finderTrigger}
              onClick={() => setFinderOpen(true)}
              aria-expanded={finderOpen}
            >
              ✦ Find your flavour world
            </button>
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
              <p className={styles.worldWho}>{activeFlavor.whoShort}</p>
            </motion.div>
          </AnimatePresence>

          <a
            className={`${styles.exploreButton} ${styles.breathingButton}`}
            href={`/product/${activeFlavor.id}`}
            onClick={linkTo(`/product/${activeFlavor.id}`)}
          >
            <span>Order {activeFlavor.id === "classic-espresso" ? "Espresso" : activeFlavor.name}</span>
            <img src={getSharedAsset(device, "arrow-up-right.svg")} alt="" aria-hidden="true" />
          </a>

          <a
            className={styles.labLink}
            href={`/brew-lab?world=${activeFlavor.id}`}
            onClick={linkTo(`/brew-lab?world=${activeFlavor.id}`)}
          >
            {desktop ? "Make it yours in the Brew Lab →" : "Brew Lab →"}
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
                <p className={styles.tastingName}>{activeFlavor.name}</p>
                <p className={styles.tastingLine}>{activeFlavor.tastingNotes.join(" · ")}</p>
              </motion.div>
            </AnimatePresence>
          )}

          <div className={styles.selector}>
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

          <AnimatePresence>
            {finderOpen && (
              <FlavourFinder
                reducedMotion={reducedMotion}
                onClose={() => setFinderOpen(false)}
                onChoose={(id) => {
                  setFinderOpen(false);
                  setUserPicked(true);
                  goTo(id);
                }}
              />
            )}
          </AnimatePresence>

          <span id="multiverse-world-copy" className={styles.screenReaderCopy}>
            {activeFlavor.name}. {activeFlavor.headline} {activeFlavor.description} Who loves this world: {activeFlavor.whoLoves} Your moment: {activeFlavor.ritual} Tasting notes: {activeFlavor.tastingNotes.join(", ")}.
          </span>
        </div>
      </div>
    </section>
  );
}
