import { motion, useReducedMotion } from "motion/react";
import styles from "./MobileHero.module.css";
import { useScaledCanvas } from "../hooks/useScaledCanvas";
import {
  mobileArtworkMotion,
  mobileEntrances,
  mobileHeadline,
  mobileSubheadline,
} from "../animations";
import { useCart } from "../shop/cart";
import { linkTo } from "../shop/router";
import MobileMenu from "./MobileMenu";
import { useState } from "react";
import heroArtwork from "../assets/figma/mobile/four-cup-hero.png";
import beanIcon from "../assets/figma/mobile/icons/bean.svg";
import searchIcon from "../assets/figma/mobile/icons/search.svg";
import bagIcon from "../assets/figma/mobile/icons/shopping-bag.svg";
import menuIcon from "../assets/figma/mobile/icons/menu.svg";
import primaryArrow from "../assets/figma/mobile/icons/arrow-up-right-primary.svg";
import secondaryArrow from "../assets/figma/mobile/icons/arrow-up-right-secondary.svg";

const finalArtwork = { opacity: 1, scaleX: 1, scaleY: 1, x: 0, y: 0 };

function timedWordLine(
  text: string,
  timing: { duration: number; delay: number; wordStep: number; wordDuration: number },
  className: string,
  reduceMotion: boolean,
) {
  return (
    <h1 className={className} aria-label={text}>
      {text.split(" ").map((word, index) => {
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

function icon(src: string, className: string) {
  return <img className={className} src={src} alt="" aria-hidden="true" draggable={false} />;
}

export default function MobileHero() {
  const cart = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = Boolean(useReducedMotion());
  const { viewportRef, stageStyle } = useScaledCanvas(390, 844);
  return (
    <section className={styles.viewport} ref={viewportRef} aria-label="BrewMaster mobile home hero">
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={styles.stage} style={stageStyle}>
        <div className={styles.heroArtboard}>
          <motion.img
            className={styles.originalArtwork}
            src={heroArtwork}
            alt="Four BrewMaster coffee cups in the original cinematic coffee scene"
            draggable={false}
            initial={reduceMotion ? finalArtwork : mobileArtworkMotion.initial}
            animate={reduceMotion ? finalArtwork : mobileArtworkMotion.animate}
            transition={reduceMotion ? undefined : mobileArtworkMotion.transition}
          />
          <div className={styles.upperBlend} aria-hidden="true" />
          <div className={styles.lowerBlend} aria-hidden="true" />

          <motion.header
            className={styles.navigation}
            initial={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.navigation.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.navigation.animate}
            transition={reduceMotion ? undefined : mobileEntrances.navigation.transition}
          >
            <a className={styles.brand} href="#home" aria-label="BrewMaster home">
              {icon(beanIcon, styles.brandIcon)}
              <span>BrewMaster</span>
            </a>
            <div className={styles.navActions}>
              <button className={styles.iconButton} type="button" aria-label="Search">{icon(searchIcon, styles.navIcon)}</button>
              <button className={styles.iconButton} type="button" aria-label={`Open cart, ${cart.itemCount} items`} onClick={cart.open}>{icon(bagIcon, styles.navIcon)}{cart.itemCount > 0 && <span className={styles.bagBadge} aria-hidden="true">{cart.itemCount}</span>}</button>
              <button className={styles.menuButton} type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>{icon(menuIcon, styles.menuIcon)}</button>
            </div>
          </motion.header>

          <div className={styles.headlineGroup}>
            {timedWordLine("Brew Bold.", mobileHeadline, styles.headline, reduceMotion)}
            {timedWordLine("Live Better.", mobileSubheadline, styles.subheadline, reduceMotion)}
          </div>

          <motion.p
            className={styles.description}
            initial={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.description.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.description.animate}
            transition={reduceMotion ? undefined : mobileEntrances.description.transition}
          >
            Four signature flavours.<br />One extraordinary daily ritual.
          </motion.p>

          <div className={styles.heroActions}>
            <motion.a
              className={styles.primaryAction}
              href="#flavours"
              initial={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.primary.initial}
              animate={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.primary.animate}
              transition={reduceMotion ? undefined : mobileEntrances.primary.transition}
            >
              <span>Explore Coffee</span>{icon(primaryArrow, styles.arrowIcon)}
            </motion.a>
            <motion.a
              className={styles.secondaryAction}
              href="/story" onClick={linkTo("/story")}
              initial={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.secondary.initial}
              animate={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.secondary.animate}
              transition={reduceMotion ? undefined : mobileEntrances.secondary.transition}
            >
              <span>Discover More</span>{icon(secondaryArrow, styles.arrowIcon)}
            </motion.a>
          </div>

          <motion.div
            className={styles.brandDetails}
            initial={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.brandDetails.initial}
            animate={reduceMotion ? { opacity: 1, y: 0 } : mobileEntrances.brandDetails.animate}
            transition={reduceMotion ? undefined : mobileEntrances.brandDetails.transition}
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
