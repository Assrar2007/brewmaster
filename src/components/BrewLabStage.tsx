import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { espressoMl, signature, type Recipe } from "./brewLabRecipe";
import styles from "./BrewLab.module.css";

export type Step = "compose" | "transform" | "reveal";
const asset = (name: string) => `/figma/brew-lab/${name}.svg`;

// Stage geometry in Figma units (660 × 580): glass centre and the coffee surface per foundation.
const GLASS_X = 330;
const surfaceY = (recipe: Recipe) => (recipe.foundation === "espresso" ? 336 : 226);
const SURFACE_RX = 92;

const dust = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 97 + 40) % 640,
  y: (i * 173 + 60) % 520,
  size: 1.5 + ((i * 7) % 3),
  duration: 9 + (i % 5) * 2.4,
  delay: (i * 0.7) % 6,
}));

/** Decorative steam rising from the rim. */
function Steam({ reduced, strong }: { reduced: boolean; strong: boolean }) {
  if (reduced) return null;
  return (
    <svg className={styles.steam} viewBox="0 0 660 580" aria-hidden="true">
      <defs>
        <filter id="lab-steam-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <linearGradient id="lab-steam-fade" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f7ebd8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f7ebd8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M ${300 + i * 26} 120 C ${280 + i * 30} 90, ${330 + i * 22} 70, ${305 + i * 24} 40 S ${320 + i * 18} -10, ${300 + i * 26} -40`}
          fill="none"
          stroke="url(#lab-steam-fade)"
          strokeWidth={strong ? 11 : 8}
          strokeLinecap="round"
          filter="url(#lab-steam-blur)"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: [0, strong ? 0.9 : 0.6, 0], y: [20, -30, -70], scaleX: [1, 1.25, 0.9] }}
          transition={{ duration: 4.6 + i * 0.9, delay: i * 1.3, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
    </svg>
  );
}

/** Swirl drawn on the coffee surface; spins with the stir. */
function Swirl({ spin, energy, recipe }: { spin: MotionValue<number>; energy: MotionValue<number>; recipe: Recipe }) {
  const opacity = useTransform(energy, [0, 1], [0.18, 0.85]);
  const crema = recipe.foundation === "espresso" ? "#e8b36a" : "#f7ebd8";
  return (
    <div className={styles.swirlWrap} style={{ left: GLASS_X - SURFACE_RX, top: surfaceY(recipe) - SURFACE_RX, width: SURFACE_RX * 2, height: SURFACE_RX * 2 }}>
      <motion.svg viewBox="-100 -100 200 200" className={styles.swirl} style={{ rotate: spin, opacity }} aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M 0 0 C ${18 + i * 4} -${10 + i * 6}, ${40 + i * 10} ${8 + i * 4}, ${58 + i * 10} ${30 + i * 8}`}
            transform={`rotate(${i * 120})`}
            fill="none"
            stroke={crema}
            strokeOpacity={0.75 - i * 0.12}
            strokeWidth={5 - i}
            strokeLinecap="round"
          />
        ))}
        <circle r="66" fill="none" stroke={crema} strokeOpacity="0.22" strokeWidth="2" strokeDasharray="10 14" />
        <circle r="34" fill="none" stroke={crema} strokeOpacity="0.3" strokeWidth="2" strokeDasharray="6 10" />
      </motion.svg>
    </div>
  );
}

/** Simple long-handled spoon; its bowl sits on the pointer. */
function Spoon({ x, y, visible }: { x: MotionValue<number>; y: MotionValue<number>; visible: boolean }) {
  return (
    <motion.svg
      className={styles.spoon}
      viewBox="0 0 120 260"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.35 }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lab-spoon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a45" />
          <stop offset="0.5" stopColor="#f1d3a2" />
          <stop offset="1" stopColor="#9b7448" />
        </linearGradient>
      </defs>
      {/* soft shadow drawn in the SVG (a CSS filter here breaks 3D compositing in Chrome) */}
      <path d="M 110 14 L 36 218" stroke="#000" strokeOpacity="0.28" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="30" cy="236" rx="16" ry="25" transform="rotate(20 30 236)" fill="#000" fillOpacity="0.28" />
      <path d="M 104 6 L 30 210" stroke="url(#lab-spoon)" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="24" cy="228" rx="15" ry="24" transform="rotate(20 24 228)" fill="url(#lab-spoon)" />
    </motion.svg>
  );
}

export default function LabStage({
  recipe,
  step,
  reduced,
  name,
  progress,
  onEnergy,
}: {
  recipe: Recipe;
  step: Step;
  reduced: boolean;
  name: string;
  progress: number;
  onEnergy?: (energy: number) => void;
}) {
  const mixing = step === "transform";
  const showMilk = recipe.milk !== "none";
  const toppingLayers =
    recipe.topping === "cinnamon" ? ["ing-cinnamon"]
    : recipe.topping === "cocoa" ? ["ing-chocolate"]
    : recipe.topping === "hazelnut" ? ["ing-hazelnut-1", "ing-hazelnut-2"]
    : [];
  const rightLabel = showMilk ? `${recipe.milk.toUpperCase()} MILK` : "PURE EXTRACTION";
  const caption =
    step === "transform" ? `INFUSION IN PROGRESS / ${Math.round(progress * 100)}%`
    : step === "reveal" ? `SIGNATURE FORMULA / ${signature(recipe).code}`
    : "SUSPENDED IN POSSIBILITY";

  // ---- fixed 660 × 580 stage scaled to whatever box it sits in (desktop = 1) ----
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setFit(box.getBoundingClientRect().width / 660 || 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // ---- cinematic tilt: the whole stage leans toward the pointer ----
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltX = useSpring(0, { stiffness: 60, damping: 16 });
  const tiltY = useSpring(0, { stiffness: 60, damping: 16 });
  const onStageMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 14);
    tiltX.set(-ny * 10);
  };
  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  // ---- stirring ----
  const spin = useMotionValue(0);
  const energy = useMotionValue(0);
  const spoonX = useMotionValue(GLASS_X);
  const spoonY = useMotionValue(surfaceY(recipe));
  const [stirring, setStirring] = useState(false);
  const [spoonVisible, setSpoonVisible] = useState(false);
  const autoUntil = useRef(0);
  const last = useRef<{ angle: number; time: number } | null>(null);
  const hideTimer = useRef(0);
  const autoActive = useRef(false);

  // Only the visitor's own stirring speeds up mixing; the demo stir is just for show.
  useMotionValueEvent(energy, "change", (value) => onEnergy?.(autoActive.current ? 0 : value));

  const toStage = (clientX: number, clientY: number) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: ((clientX - rect.left) / rect.width) * 660, y: ((clientY - rect.top) / rect.height) * 580 };
  };

  // Place the spoon bowl on an ellipse inside the glass at the given angle.
  const placeSpoon = (angle: number, radius = 0.72) => {
    spoonX.set(GLASS_X + Math.cos(angle) * SURFACE_RX * radius - 24);
    spoonY.set(surfaceY(recipe) + Math.sin(angle) * 18 * radius - 228);
  };

  const stirTo = (clientX: number, clientY: number) => {
    const point = toStage(clientX, clientY);
    const angle = Math.atan2((point.y - surfaceY(recipe)) * 4, point.x - GLASS_X);
    const now = performance.now();
    if (last.current) {
      let delta = angle - last.current.angle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      const dt = Math.max(16, now - last.current.time);
      spin.set(spin.get() + (delta * 180) / Math.PI);
      energy.set(Math.min(1, energy.get() * 0.9 + (Math.abs(delta) / dt) * 9));
    }
    last.current = { angle, time: now };
    placeSpoon(angle);
  };

  const showSpoon = () => {
    window.clearTimeout(hideTimer.current);
    setSpoonVisible(true);
  };
  const hideSpoonSoon = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setSpoonVisible(false), 1400);
  };

  const onStirDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || step === "reveal") return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic or already-released pointer: stirring still works without capture */
    }
    setStirring(true);
    showSpoon();
    last.current = null;
    stirTo(event.clientX, event.clientY);
  };
  const onStirMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (stirring) stirTo(event.clientX, event.clientY);
  };
  const onStirUp = () => {
    setStirring(false);
    last.current = null;
    hideSpoonSoon();
  };

  /** Keyboard / tap: a short automatic stir. */
  const autoStir = (ms = 1800) => {
    if (reduced) return;
    autoUntil.current = performance.now() + ms;
    showSpoon();
  };

  // Decay energy every frame; run automatic stirring when requested (or while mixing untouched).
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let angle = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - prev);
      prev = now;
      const auto = now < autoUntil.current || (mixing && !stirring);
      autoActive.current = auto && !stirring && !(now < autoUntil.current);
      if (auto && !stirring) {
        angle += dt * 0.0062;
        placeSpoon(angle);
        spin.set(spin.get() + dt * 0.36);
        energy.set(Math.min(0.55, energy.get() + dt * 0.0016));
        if (!spoonVisible) setSpoonVisible(true);
      } else if (!stirring) {
        energy.set(energy.get() * Math.pow(0.965, dt / 16));
        spin.set(spin.get() + energy.get() * dt * 0.4);
        if (spoonVisible && now > autoUntil.current && !mixing && energy.get() < 0.05) hideSpoonSoon();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, mixing, stirring, spoonVisible, recipe.foundation]);

  useEffect(() => {
    if (step === "reveal") {
      setSpoonVisible(false);
      energy.set(0);
    }
  }, [step, energy]);

  // Orbit while composing; ingredients tip toward the glass while mixing (Figma: translate + rotate, 800 ms).
  const orbit = (index: number) =>
    reduced
      ? {}
      : mixing
        ? { animate: { x: index % 2 ? -26 : 26, y: 34, rotate: index % 2 ? -18 : 22 }, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } }
        : {
            animate: { x: 0, y: [0, index % 2 ? 8 : -9, 0], rotate: [0, index % 2 ? -6 : 7, 0] },
            transition: { duration: 5 + index * 0.7, repeat: Infinity, ease: "easeInOut" as const },
          };

  return (
    <div ref={boxRef} className={styles.stageBox}>
    <div
      ref={stageRef}
      className={styles.stagePerspective}
      style={{ transform: fit === 1 ? undefined : `scale(${fit})` }}
      onPointerMove={onStageMove}
      onPointerLeave={resetTilt}
    >
      <motion.div
        className={styles.stage}
        style={{ rotateX: reduced ? 0 : tiltX, rotateY: reduced ? 0 : tiltY }}
        initial={reduced ? false : { opacity: 0, scale: 1.14, filter: "blur(10px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        {/* far: halos and orbit */}
        <motion.img
          className={styles.layer}
          src={asset("halos")}
          alt=""
          style={{ z: -70 }}
          animate={reduced ? undefined : mixing ? { opacity: [0.75, 1, 0.75], scale: [1, 1.05, 1] } : { opacity: [0.85, 1, 0.85] }}
          transition={reduced ? undefined : { duration: mixing ? 1.1 : 5, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* drifting dust */}
        {!reduced &&
          dust.map((d, i) => (
            <motion.span
              key={i}
              className={styles.dust}
              style={{ left: d.x, top: d.y, width: d.size, height: d.size, z: -30 + (i % 4) * 40 }}
              animate={{ y: [0, -60, -120], opacity: [0, 0.8, 0] }}
              transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: "linear" }}
            />
          ))}

        {/* mid-back ingredients */}
        {["ing-bean-1", "ing-bean-2"].map((layer, index) => (
          <motion.img
            key={layer}
            className={styles.layer}
            src={asset(layer)}
            alt=""
            style={{ transformOrigin: index ? "70% 60%" : "28% 42%", z: index ? 90 : 60 }}
            {...orbit(index)}
          />
        ))}
        <AnimatePresence>
          {showMilk && (
            <motion.img
              key="milk"
              className={styles.layer}
              src={asset("ing-milk")}
              alt=""
              style={{ transformOrigin: "74% 18%", z: 40 }}
              initial={{ opacity: 0, y: -14 }}
              animate={reduced ? { opacity: 1 } : mixing ? { opacity: 1, rotate: -38, x: -40, y: 14 } : { opacity: 1, y: [0, -6, 0], rotate: 0, x: 0 }}
              exit={{ opacity: 0, y: -14, transition: { duration: 0.3 } }}
              transition={reduced ? { duration: 0 } : mixing ? { duration: 0.8, ease: [0.22, 1, 0.36, 1] } : { opacity: { duration: 0.4 }, y: { duration: 4.6, repeat: Infinity, ease: "easeInOut" } }}
            />
          )}
          {recipe.foundation === "hazelnut" && mixing && (
            <motion.img
              key="infusion"
              className={styles.layer}
              src={asset("ing-infusion")}
              alt=""
              style={{ z: 30 }}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.6 }}
            />
          )}
          {toppingLayers.map((layer, index) => (
            <motion.img
              key={layer}
              className={styles.layer}
              src={asset(layer)}
              alt=""
              initial={{ opacity: 0, scale: 0.9 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
              style={{ transformOrigin: "75% 50%", z: 70 + index * 20 }}
              {...(reduced
                ? { animate: { opacity: 1, scale: 1 } }
                : mixing
                  ? { animate: { opacity: 1, scale: 1, x: -30, y: 20, rotate: -14 }, transition: { duration: 0.8, delay: 0.15 } }
                  : { animate: { opacity: 1, scale: 1, x: 0, rotate: 0, y: [0, index ? 7 : -7, 0] }, transition: { opacity: { duration: 0.4 }, y: { duration: 5.4 + index, repeat: Infinity, ease: "easeInOut" } } })}
            />
          ))}
        </AnimatePresence>

        {/* pour stream (Figma: scale Y 0 → 1, 500 ms) */}
        <AnimatePresence>
          {mixing && !reduced && (
            <motion.img
              key="stream"
              className={styles.layer}
              src={asset("stream")}
              alt=""
              style={{ transformOrigin: "60% 10%", z: 20 }}
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: [0, 1, 1, 0] }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              transition={{ scaleY: { duration: 0.5, delay: 0.55, ease: "easeOut" }, opacity: { duration: 2.2, delay: 0.55, times: [0, 0.1, 0.75, 1] } }}
            />
          )}
        </AnimatePresence>

        {/* the cup (Figma: scale 1 → 1.06 while infusing; liquid crossfades and rises, 1.2 s) */}
        <motion.div
          className={styles.cup}
          animate={reduced ? undefined : mixing ? { scale: 1.06, y: 0 } : { scale: 1, y: [0, -8, 0] }}
          transition={reduced ? undefined : mixing ? { duration: 1.2, ease: [0.16, 1, 0.3, 1] } : { duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <img className={styles.layer} src={asset("glass-back")} alt="" />
          <div className={styles.layerBox}>
            <AnimatePresence initial={false}>
              <motion.img
                key={recipe.foundation}
                className={styles.layer}
                src={asset(`liquid-${recipe.foundation}`)}
                alt=""
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.6 } }}
                transition={{ duration: reduced ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
              />
            </AnimatePresence>
            {!reduced && <Swirl spin={spin} energy={energy} recipe={recipe} />}
          </div>
          <img className={styles.layer} src={asset("glass-front")} alt="" />
          {!reduced && (
            <div className={styles.sweepClip}>
              <motion.span
                className={styles.sweep}
                animate={{ x: ["-140%", "260%"] }}
                transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 4.2, ease: "easeInOut" }}
              />
            </div>
          )}
          <img className={styles.layer} src={asset("signature")} alt="" />
          <AnimatePresence>
            {step === "reveal" && (
              <motion.span
                key="name"
                className={styles.glassName}
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.4 }}
              >
                {name}
              </motion.span>
            )}
          </AnimatePresence>
          <Steam reduced={reduced} strong={mixing || step === "reveal"} />
        </motion.div>

        {!reduced && <Spoon x={spoonX} y={spoonY} visible={spoonVisible && step !== "reveal"} />}

        {/* near: particles */}
        <img className={styles.layer} src={asset("particles")} alt="" style={{ transform: "translateZ(120px)" }} />

        {step === "reveal" && !reduced && (
          <motion.span
            className={styles.revealFlash}
            initial={{ opacity: 0.9, scale: 0.4 }}
            animate={{ opacity: 0, scale: 2.2 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        )}

        <span className={`${styles.annotation} ${styles.annotationLeft}`}>ARABICA / {espressoMl(recipe)} ML</span>
        <span className={`${styles.annotation} ${styles.annotationRight}`}>{rightLabel}</span>
        <span className={`${styles.annotation} ${styles.caption}`}>{caption}</span>
      </motion.div>

      {/* stir hit area over the glass */}
      {step !== "reveal" && (
        <div
          className={styles.stirArea}
          onPointerDown={onStirDown}
          onPointerMove={onStirMove}
          onPointerUp={onStirUp}
          onPointerCancel={onStirUp}
          onPointerEnter={() => !reduced && showSpoon()}
          onPointerLeave={() => !stirring && hideSpoonSoon()}
        />
      )}
      {step !== "reveal" && !reduced && (
        <button type="button" className={styles.stirButton} onClick={() => autoStir()} aria-label="Stir the brew">
          ↻ <span>{mixing ? "Stir to blend" : "Drag to stir"}</span>
        </button>
      )}
    </div>
    </div>
  );
}
