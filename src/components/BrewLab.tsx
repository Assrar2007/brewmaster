import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { linkTo } from "../shop/router";
import {
  defaults,
  description,
  footerSummary,
  formula,
  foundationForWorld,
  foundations,
  milkOptions,
  shotOptions,
  signature,
  status,
  summary,
  sweetnessOptions,
  toppingOptions,
  transformLine,
  type Foundation,
  type Recipe,
} from "./brewLabRecipe";
import LabStage, { type Step } from "./BrewLabStage";
import styles from "./BrewLab.module.css";

const MIX_MS = 2800;

/**
 * Fill the whole viewport: scale so the 1440 × 960 design fits, then grow the artboard
 * to the viewport's shape so edge-anchored pieces reach the screen edges.
 */
function useFullScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 1, width: 1440, height: 960 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(width / 1440, height / 960);
      setBox({ scale, width: width / scale, height: height / scale });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, box };
}

function useDesktop() {
  const query = "(min-width: 900px)";
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setDesktop(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return desktop;
}

function OptionRow<T extends string | number>({
  label,
  value,
  current,
  options,
  onChange,
  wide = false,
}: {
  label: string;
  value: string;
  current: T;
  options: Array<{ id: T; label: string }>;
  onChange: (next: T) => void;
  wide?: boolean;
}) {
  return (
    <fieldset className={styles.optionRow}>
      <legend className={styles.optionHead}>
        <span>{label}</span>
        <span className={styles.optionValue}>{value}</span>
      </legend>
      <div className={`${styles.optionButtons} ${wide ? styles.three : ""}`}>
        {options.map((option) => (
          <button key={String(option.id)} type="button" aria-pressed={option.id === current} onClick={() => onChange(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function BrewLab() {
  const desktop = useDesktop();
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);
  // Opens on the world chosen in Section 4 (/brew-lab?world=dark-mocha).
  const [recipe, setRecipe] = useState<Recipe>(() => {
    const world = new URLSearchParams(window.location.search).get("world") ?? "";
    return defaults[foundationForWorld[world] ?? "espresso"];
  });
  const [step, setStep] = useState<Step>("compose");
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [progress, setProgress] = useState(0);
  const energyRef = useRef(0);
  const full = useFullScreen();
  const sig = signature(recipe);
  const f = formula(recipe);
  const productId = foundations.find((item) => item.id === recipe.foundation)!.productId;

  useEffect(() => {
    document.title = "The Brew Lab · BrewMaster";
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      document.title = "BrewMaster — Brew Bold. Live Better.";
    };
  }, []);

  // Mixing completes on its own in MIX_MS; stirring speeds it up (up to ~3.5x).
  useEffect(() => {
    if (step !== "transform") return;
    if (reduced) {
      setStep("reveal");
      return;
    }
    let raf = 0;
    let value = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - prev);
      prev = now;
      value = Math.min(1, value + (dt / MIX_MS) * (1 + energyRef.current * 2.5));
      setProgress(value);
      if (value >= 1) {
        window.setTimeout(() => setStep("reveal"), 250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, reduced]);

  const update = (patch: Partial<Recipe>) => {
    setSaved(false);
    setRecipe((current) => ({ ...current, ...patch }));
  };
  const chooseFoundation = (id: Foundation) => {
    setSaved(false);
    setRecipe(defaults[id]);
  };
  const create = () => {
    setName(sig.name);
    setProgress(0);
    setStep("transform");
  };
  const save = () => {
    const brews = JSON.parse(window.localStorage.getItem("brewmaster.brews.v1") ?? "[]") as unknown[];
    brews.push({ name: name.trim() || sig.name, code: sig.code, recipe, savedAt: new Date().toISOString() });
    window.localStorage.setItem("brewmaster.brews.v1", JSON.stringify(brews));
    setSaved(true);
  };

  const headline = step === "compose" ? "The Brew Lab" : step === "transform" ? "A little coffee. A little alchemy." : "Every detail. Entirely you.";
  const eyebrow = step === "reveal" ? "THE EXPERIMENT IS COMPLETE." : desktop ? "BEYOND THE MULTIVERSE. INTO YOUR HANDS." : "A LITTLE COFFEE. A LITTLE ALCHEMY.";
  const stepLabel = step === "compose" ? "01 / COMPOSE" : step === "transform" ? "02 / TRANSFORM" : "03 / YOUR SIGNATURE";
  const swap = { initial: { opacity: 0, y: reduced ? 0 : 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: reduced ? 0 : -6 }, transition: { duration: reduced ? 0 : 0.35 } };

  const foundationList = (
    <div className={styles.foundations}>
      <p className={styles.label}>01 / CHOOSE YOUR FOUNDATION</p>
      <div className={styles.foundationButtons} role="radiogroup" aria-label="Choose your foundation">
        {foundations.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={recipe.foundation === item.id}
            disabled={step !== "compose"}
            onClick={() => chooseFoundation(item.id)}
          >
            <span className={styles.foundationIndex}>0{index + 1}</span>
            <span className={styles.foundationName}>{item.name}</span>
            <span className={styles.foundationDot} aria-hidden="true" />
          </button>
        ))}
      </div>
      {desktop && (
        <AnimatePresence mode="wait">
          <motion.div key={`${recipe.foundation}-${step}`} className={styles.character} {...swap}>
            <p className={styles.label}>{step === "transform" ? "FORMULA LOCKED" : "THE CHARACTER"}</p>
            <p className={styles.characterLine}>{foundations.find((item) => item.id === recipe.foundation)!.character}</p>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );

  const recipePanel = (
    <div className={styles.panel}>
      {desktop && (
        <div className={styles.panelHead}>
          <span className={styles.label}>02 / MAKE IT YOURS</span>
          <span className={styles.panelTag}>{step === "transform" ? "FORMULA SET" : "CUSTOMIZE"}</span>
        </div>
      )}
      {!desktop && <p className={styles.label}>02 / MAKE IT YOURS</p>}
      <fieldset className={styles.optionsGroup} disabled={step !== "compose"}>
        <OptionRow label="Milk" value={status.milk(recipe)} current={recipe.milk} options={milkOptions} onChange={(milk) => update({ milk })} />
        <OptionRow
          label="Sweetness"
          value={status.sweetness(recipe)}
          current={recipe.sweetness}
          options={sweetnessOptions.map((value) => ({ id: value, label: `${value}%` }))}
          onChange={(sweetness) => update({ sweetness })}
        />
        <OptionRow
          label="Coffee strength"
          value={status.shots(recipe)}
          current={recipe.shots}
          options={shotOptions.map((value) => ({ id: value, label: `${value} shot${value > 1 ? "s" : ""}` }))}
          onChange={(shots) => update({ shots })}
          wide
        />
        <OptionRow label="Toppings" value={status.topping(recipe)} current={recipe.topping} options={toppingOptions} onChange={(topping) => update({ topping })} />
      </fieldset>
      {!desktop && <Formula recipe={recipe} />}
      <button type="button" className={styles.primary} onClick={create} disabled={step !== "compose"}>
        <span>{step === "transform" ? "Mixing your signature…" : "Create My Brew"}</span>
        <span aria-hidden="true">↗</span>
      </button>
      <p className={styles.panelNote}>{step === "transform" ? summary(recipe) : "Every adjustment. A different kind of extraordinary."}</p>
    </div>
  );

  const revealPanel = (
    <motion.div className={styles.reveal} {...swap}>
      <p className={styles.label}>YOUR SIGNATURE / {sig.code}</p>
      <h3 className={styles.signatureName}>{name.trim() || sig.name}</h3>
      <p className={styles.revealText}>{description(recipe)}</p>
      <label className={styles.nameField}>
        <span className={styles.label}>NAME YOUR BREW</span>
        <span className={styles.nameInput}>
          <input value={name} maxLength={28} onChange={(event) => { setName(event.target.value); setSaved(false); }} aria-label="Name your brew" />
          <span aria-hidden="true">EDIT</span>
        </span>
      </label>
      <p className={styles.label}>YOUR FORMULA</p>
      <p className={styles.formulaLine}>{f.line}</p>
      <p className={styles.formulaMeta}>{f.meta}</p>
      {saved ? (
        <a className={styles.primary} href={`/product/${productId}`} onClick={linkTo(`/product/${productId}`)}>
          <span>Saved. Order your {foundations.find((item) => item.id === recipe.foundation)!.name}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ) : (
        <button type="button" className={styles.primary} onClick={save}>
          <span>Save My Brew</span>
          <span aria-hidden="true">↗</span>
        </button>
      )}
      <div className={styles.revealFoot}>
        <button type="button" className={styles.refine} onClick={() => { setStep("compose"); setSaved(false); }}>
          ← Refine my recipe
        </button>
        <span className={styles.tagline}>A RITUAL WORTH KEEPING.</span>
      </div>
    </motion.div>
  );

  const header = (
    <header className={styles.header}>
      <a className={styles.brand} href="/" onClick={linkTo("/")}>BrewMaster</a>
      <span className={styles.headerRight}>
        <a className={styles.backLink} href="/" onClick={linkTo("/")}>← {desktop ? "Back to the multiverse" : "Back"}</a>
        <span className={styles.crumb}>THE BREW LAB {desktop && <><i>/</i> {stepLabel}</>}</span>
      </span>
    </header>
  );

  const intro = (
    <AnimatePresence mode="wait">
      <motion.div key={step} className={styles.intro} {...swap}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 className={step === "compose" ? styles.title : styles.titleLong} aria-label={headline}>
          {headline.split(" ").map((word, index) => (
            <motion.span
              key={`${word}-${index}`}
              className={styles.word}
              aria-hidden="true"
              initial={reduced ? false : { opacity: 0, y: 28, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.15 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}{" "}
            </motion.span>
          ))}
        </h2>
        {step === "reveal" && <p className={styles.sub}>From infinite possibilities to one unmistakable signature.</p>}
        {!desktop && step === "compose" && <p className={styles.sub}>Choose a foundation. Make it unmistakably yours.</p>}
      </motion.div>
    </AnimatePresence>
  );

  const stage = (
    <motion.div
      className={`${styles.stageWrap} ${step === "reveal" ? styles.stageReveal : ""}`}
      layout={!reduced}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      initial={false}
    >
      <LabStage
        recipe={recipe}
        step={step}
        reduced={reduced}
        name={name.trim() || sig.name}
        progress={progress}
        onEnergy={(value) => { energyRef.current = value; }}
      />
    </motion.div>
  );

  if (!desktop) {
    return (
      <section ref={sectionRef} id="the-brew-lab" className={styles.mobileSection} aria-label="The Brew Lab">
        <div className={styles.grain} aria-hidden="true" />
        {header}
        {intro}
        {stage}
        {step === "reveal" ? revealPanel : (
          <>
            {foundationList}
            {recipePanel}
          </>
        )}
        {step === "reveal" && <p className={styles.mobileTagline}>BREW BOLD. LIVE BETTER. MAKE IT YOURS.</p>}
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="the-brew-lab" className={styles.section} aria-label="The Brew Lab">
      <div className={styles.viewport} ref={full.ref}>
        <div className={styles.vignette} aria-hidden="true" />
        <div className={styles.grain} aria-hidden="true" />
        <div
          className={styles.artboard}
          style={{
            width: full.box.width,
            height: full.box.height,
            transform: `scale(${full.box.scale})`,
            "--dy": `${(full.box.height - 960) / 2}px`,
          } as CSSProperties}
        >
          {header}
          {intro}
          <AnimatePresence mode="wait">
            {step === "compose" ? (
              <motion.p key="i1" className={styles.introRight} {...swap}>
                A world of possibility, precisely your way. Choose a foundation. Make it unmistakably yours.
              </motion.p>
            ) : step === "transform" ? (
              <motion.p key="i2" className={styles.introRight} {...swap}>{transformLine(recipe)}</motion.p>
            ) : null}
          </AnimatePresence>

          {step !== "reveal" && foundationList}
          {stage}
          {step === "reveal" ? revealPanel : recipePanel}

          {step !== "reveal" ? (
            <>
              <Formula recipe={recipe} />
              <div className={styles.live}>
                <p className={styles.label}>{step === "transform" ? "02 / TRANSFORMING" : "LIVE FORMULA"}</p>
                <p className={styles.liveLine}>{step === "transform" ? "Becoming yours." : "Made of your choices."}</p>
              </div>
            </>
          ) : (
            <div className={styles.revealFooter}>
              <span><i />BREW BOLD. LIVE BETTER. MAKE IT YOURS.</span>
              <span>{footerSummary(recipe)}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Formula({ recipe }: { recipe: Recipe }) {
  const f = formula(recipe);
  return (
    <div className={styles.formula} aria-live="polite">
      <p className={styles.label}>YOUR FORMULA</p>
      <p className={styles.formulaLine}>{f.line}</p>
      <p className={styles.formulaMeta}>{f.meta}</p>
    </div>
  );
}
