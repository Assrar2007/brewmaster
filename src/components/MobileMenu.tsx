import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { linkTo } from "../shop/router";
import styles from "./MobileMenu.module.css";

const sections = [
  { label: "Flavours", href: "#flavours" },
  { label: "The Art of Brewing", href: "#the-art-of-brewing" },
  { label: "The Coffee Multiverse", href: "#the-coffee-multiverse" },
];

/** Mobile navigation sheet, rendered at page level so the scaled hero canvas never clips it. */
export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduced = Boolean(useReducedMotion());
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.sheet}
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
          transition={{ duration: reduced ? 0.15 : 0.32, ease: "easeOut" }}
        >
          <div className={styles.top}>
            <span className={styles.brand}>BrewMaster</span>
            <button type="button" className={styles.close} onClick={onClose} aria-label="Close menu">×</button>
          </div>
          <nav aria-label="Main">
            <a className={styles.primary} href="/vault" onClick={(e) => { onClose(); linkTo("/vault")(e); }}>
              The Coffee Vault <span>Shop the four originals ↗</span>
            </a>
            <a className={styles.primary} href="/brew-lab" onClick={(e) => { onClose(); linkTo("/brew-lab")(e); }}>
              The Brew Lab <span>Make it yours ↗</span>
            </a>
            <a className={styles.primary} href="/story" onClick={(e) => { onClose(); linkTo("/story")(e); }}>
              Our Story <span>From bean to beyond ↗</span>
            </a>
            {sections.map((item) => (
              <a key={item.href} className={styles.secondary} href={item.href} onClick={onClose}>{item.label}</a>
            ))}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
