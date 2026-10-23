import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import arrowUpRight from "../assets/figma/flavour-world/espresso/arrow-up-right.svg";
import { useScaledCanvas } from "../hooks/useScaledCanvas";
import styles from "./FlavourWorld.module.css";

type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";
type Device = "desktop" | "mobile";

type Flavor = {
  id: FlavorId;
  name: string;
  headline: string;
  description: string;
  notes: string;
  ctaBackground: string;
  ctaForeground: string;
};

const flavors: Flavor[] = [
  {
    id: "classic-espresso",
    name: "Classic Espresso",
    headline: "Boldness in Every Drop.",
    description: "Deeply roasted. Beautifully intense. A full-bodied espresso with a velvet crema and a finish that stays with you.",
    notes: "Dark roast · Roasted almond · Velvet crema",
    ctaBackground: "#f7ebd8",
    ctaForeground: "#28170f",
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    headline: "A Little Golden Indulgence.",
    description: "Silky milk meets aromatic espresso and delicate vanilla. A soft, golden escape, made for moments worth slowing down for.",
    notes: "Vanilla bean · Silky milk · Golden sweetness",
    ctaBackground: "#362014",
    ctaForeground: "#f7ebd8",
  },
  {
    id: "dark-mocha",
    name: "Dark Mocha",
    headline: "Give In to the Dark.",
    description: "Intense espresso wrapped in deep, dark chocolate. Rich cocoa, a satin finish, and just enough sweetness to draw you in.",
    notes: "Dark cocoa · Rich espresso · Satin finish",
    ctaBackground: "#f7ebd8",
    ctaForeground: "#28170f",
  },
  {
    id: "hazelnut-blend",
    name: "Hazelnut Blend",
    headline: "Naturally Rich. Simply Irresistible.",
    description: "Toasted hazelnut, mellow espresso, and a ribbon of caramel. A warm, rounded blend with a wonderfully smooth soul.",
    notes: "Toasted hazelnut · Caramel · Mellow roast",
    ctaBackground: "#f7ebd8",
    ctaForeground: "#28170f",
  },
];

const cupBounds: Record<Device, Record<FlavorId, { x: number; y: number; width: number; height: number }>> = {
  desktop: {
    "classic-espresso": { x: 766, y: 144, width: 487, height: 603 },
    "vanilla-latte": { x: 766, y: 144, width: 434, height: 595 },
    "dark-mocha": { x: 766, y: 144, width: 463, height: 599 },
    "hazelnut-blend": { x: 766, y: 144, width: 464, height: 599 },
  },
  mobile: {
    "classic-espresso": { x: 49, y: 257, width: 252, height: 311 },
    "vanilla-latte": { x: 49, y: 257, width: 225, height: 308 },
    "dark-mocha": { x: 49, y: 257, width: 239, height: 310 },
    "hazelnut-blend": { x: 49, y: 257, width: 240, height: 310 },
  },
};

const ingredientOrigins: Record<Device, Array<[number, number]>> = {
  desktop: [[61.25, 68.19], [88.91, 49.44], [82.81, 12.64], [53.28, 34.17]],
  mobile: [[26.31, 60.18], [81.53, 49.62], [69.36, 28.9], [10.4, 41.02]],
};

function asset(device: Device, flavor: FlavorId, layer: string) {
  return `/figma/flavour-world/layers/${flavor}/${device}-${layer}.svg`;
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

function FlavourCanvas({
  device,
  active,
  onSelect,
  reducedMotion,
  sectionRef,
}: {
  device: Device;
  active: Flavor;
  onSelect: (id: FlavorId) => void;
  reducedMotion: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}) {
  const viewport = useScaledCanvas(device === "desktop" ? 1440 : 390, device === "desktop" ? 900 : 844);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stageWidth = device === "desktop" ? 1440 : 390;
  const stageHeight = device === "desktop" ? 900 : 844;
  const canvasStyle = { ...viewport.stageStyle, width: stageWidth, height: stageHeight };
  const bounds = cupBounds[device][active.id];
  const cupOrigin = `${((bounds.x + bounds.width / 2) / stageWidth) * 100}% ${((bounds.y + bounds.height / 2) / stageHeight) * 100}%`;
  const [canInteract, setCanInteract] = useState(reducedMotion);
  const reduced = reducedMotion;

  const selectAndFocus = (index: number) => {
    const next = (index + flavors.length) % flavors.length;
    onSelect(flavors[next].id);
    requestAnimationFrame(() => buttonRefs.current[next]?.focus());
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectAndFocus(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectAndFocus(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectAndFocus(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectAndFocus(flavors.length - 1);
    }
  };

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const entranceEnd = device === "desktop" ? 0.2 : 0.12;
  const sceneOpacity = useTransform(scrollYProgress, [0, entranceEnd], [0.18, 1]);
  const dropY = useTransform(scrollYProgress, [0, entranceEnd], [device === "desktop" ? -350 : -215, 0]);
  const cupSpin = useTransform(scrollYProgress, [0, entranceEnd], [-540, 0]);
  const cupScale = useTransform(scrollYProgress, [0, entranceEnd], [device === "desktop" ? 0.72 : 0.76, 1]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value > 0.025;
    setCanInteract((current) => (current === next ? current : next));
  });

  const sceneStyle = { opacity: reduced ? 1 : sceneOpacity };
  const flightStyle = {
    y: reduced ? 0 : dropY,
    rotate: reduced ? 0 : cupSpin,
    scale: reduced ? 1 : cupScale,
    transformOrigin: cupOrigin,
  };
  const flavorLayerTransition = reduced ? { duration: 0 } : { duration: 0.72, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className={styles.viewport} ref={viewport.viewportRef}>
      <motion.div className={styles.artwork} style={sceneStyle} aria-hidden="true">
        <div className={styles.stage} style={canvasStyle}>
          <div className={styles.artboard}>
            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-background`}
                className={`${styles.layer} ${styles.background}`}
                data={asset(device, active.id, "background")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={flavorLayerTransition}
              />
            </AnimatePresence>

            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-shadow`}
                className={`${styles.layer} ${styles.shadow}`}
                data={asset(device, active.id, "shadow")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0, scaleX: 0.78 }}
                animate={reduced ? { opacity: 1, scaleX: 1 } : { opacity: [0.72, 0.9, 0.72], scaleX: [0.91, 1, 0.91] }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: device === "desktop" ? "74% 78%" : "50% 68%" }}
              />
            </AnimatePresence>

            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-back-splash`}
                className={`${styles.layer} ${styles.backSplash}`}
                data={asset(device, active.id, "back-splash")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: [0, -4, 0], rotate: [0, -1.1, 0], scale: [1, 1.012, 1] }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 8.2, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: device === "desktop" ? "74% 47%" : "52% 45%" }}
              />
            </AnimatePresence>

            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-particles`}
                className={`${styles.layer} ${styles.particles}`}
                data={asset(device, active.id, "particles")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0 }}
                animate={reduced ? { opacity: 1 } : { opacity: [0.64, 1, 0.64], y: [0, -5, 0] }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "72% 48%" }}
              />
            </AnimatePresence>

            <motion.div className={styles.cupFlight} style={flightStyle}>
              <motion.div
                className={styles.cupFloat}
                animate={reduced ? undefined : { y: [0, -6, 0], rotate: [0, 0.2, 0] }}
                transition={reduced ? undefined : { duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: cupOrigin }}
              >
                <AnimatePresence initial={false} mode="sync">
                  <motion.object
                    key={`${active.id}-cup`}
                    className={`${styles.layer} ${styles.cup}`}
                    data={asset(device, active.id, "cup")}
                    aria-hidden="true"
                    tabIndex={-1}
                    type="image/svg+xml"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -150, scale: 0.68, x: -40, y: 30 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1, x: 0, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, rotate: 220, scale: 0.72, x: 55, y: -95 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.74, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: cupOrigin }}
                  />
                </AnimatePresence>
              </motion.div>
            </motion.div>

            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-front-splash`}
                className={`${styles.layer} ${styles.frontSplash}`}
                data={asset(device, active.id, "front-splash")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: [0, 3, 0], rotate: [0, 1.2, 0] }}
                exit={{ opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: device === "desktop" ? "77% 69%" : "50% 59%" }}
              />
            </AnimatePresence>

            <div className={styles.ingredientSet} aria-hidden="true">
              {ingredientOrigins[device].map(([x, y], index) => (
                <motion.object
                  key={`${active.id}-ingredient-${index + 1}`}
                  className={`${styles.layer} ${styles.ingredient}`}
                  data={asset(device, active.id, `ingredient-${index + 1}`)}
                  aria-hidden="true"
                  tabIndex={-1}
                  type="image/svg+xml"
                  initial={{ opacity: 0 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: [0, index % 2 ? 5 : -6, 0], rotate: [0, index % 2 ? -11 : 12, 0] }}
                  transition={reduced ? { duration: 0 } : { duration: 6 + index * 0.75, repeat: Infinity, ease: "easeInOut", delay: index * 0.12 }}
                  style={{ transformOrigin: `${x}% ${y}%` }}
                />
              ))}
            </div>

            <AnimatePresence initial={false} mode="sync">
              <motion.object
                key={`${active.id}-foreground`}
                className={`${styles.layer} ${styles.foreground}`}
                data={asset(device, active.id, "foreground")}
                aria-hidden="true"
                tabIndex={-1}
                type="image/svg+xml"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={flavorLayerTransition}
              />
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      <div className={`${styles.stage} ${styles.controls}`} style={canvasStyle}>
        <a
          className={styles.exploreButton}
          href="#flavour-selector"
          style={{ "--button-bg": active.ctaBackground, "--button-fg": active.ctaForeground } as CSSProperties}
          tabIndex={canInteract ? 0 : -1}
        >
          <span>Explore Coffee</span>
          <img src={arrowUpRight} alt="" aria-hidden="true" />
        </a>
        <div
          id="flavour-selector"
          className={styles.selector}
          role="tablist"
          aria-label="Choose your flavour"
          aria-orientation={device === "desktop" ? "horizontal" : "horizontal"}
        >
          {flavors.map((flavor, index) => (
            <button
              key={flavor.id}
              ref={(element) => { buttonRefs.current[index] = element; }}
              className={styles.flavourTab}
              type="button"
              role="tab"
              aria-label={flavor.name}
              aria-selected={active.id === flavor.id}
              aria-controls="flavour-world-copy"
              tabIndex={canInteract && active.id === flavor.id ? 0 : -1}
              onClick={() => onSelect(flavor.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            />
          ))}
        </div>
      </div>

      <div id="flavour-world-copy" className={styles.screenReaderCopy} aria-live="polite" aria-atomic="true">
        <h2>{active.headline}</h2>
        <p>{active.description}</p>
        <p>Tasting notes: {active.notes}</p>
      </div>
    </div>
  );
}

export default function FlavourWorld() {
  const desktop = useDesktopCanvas();
  const reducedMotion = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<FlavorId>("classic-espresso");
  const flavor = flavors.find((item) => item.id === activeId) ?? flavors[0];
  const sceneRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sceneRef}
      id="flavours"
      className={`${styles.scrollSection} ${desktop ? styles.desktopSection : styles.mobileSection}`}
      aria-label="Enter the Flavour World"
    >
      <div className={styles.stickyViewport}>
        <FlavourCanvas
          key={desktop ? "desktop-canvas" : "mobile-canvas"}
          device={desktop ? "desktop" : "mobile"}
          active={flavor}
          onSelect={setActiveId}
          reducedMotion={reducedMotion}
          sectionRef={sceneRef}
        />
      </div>
    </section>
  );
}
