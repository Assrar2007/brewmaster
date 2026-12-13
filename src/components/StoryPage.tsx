import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react";
import { linkTo } from "../shop/router";
import styles from "./StoryPage.module.css";

/** Figma "From Bean to Beyond" motion direction: ease .22,1,.36,1; text 700–900 ms; environment 1200–1800 ms. */
const ease = [0.22, 1, 0.36, 1] as const;
const src = (name: string) => `/story/${name}.webp`;

type Obj = { name: string; x: number; y: number; w: number; h: number; z?: number };

/** Scales a fixed design-width stage (1440 px) to the section width. */
function useStageScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const narrow = window.matchMedia("(max-width: 767px)").matches;
      setMobile(narrow);
      // Mobile shows the right half of the composition (x 720–1440), where the visuals live.
      setScale(el.getBoundingClientRect().width / (narrow ? 720 : 1440) || 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, scale, mobile };
}

function Scene({
  id,
  index,
  height,
  scenery,
  sceneryBox,
  children,
  copy,
  footLeft,
  footRight,
}: {
  id: string;
  index: string;
  height: number;
  scenery?: string;
  sceneryBox?: { x: number; y: number; w: number; h: number };
  children: (inView: boolean, reduced: boolean) => ReactNode;
  copy: (reduced: boolean) => ReactNode;
  footLeft?: string;
  footRight?: string;
}) {
  const reduced = Boolean(useReducedMotion());
  const { ref, scale, mobile } = useStageScale();
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setInView(true), { threshold: 0.25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id={id} className={styles.scene} aria-labelledby={`${id}-title`}>
      <div className={styles.visual} ref={ref} style={{ "--stage-h": `${height * scale}px` } as CSSProperties}>
        <div className={styles.stage} style={{ height, transform: `${mobile ? `translateX(${-720 * scale}px) ` : ""}scale(${scale})` }}>
          {scenery && sceneryBox && (
            <motion.img
              className={styles.scenery}
              src={src(scenery)}
              alt=""
              loading={index === "01" ? "eager" : "lazy"}
              style={{ left: sceneryBox.x, top: sceneryBox.y, width: sceneryBox.w, height: sceneryBox.h }}
              initial={reduced ? false : { opacity: 0, scale: 1.04 }}
              animate={inView ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: reduced ? 0.15 : 1.4, ease }}
            />
          )}
          <div className={styles.veil} />
          {children(inView, reduced)}
        </div>
      </div>
      <div className={styles.copy}>
        <p className={styles.chapter}>
          <span>{index}</span>
          <i />
          {id === "origin" ? "THE ORIGIN" : id === "journey" ? "THE JOURNEY" : id === "transformation" ? "THE TRANSFORMATION" : "OUR PHILOSOPHY"}
        </p>
        {copy(reduced)}
      </div>
      {(footLeft || footRight) && (
        <div className={styles.foot}>
          <span>{footLeft}</span>
          <span>{footRight}</span>
        </div>
      )}
    </section>
  );
}

/** Image cut-out positioned on the 1440 stage; motion supplied per scene. */
function Cut({ obj, initial, animate, transition, style }: { obj: Obj; initial?: TargetAndTransition | false; animate?: TargetAndTransition; transition?: Transition; style?: CSSProperties }) {
  return (
    <motion.img
      className={styles.cut}
      src={src(obj.name)}
      alt=""
      loading="lazy"
      style={{ left: obj.x, top: obj.y, width: obj.w, height: obj.h, zIndex: obj.z ?? 3, ...style }}
      initial={initial}
      animate={animate}
      transition={transition}
    />
  );
}

const reveal = (reduced: boolean, inView = true, delay = 0) => ({
  initial: reduced ? false : { opacity: 0, y: 16 },
  animate: inView ? { opacity: 1, y: 0 } : undefined,
  transition: { duration: reduced ? 0.15 : 0.8, delay: reduced ? 0 : delay, ease },
});

// Left column: Quality, Craftsmanship. Right column: Creativity, Experience (Figma layout).
const values = [
  { title: "Quality", text: "Exceptional at the source. Uncompromising in the cup.", icon: "M12 3 4 9l8 12 8-12-8-6Zm0 0v18M4 9h16" },
  { title: "Craftsmanship", text: "Thoughtful details. Mastery in every small moment.", icon: "M8 20c-1-2-1.5-4-1.5-7a5.5 5.5 0 0 1 11 0c0 2-.3 3.5-.8 5M9.5 13a2.5 2.5 0 0 1 5 0c0 2.5-.5 5-1.5 7M12 13v4" },
  { title: "Creativity", text: "A curious spirit. A world of new possibilities.", icon: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 11 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z" },
  { title: "Experience", text: "Not just a coffee. A feeling you carry with you.", icon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M5.6 18.4 7 17m10-10 1.4-1.4" },
];

export default function StoryPage() {
  useEffect(() => {
    document.title = "The BrewMaster Story · From Bean to Beyond";
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      document.title = "BrewMaster — Brew Bold. Live Better.";
    };
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.logo} href="/" onClick={linkTo("/")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.5c-4.8-1.3-10 2.6-11.4 8-1.3 5 1.8 8.8 6 9 4.6.2 9.4-3.8 10.4-8.7.9-4.2-1.4-7.4-5-8.3Z M15 4c-3 3-2 6-4.5 9S6 17 5.5 19" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          BrewMaster
        </a>
        <span className={styles.tagline}>A BREWMASTER FILM <i>/</i> EST. IN EVERYDAY MOMENTS</span>
      </header>

      <main>
        {/* ---------- 01 Origin ---------- */}
        <Scene
          id="origin"
          index="01"
          height={1000}
          scenery="plantation"
          sceneryBox={{ x: 0, y: 0, w: 1440, h: 1000 }}
          footLeft="ROOTED IN THE EXTRAORDINARY"
          copy={(reduced) => (
            <>
              <motion.p className={styles.overline} {...reveal(reduced, true, 0.2)}>The BrewMaster Story — From Bean to Beyond</motion.p>
              <motion.h1 id="origin-title" className={styles.title} {...reveal(reduced, true, 0.35)}>Every Great Story Begins with a Bean.</motion.h1>
              <motion.p className={styles.body} {...reveal(reduced, true, 0.5)}>
                Before the first sip, there is a place. A little patience. And the promise of something extraordinary.
              </motion.p>
            </>
          )}
        >
          {(inView, reduced) => (
            <>
              <span className={styles.halo} style={{ left: 930, top: 120, width: 330, height: 330 }} />
              <Cut
                obj={{ name: "origin-bean", x: 912, y: 65, w: 359, h: 395, z: 4 }}
                initial={reduced ? false : { opacity: 0, rotate: -12, scale: 0.94 }}
                animate={inView ? (reduced ? { opacity: 1 } : { opacity: 1, rotate: 0, scale: 1, y: [0, -8, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { opacity: { duration: 0.9 }, rotate: { duration: 0.9, ease }, scale: { duration: 0.9, ease }, y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 } }}
              />
              <Cut
                obj={{ name: "leaf-drift", x: 1244, y: 357, w: 169, h: 330, z: 5 }}
                initial={reduced ? false : { opacity: 0, x: 20 }}
                animate={inView ? (reduced ? { opacity: 1 } : { opacity: 1, x: [0, -20, 0], rotate: [0, -4, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { opacity: { duration: 1.2, delay: 0.6 }, x: { duration: 7, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 7, repeat: Infinity, ease: "easeInOut" } }}
              />
              <Cut
                obj={{ name: "leaf-front", x: -48, y: 736, w: 186, h: 198, z: 5 }}
                initial={reduced ? false : { opacity: 0, x: -20 }}
                animate={inView ? (reduced ? { opacity: 1 } : { opacity: 1, x: [0, 20, 0], rotate: [0, 6, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { opacity: { duration: 1.2, delay: 0.8 }, x: { duration: 8, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 8, repeat: Infinity, ease: "easeInOut" } }}
              />
            </>
          )}
        </Scene>

        {/* ---------- 02 Journey ---------- */}
        <Scene
          id="journey"
          index="02"
          height={950}
          scenery="roaster"
          sceneryBox={{ x: 0, y: 25, w: 1440, h: 900 }}
          footLeft="FIRE REVEALS WHAT NATURE BEGAN."
          footRight="02 / 04"
          copy={(reduced) => (
            <>
              <motion.h2 id="journey-title" className={styles.title} {...reveal(reduced, true, 0.1)}>Crafted with Passion. Perfected with Purpose.</motion.h2>
              <motion.p className={styles.body} {...reveal(reduced, true, 0.26)}>
                From cherry to ember, every step is an act of care. We follow the bean, coaxing out the character that makes it unmistakably ours.
              </motion.p>
              <motion.div className={styles.pair} {...reveal(reduced, true, 0.42)}>
                <div><span>THE PROCESS</span><strong>Slowly roasted.</strong></div>
                <div><span>THE INTENTION</span><em>Never ordinary.</em></div>
              </motion.div>
            </>
          )}
        >
          {(inView, reduced) => (
            <>
              <Cut
                obj={{ name: "smoke", x: 640, y: 150, w: 520, h: 610, z: 3 }}
                initial={reduced ? false : { opacity: 0 }}
                animate={inView ? (reduced ? { opacity: 0.6 } : { opacity: [0.35, 0.7, 0.35], x: [0, -24, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { duration: 9, repeat: Infinity, ease: "easeInOut" }}
              />
              <Cut
                obj={{ name: "cherries", x: 799, y: 72, w: 306, h: 326, z: 5 }}
                initial={reduced ? false : { opacity: 0, x: 20 }}
                animate={inView ? (reduced ? { opacity: 1 } : { opacity: 1, x: [0, -20, 0], rotate: [0, 6, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { opacity: { duration: 1 }, x: { duration: 7.5, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 7.5, repeat: Infinity, ease: "easeInOut" } }}
              />
              <Cut
                obj={{ name: "bean-travel", x: 1050, y: 467, w: 217, h: 236, z: 5 }}
                initial={reduced ? false : { opacity: 0, x: -64 }}
                animate={inView ? { opacity: 1, x: 0 } : undefined}
                transition={{ duration: reduced ? 0.15 : 1.6, ease }}
              />
              <Cut
                obj={{ name: "bean-front", x: 703, y: 618, w: 234, h: 245, z: 6 }}
                initial={reduced ? false : { opacity: 0, rotate: -12 }}
                animate={inView ? (reduced ? { opacity: 1 } : { opacity: 1, rotate: [0, 12, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { opacity: { duration: 1, delay: 0.3 }, rotate: { duration: 9, repeat: Infinity, ease: "easeInOut" } }}
              />
            </>
          )}
        </Scene>

        {/* ---------- 03 Transformation ---------- */}
        <Scene
          id="transformation"
          index="03"
          height={950}
          scenery="extraction"
          sceneryBox={{ x: 550, y: -15, w: 890, h: 980 }}
          footLeft="BEAN. WATER. A LITTLE EVERYDAY ALCHEMY."
          footRight="03 / 04"
          copy={(reduced) => (
            <>
              <motion.h2 id="transformation-title" className={styles.title} {...reveal(reduced, true, 0.1)}>A moment. Made extraordinary.</motion.h2>
              <motion.p className={styles.body} {...reveal(reduced, true, 0.26)}>
                The grind awakens the aroma. Water draws out the soul. And a golden stream becomes your favourite part of the day.
              </motion.p>
              <div className={styles.studies}>
                {(["grind", "extract", "pour"] as const).map((name, i) => (
                  <motion.figure key={name} {...reveal(reduced, true, 0.45 + i * 0.18)}>
                    <img src={src(name)} alt={`${name} step`} loading="lazy" />
                    <figcaption>0{i + 1} / {name.toUpperCase()}</figcaption>
                  </motion.figure>
                ))}
              </div>
              <motion.p className={styles.signoff} {...reveal(reduced, true, 1)}>Nothing added. Everything revealed.</motion.p>
            </>
          )}
        >
          {(inView, reduced) => (
            <>
              <Cut
                obj={{ name: "steam-a", x: 988, y: 250, w: 200, h: 250, z: 4 }}
                initial={reduced ? false : { opacity: 0 }}
                animate={inView ? (reduced ? { opacity: 0.8 } : { opacity: [0.4, 0.9, 0.4], y: [0, -14, 0] }) : undefined}
                transition={reduced ? { duration: 0.15 } : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
              />
              <Cut
                obj={{ name: "cup-a", x: 928, y: 335, w: 320, h: 500, z: 5 }}
                initial={reduced ? false : { opacity: 0, y: 32 }}
                animate={inView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: reduced ? 0.15 : 1.2, delay: reduced ? 0 : 0.4, ease }}
              />
              <Cut
                obj={{ name: "splash", x: 720, y: 560, w: 690, h: 340, z: 6 }}
                initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                animate={inView ? { opacity: 1, scale: 1 } : undefined}
                transition={{ duration: reduced ? 0.15 : 1.2, delay: reduced ? 0 : 0.6, ease }}
              />
            </>
          )}
        </Scene>

        {/* ---------- 04 Philosophy ---------- */}
        <section id="philosophy" className={styles.philosophy} aria-labelledby="philosophy-title">
          <PhilosophyContent />
        </section>
      </main>

      <footer className={styles.footer}>
        <span>THE END IS JUST THE BEGINNING.</span>
        <span>BREWMASTER</span>
      </footer>
    </div>
  );
}

function PhilosophyContent() {
  const reduced = Boolean(useReducedMotion());
  const motionIn = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: reduced ? 0.15 : 0.8, delay: reduced ? 0 : delay, ease },
  });
  return (
    <>
      <p className={styles.chapter}><span>04</span><i />OUR PHILOSOPHY</p>
      <motion.p className={styles.philoLead} {...motionIn(0)}>More than what’s in the cup.</motion.p>
      <div className={styles.philoGrid}>
        <div className={styles.values}>
          {values.slice(0, 2).map((value, i) => (
            <motion.div key={value.title} className={styles.value} {...motionIn(0.2 + i * 0.16)}>
              <span className={styles.icon}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={value.icon} /></svg></span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </motion.div>
          ))}
        </div>
        <div className={styles.cupStage}>
          <span className={styles.spotlight} />
          <motion.span
            className={styles.orbit}
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          />
          <motion.img
            className={styles.philoSteam}
            src={src("steam-b")}
            alt=""
            loading="lazy"
            animate={reduced ? undefined : { opacity: [0.35, 0.8, 0.35], y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.img
            className={styles.philoCup}
            src={src("cup-b")}
            alt="The BrewMaster cup"
            loading="lazy"
            animate={reduced ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className={styles.cupShadow} />
        </div>
        <div className={styles.values}>
          {values.slice(2).map((value, i) => (
            <motion.div key={value.title} className={styles.value} {...motionIn(0.52 + i * 0.16)}>
              <span className={styles.icon}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={value.icon} /></svg></span>
              <h3>{value.title}</h3>
              <p>{value.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <motion.h2 id="philosophy-title" className={styles.finale} {...motionIn(0.2)}>BrewMaster — Crafted for Better Days.</motion.h2>
      <motion.div className={styles.actions} {...motionIn(0.35)}>
        <a className={styles.gold} href="/vault" onClick={linkTo("/vault")}><span>Explore Coffee</span><span aria-hidden="true">↗</span></a>
        <a className={styles.outline} href="/brew-lab" onClick={linkTo("/brew-lab")}><span>Enter the Brew Lab</span><span aria-hidden="true">↗</span></a>
      </motion.div>
    </>
  );
}
