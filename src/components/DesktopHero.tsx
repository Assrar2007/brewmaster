import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import type { MotionProps } from "motion/react";
import styles from "./DesktopHero.module.css";
import { useScaledCanvas } from "../hooks/useScaledCanvas";
import {
  desktopBackgroundMotion,
  desktopCupMotions,
  desktopEntrances,
  desktopHeadline,
  desktopShadowMotions,
  desktopSubheadline,
} from "../animations";
import { useCart } from "../shop/cart";
import { linkTo } from "../shop/router";
import backgroundUrl from "../assets/figma/desktop/environment.png";
import artworkUrl from "../assets/figma/desktop/original-artwork-pixels.png";
import espressoShadow from "../assets/figma/desktop/shadows/classic-espresso.svg";
import vanillaShadow from "../assets/figma/desktop/shadows/vanilla-latte.svg";
import mochaShadow from "../assets/figma/desktop/shadows/dark-mocha.svg";
import hazelnutShadow from "../assets/figma/desktop/shadows/hazelnut-blend.svg";
import beanIcon from "../assets/figma/desktop/icons/bean.svg";
import searchIcon from "../assets/figma/desktop/icons/search.svg";
import bagIcon from "../assets/figma/desktop/icons/shopping-bag.svg";
import primaryArrow from "../assets/figma/desktop/icons/arrow-up-right-primary.svg";
import secondaryArrow from "../assets/figma/desktop/icons/arrow-up-right-secondary.svg";

type Point = { left: number; top: number; width: number; height: number };
type CupSpec = {
  name: string;
  position: Point;
  artworkOffset: { left: number; top: number };
  maskClass: string;
  shadow: string;
  shadowPosition: Point;
  shadowInset: string;
  motion: typeof desktopCupMotions.espresso;
  shadowMotion: typeof desktopShadowMotions.espresso;
};

const cups: CupSpec[] = [
  {
    name: "Classic Espresso",
    position: { left: 32.3273, top: 218.0659, width: 381.6153, height: 507.864 },
    artworkOffset: { left: -111.9022, top: -218.0659 },
    maskClass: styles.espressoMask,
    shadow: espressoShadow,
    shadowPosition: { left: 148, top: 770, width: 208, height: 16 },
    shadowInset: "-81.25% -6.25%",
    motion: desktopCupMotions.espresso,
    shadowMotion: desktopShadowMotions.espresso,
  },
  {
    name: "Vanilla Latte",
    position: { left: 342.2104, top: 165.4623, width: 367.2689, height: 560.4676 },
    artworkOffset: { left: -421.7853, top: -165.4623 },
    maskClass: styles.vanillaMask,
    shadow: vanillaShadow,
    shadowPosition: { left: 439, top: 785, width: 216, height: 16 },
    shadowInset: "-81.25% -6.02%",
    motion: desktopCupMotions.vanilla,
    shadowMotion: desktopShadowMotions.vanilla,
  },
  {
    name: "Dark Mocha",
    position: { left: 720.9564, top: 211.3709, width: 388.3103, height: 548.9904 },
    artworkOffset: { left: -800.5314, top: -211.3709 },
    maskClass: styles.mochaMask,
    shadow: mochaShadow,
    shadowPosition: { left: 790, top: 829, width: 218, height: 16 },
    shadowInset: "-81.25% -5.96%",
    motion: desktopCupMotions.mocha,
    shadowMotion: desktopShadowMotions.mocha,
  },
  {
    name: "Hazelnut Blend",
    position: { left: 1054.7502, top: 294.5802, width: 356.7481, height: 503.0818 },
    artworkOffset: { left: -1134.3252, top: -294.5802 },
    maskClass: styles.hazelnutMask,
    shadow: hazelnutShadow,
    shadowPosition: { left: 1116, top: 855, width: 202, height: 15 },
    shadowInset: "-86.67% -6.44%",
    motion: desktopCupMotions.hazelnut,
    shadowMotion: desktopShadowMotions.hazelnut,
  },
];

const finalBackground = { opacity: 1, scaleX: 1, scaleY: 1, x: 0, y: 0 };
const finalCup = { opacity: 1, rotate: 0, scaleX: 1, scaleY: 1, x: 0, y: 0 };
const finalShadow = { opacity: 0.09, scaleX: 1, scaleY: 1 };
const bobTransform: NonNullable<MotionProps["transformTemplate"]> = ({
  x = 0,
  y = 0,
  rotate = 0,
  scaleX = 1,
  scaleY = 1,
}) =>
  `translate(${String(x)}, ${String(y)}) translate(50%, 50%) rotate(${String(rotate)}) scale(${String(scaleX)}, ${String(scaleY)}) translate(-50%, -50%)`;

function timedWordLine(
  text: string,
  timing: { duration: number; delay: number; wordStep: number; wordDuration: number },
  className: string,
  reduceMotion: boolean,
) {
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, index) => {
        const start = (timing.delay + index * timing.wordStep) / (timing.duration * 1000);
        const end = (timing.delay + index * timing.wordStep + timing.wordDuration) / (timing.duration * 1000);
        return (
          <motion.span
            className={styles.headlineWord}
            key={word}
            aria-hidden="true"
            initial={{ opacity: 0, y: 16 }}
            animate={reduceMotion ? { opacity: 1, y: 0 } : { opacity: [0, 0, 1, 1], y: [16, 16, 0, 0] }}
            transition={reduceMotion ? undefined : {
              duration: timing.duration,
              times: [0, start, end, 1],
              ease: ["easeOut", "easeOut", "linear"],
            }}
          >
            {word}
          </motion.span>
        );
      })}
    </h1>
  );
}

function DesktopCup({ cup, reduceMotion }: { cup: CupSpec; reduceMotion: boolean }) {
  const position = cup.position as CSSProperties;
  const shadowPosition = cup.shadowPosition as CSSProperties;
  return (
    <>
      <motion.div
        aria-hidden="true"
        className={styles.shadow}
        style={shadowPosition}
        initial={reduceMotion ? finalShadow : cup.shadowMotion.initial}
        animate={reduceMotion ? finalShadow : cup.shadowMotion.animate}
        transition={reduceMotion ? undefined : cup.shadowMotion.transition}
      >
        <span className={styles.shadowImageFrame} style={{ inset: cup.shadowInset }}>
          <img src={cup.shadow} alt="" />
        </span>
      </motion.div>
      <motion.div
        aria-hidden="true"
        className={styles.cup}
        style={{ ...position, transformOrigin: "0 0" }}
        transformTemplate={bobTransform}
        initial={reduceMotion ? finalCup : cup.motion.initial}
        animate={reduceMotion ? finalCup : cup.motion.animate}
        transition={reduceMotion ? undefined : cup.motion.transition}
      >
        <motion.div
          className={styles.cupFloat}
          initial={reduceMotion ? undefined : cup.motion.float.initial}
          animate={reduceMotion ? undefined : cup.motion.float.animate}
          transition={reduceMotion ? undefined : cup.motion.float.transition}
        >
          <div
            className={`${styles.cupMask} ${cup.maskClass}`}
          >
            <img className={styles.originalPixels} style={cup.artworkOffset} src={artworkUrl} alt="" draggable={false} />
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

function icon(src: string, label: string, className: string) {
  return <img className={className} src={src} alt="" aria-hidden="true" draggable={false} data-icon={label} />;
}

export default function DesktopHero() {
  const reduceMotion = Boolean(useReducedMotion());
  const cart = useCart();
  const { viewportRef, stageStyle } = useScaledCanvas(1440, 900);
  return (
    <section className={styles.viewport} ref={viewportRef} aria-label="BrewMaster desktop home hero">
      <motion.div
        className={styles.environment}
        initial={reduceMotion ? finalBackground : desktopBackgroundMotion.initial}
        animate={reduceMotion ? finalBackground : desktopBackgroundMotion.animate}
        transition={reduceMotion ? undefined : desktopBackgroundMotion.transition}
        aria-hidden="true"
      >
        <img src={backgroundUrl} alt="" draggable={false} />
      </motion.div>

      <div className={styles.stage} style={stageStyle}>
        <div className={styles.heroArtboard}>
          {cups.map((cup) => <DesktopCup key={cup.name} cup={cup} reduceMotion={reduceMotion} />)}

          <motion.header
            className={styles.navigation}
            initial={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.navigation.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.navigation.animate}
            transition={reduceMotion ? undefined : desktopEntrances.navigation.transition}
          >
            <a className={styles.brand} href="#home" aria-label="BrewMaster home">
              {icon(beanIcon, "bean", styles.brandIcon)}
              <span>BrewMaster</span>
            </a>
            <nav className={styles.menu} aria-label="Primary navigation">
              <a className={styles.activeLink} href="#home">Home</a>
              <a href="#flavours">Flavours</a>
              <a href="/vault" onClick={linkTo("/vault")}>Collections</a>
              <a href="/story" onClick={linkTo("/story")}>About</a>
              <a href="#contact">Contact</a>
            </nav>
            <div className={styles.navActions}>
              <button className={styles.iconButton} type="button" aria-label="Search">
                {icon(searchIcon, "search", styles.navIcon)}
              </button>
              <button className={styles.iconButton} type="button" aria-label={`Open cart, ${cart.itemCount} items`} onClick={cart.open}>
                {icon(bagIcon, "shopping bag", styles.navIcon)}
                {cart.itemCount > 0 && <span className={styles.bagBadge} aria-hidden="true">{cart.itemCount}</span>}
              </button>
              <a className={styles.orderButton} href="/vault" onClick={linkTo("/vault")}>Order Now</a>
            </div>
          </motion.header>

          <div className={styles.headlineGroup}>
            {timedWordLine("Brew Bold.", desktopHeadline, styles.headline, reduceMotion)}
            {timedWordLine("Live Better.", desktopSubheadline, styles.subheadline, reduceMotion)}
          </div>

          <motion.p
            className={styles.description}
            initial={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.description.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.description.animate}
            transition={reduceMotion ? undefined : desktopEntrances.description.transition}
          >
            Four signature flavours. One extraordinary daily ritual.
          </motion.p>

          <div className={styles.heroActions}>
            <motion.a
              href="#flavours"
              className={styles.primaryAction}
              initial={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.primary.initial}
              animate={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.primary.animate}
              transition={reduceMotion ? undefined : desktopEntrances.primary.transition}
            >
              <span>Explore Coffee</span>{icon(primaryArrow, "explore coffee", styles.arrowIcon)}
            </motion.a>
            <motion.a
              href="/story" onClick={linkTo("/story")}
              className={styles.secondaryAction}
              initial={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.secondary.initial}
              animate={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.secondary.animate}
              transition={reduceMotion ? undefined : desktopEntrances.secondary.transition}
            >
              <span>Discover More</span>{icon(secondaryArrow, "discover more", styles.arrowIcon)}
            </motion.a>
          </div>

          <motion.div
            className={styles.brandDetails}
            initial={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.brandDetails.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : desktopEntrances.brandDetails.animate}
            transition={reduceMotion ? undefined : desktopEntrances.brandDetails.transition}
          >
            <div className={styles.collectionStat}>
              <span className={styles.statValue}>04</span>
              <span className={styles.statLabel}>SIGNATURE FLAVOURS</span>
            </div>
            <span className={styles.statDivider} aria-hidden="true" />
            <div className={styles.philosophy}>
              <span className={styles.philosophyValue}>Your daily ritual</span>
              <span className={styles.statLabel}>ANY MOMENT. MADE BETTER.</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
