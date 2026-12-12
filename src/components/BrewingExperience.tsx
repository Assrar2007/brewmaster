import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useInView } from "../hooks/useAutoAdvance";
import {
  createBrewingRenderer,
  type BrewingRenderer,
  type BrewingSequence,
  type FlavorId,
} from "../utils/brewingRenderer";
import styles from "./BrewingExperience.module.css";

type BrewingManifest = {
  flavors: Record<FlavorId, BrewingSequence>;
};

// Autoplay timing: frames play slowly, the finished cup is held, then the next flavour starts.
const PLAY_MS = 10500;
const HOLD_MS = 3200;

type FlavorCopy = {
  id: FlavorId;
  name: string;
  headline: string;
  description: string;
  tone: "light" | "dark";
};

const flavorCopy: FlavorCopy[] = [
  {
    id: "classic-espresso",
    name: "Classic Espresso",
    headline: "Boldness in Every Drop.",
    description: "Deeply roasted, beautifully intense, with velvet crema and a finish that lingers.",
    tone: "dark",
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    headline: "A Little Golden Indulgence.",
    description: "Silky milk, aromatic espresso, and delicate vanilla in one unhurried pour.",
    tone: "light",
  },
  {
    id: "dark-mocha",
    name: "Dark Mocha",
    headline: "Give In to the Dark.",
    description: "Intense espresso wrapped in deep cocoa, rich, smooth, and quietly indulgent.",
    tone: "dark",
  },
  {
    id: "hazelnut-blend",
    name: "Hazelnut Blend",
    headline: "Naturally Rich. Simply Irresistible.",
    description: "Toasted hazelnut, mellow espresso, and a warm ribbon of caramel.",
    tone: "light",
  },
];

function readManifest(value: unknown): BrewingManifest {
  if (!value || typeof value !== "object" || !("flavors" in value)) {
    throw new Error("The brewing frame manifest is missing its flavour data.");
  }
  const flavors = (value as { flavors: Record<string, unknown> }).flavors;
  for (const flavor of flavorCopy) {
    const sequence = flavors[flavor.id] as Partial<BrewingSequence> | undefined;
    if (
      !sequence ||
      typeof sequence.directory !== "string" ||
      typeof sequence.filenamePattern !== "string" ||
      !Number.isInteger(sequence.frameCount) ||
      (sequence.frameCount ?? 0) < 1 ||
      !Number.isInteger(sequence.fps) ||
      !Number.isInteger(sequence.firstFrame) ||
      !Number.isInteger(sequence.lastFrame) ||
      !sequence.dimensions ||
      !Number.isInteger(sequence.dimensions.width) ||
      !Number.isInteger(sequence.dimensions.height)
    ) {
      throw new Error(`The ${flavor.name} sequence entry is incomplete.`);
    }
  }
  return value as BrewingManifest;
}

export default function BrewingExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<BrewingRenderer | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const progressRef = useRef(0);
  const flavorRef = useRef<FlavorId>("classic-espresso");
  const reducedMotion = Boolean(useReducedMotion());
  const [mobile, setMobile] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches,
  );
  const [manifest, setManifest] = useState<BrewingManifest | null>(null);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<FlavorId>("classic-espresso");
  const [loading, setLoading] = useState(true);
  const [frameError, setFrameError] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const activeFlavor = flavorCopy.find((flavor) => flavor.id === activeId) ?? flavorCopy[0];
  // Only play once the section fills the screen, not while it is still sliding in.
  const inView = useInView(sectionRef, 0.92);
  const endingBlend = Math.max(0, Math.min((progressPercent - 89) / 11, 1));

  useEffect(() => {
    let disposed = false;
    fetch("/media/brewing/manifest.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Frame manifest request failed (${response.status}).`);
        return response.json() as Promise<unknown>;
      })
      .then(readManifest)
      .then((data) => {
        if (!disposed) setManifest(data);
      })
      .catch((error: unknown) => {
        if (!disposed) setManifestError(error instanceof Error ? error.message : "The brewing frames could not be read.");
      });
    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !manifest) return;
    const renderer = createBrewingRenderer(canvas, manifest, (nextLoading, failed) => {
      setLoading(nextLoading);
      if (failed) setFrameError(true);
    });
    rendererRef.current = renderer;
    renderer.update(flavorRef.current, progressRef.current);
    return () => {
      renderer.dispose();
      if (rendererRef.current === renderer) rendererRef.current = null;
    };
  }, [manifest]);

  useEffect(() => {
    flavorRef.current = activeId;
    rendererRef.current?.update(activeId, progressRef.current);
  }, [activeId, reducedMotion]);

  const setProgress = useCallback((progress: number) => {
    progressRef.current = progress;
    rendererRef.current?.update(flavorRef.current, progress);
    const nextPercent = Math.round(progress * 100);
    setProgressPercent((previous) => (previous === nextPercent ? previous : nextPercent));
  }, []);

  // Arriving or leaving rewinds to the beginning (first flavour, first frame), so the
  // visitor always sees the show from the start and never a half-played sequence.
  useEffect(() => {
    const first = flavorCopy[0].id;
    flavorRef.current = first;
    progressRef.current = 0;
    rendererRef.current?.update(first, 0);
    setProgressPercent(0);
    setActiveId(first);
  }, [inView]);

  // Autoplay while on screen: brew frame by frame, hold the finished cup, then move on.
  useEffect(() => {
    if (!inView || !manifest) return;
    let rafId = 0;
    let holdTimer = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const next = reducedMotion ? 1 : Math.min(1, progressRef.current + dt / PLAY_MS);
      setProgress(next);
      if (next < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = window.setTimeout(() => {
          const index = flavorCopy.findIndex((flavor) => flavor.id === flavorRef.current);
          const nextFlavor = flavorCopy[(index + 1) % flavorCopy.length].id;
          flavorRef.current = nextFlavor;
          progressRef.current = 0;
          rendererRef.current?.update(nextFlavor, 0);
          setProgressPercent(0);
          setActiveId(nextFlavor);
        }, reducedMotion ? 6000 : HOLD_MS);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
    };
  }, [inView, manifest, activeId, reducedMotion, setProgress]);

  const selectFlavor = useCallback((id: FlavorId, focus = false) => {
    if (id === flavorRef.current) return;
    flavorRef.current = id;
    progressRef.current = 0;
    setProgressPercent(0);
    setActiveId(id);
    rendererRef.current?.update(id, 0);
    if (focus) {
      const index = flavorCopy.findIndex((flavor) => flavor.id === id);
      tabRefs.current[index]?.focus({ preventScroll: true });
    }
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % flavorCopy.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + flavorCopy.length) % flavorCopy.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = flavorCopy.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectFlavor(flavorCopy[nextIndex].id, true);
  };

  return (
    <section
      ref={sectionRef}
      id="the-art-of-brewing"
      className={styles.scrollSection}
      data-tone={activeFlavor.tone}
      aria-label="The Art of Brewing"
    >
      <div className={styles.stickyViewport}>
        <motion.canvas
          ref={canvasRef}
          className={styles.canvas}
          style={{ opacity: 1 - endingBlend }}
          role="img"
          aria-label={`${activeFlavor.name} brewing sequence, frame ${Math.round((progressPercent / 100) * ((manifest?.flavors[activeId]?.frameCount ?? 1) - 1)) + 1} of ${manifest?.flavors[activeId]?.frameCount ?? "loading"}`}
        />
        <motion.div
          className={styles.finalScene}
          style={{
            opacity: endingBlend,
            backgroundImage: `url("/figma/flavour-world/layers/${activeId}/${mobile ? "mobile" : "desktop"}-background.svg")`,
          }}
          aria-hidden="true"
        >
          {(["shadow", "back-splash", "particles", "cup", "front-splash"] as const).map((layer) => (
            <object
              key={`${activeId}-${layer}`}
              className={styles.finalLayer}
              data={`/figma/flavour-world/layers/${activeId}/${mobile ? "mobile" : "desktop"}-${layer}.svg`}
              type="image/svg+xml"
              aria-hidden="true"
              tabIndex={-1}
            />
          ))}
        </motion.div>
        <div className={styles.vignette} aria-hidden="true" />

        <header className={styles.header}>
          <p className={styles.eyebrow}>THE RITUAL, FRAME BY FRAME</p>
          <p className={styles.sectionNumber}>03 <span>/</span> THE ART OF BREWING</p>
        </header>

        <div className={styles.flavourCopy} aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeFlavor.id}
              className={styles.copyInner}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reducedMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className={styles.flavourName}>{activeFlavor.name}</p>
              <h2>{activeFlavor.headline}</h2>
              <p className={styles.description}>{activeFlavor.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={styles.controls}>
          <div className={styles.progressRow}>
            <span className={styles.progressLabel}>BREWING PROGRESS</span>
            <span className={styles.progressValue}>{String(progressPercent).padStart(2, "0")}<span>%</span></span>
          </div>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-label={`${activeFlavor.name} brewing progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
          >
            <motion.span className={styles.progressFill} style={{ scaleX: progressPercent / 100 }} />
          </div>
          <div className={styles.selectorRow}>
            <p className={styles.selectorLabel}>CHOOSE YOUR BREW</p>
            <div className={styles.selector} role="tablist" aria-label="Choose a brewing sequence">
              {flavorCopy.map((flavor, index) => (
                <button
                  ref={(element) => { tabRefs.current[index] = element; }}
                  key={flavor.id}
                  type="button"
                  role="tab"
                  aria-label={flavor.name}
                  aria-selected={activeId === flavor.id}
                  aria-controls="brewing-flavour-copy"
                  tabIndex={activeId === flavor.id ? 0 : -1}
                  onClick={() => selectFlavor(flavor.id)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                >
                  <span className={styles.tabIndex}>0{index + 1}</span>
                  <span className={styles.tabName}>{flavor.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.status} role="status" aria-live="polite">
          {manifestError ? manifestError : frameError ? "A frame could not be loaded. The sequence will continue." : loading ? "Preparing the brew…" : ""}
        </div>

        <motion.div
          className={styles.nextSection}
          animate={{ opacity: progressPercent >= 92 ? 1 : 0, y: progressPercent >= 92 ? 0 : 8 }}
          transition={{ duration: reducedMotion ? 0 : 0.35, ease: "easeOut" }}
          aria-hidden={progressPercent < 92}
        >
          <span>THE JOURNEY CONTINUES</span>
          <a
            className={styles.nextTitle}
            href="#the-coffee-multiverse"
            tabIndex={progressPercent >= 92 ? 0 : -1}
          >
            The Coffee Multiverse <i aria-hidden="true">↗</i>
          </a>
        </motion.div>
      </div>
      <span className={styles.srOnly} id="brewing-flavour-copy">
        {activeFlavor.name}. {activeFlavor.description} Use the flavour selector to change the sequence. The brewing frames play automatically, then the next flavour begins.
      </span>
    </section>
  );
}
