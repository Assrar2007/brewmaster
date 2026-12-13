import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatPrice, shippingCost, store } from "../data/store";
import { useCart } from "./cart";
import { navigate } from "./router";
import styles from "./vault.module.css";

function useMobile() {
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** "Your bag": floating panel on desktop, bottom sheet on mobile (Figma: 320 ms ease-out, focus trapped). */
export default function CartDrawer() {
  const cart = useCart();
  const reduced = Boolean(useReducedMotion());
  const mobile = useMobile();
  const panelRef = useRef<HTMLElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const delivery = shippingCost("standard", cart.subtotal);
  const remaining = Math.max(0, store.freeDeliveryOver - cart.subtotal);
  const total = cart.subtotal + (cart.lines.length ? delivery : 0);

  useEffect(() => {
    if (!cart.isOpen) return;
    returnFocus.current = document.activeElement;
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") cart.close();
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [cart.isOpen, cart.close]);

  const motionIn = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : mobile
      ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } }
      : { initial: { opacity: 0, x: 24, scale: 0.98 }, animate: { opacity: 1, x: 0, scale: 1 }, exit: { opacity: 0, x: 24, scale: 0.98 } };

  return (
    <AnimatePresence>
      {cart.isOpen && (
        <>
          <motion.div
            key="scrim"
            className={styles.scrim}
            onClick={cart.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : 0.32 }}
          />
          <motion.aside
            key="bag"
            ref={panelRef}
            className={styles.bagPanel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bag-title"
            {...motionIn}
            transition={{ duration: reduced ? 0.15 : 0.32, ease: "easeOut" }}
          >
            <div className={styles.bagHead}>
              <h2 id="bag-title">
                Your bag <sup>({cart.itemCount})</sup>
              </h2>
              <button type="button" className={styles.close} onClick={cart.close} aria-label="Close bag">×</button>
            </div>

            {cart.lines.length === 0 ? (
              <div className={styles.bagEmpty}>
                <p>Your bag is empty. Four originals are waiting in the Vault.</p>
                <button type="button" className={styles.gold} onClick={() => { cart.close(); navigate("/vault"); }}>
                  <span>Explore the Vault</span><span aria-hidden="true">↗</span>
                </button>
              </div>
            ) : (
              <>
                <p className={styles.freeLine} aria-live="polite">
                  {remaining > 0 ? `You're ${formatPrice(remaining)} away from free delivery.` : "Your delivery is on us."}
                </p>
                <div className={styles.freeTrack}>
                  <motion.span
                    initial={false}
                    animate={{ scaleX: Math.min(1, cart.subtotal / store.freeDeliveryOver) }}
                    transition={{ duration: reduced ? 0 : 0.5, ease: "easeOut" }}
                  />
                </div>

                <div className={styles.bagLines}>
                  {cart.lines.map((line) => (
                    <div className={styles.bagLine} key={`${line.productId}-${line.optionId}`}>
                      <div className={styles.thumb}><img src={line.product.image} alt="" /></div>
                      <div>
                        <p className={styles.lineName}>{line.product.name.replace("Classic ", "")}</p>
                        <p className={styles.lineMeta}>{line.option.detail} · {formatPrice(line.option.price)} / cup</p>
                        <div className={`${styles.stepper} ${styles.stepperSmall}`} role="group" aria-label={`${line.product.name} quantity`}>
                          <button type="button" onClick={() => cart.setQuantity(line.productId, line.optionId, line.quantity - 1)} disabled={line.quantity <= 1} aria-label="Decrease quantity">−</button>
                          <output aria-live="polite">{line.quantity}</output>
                          <button type="button" onClick={() => cart.setQuantity(line.productId, line.optionId, line.quantity + 1)} aria-label="Increase quantity">+</button>
                        </div>
                      </div>
                      <div className={styles.lineRight}>
                        <span>{formatPrice(line.lineTotal)}</span>
                        <button type="button" className={styles.link} onClick={() => cart.remove(line.productId, line.optionId)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.totals}>
                  <div><span>Subtotal · {cart.itemCount} cup{cart.itemCount === 1 ? "" : "s"}</span><span>{formatPrice(cart.subtotal)}</span></div>
                  <div><span>Standard delivery</span><span>{delivery === 0 ? "Free" : formatPrice(delivery)}</span></div>
                  <p className={styles.taxNote}>{store.taxLabel}</p>
                  <div className={styles.grand}><span>Total</span><span><small>USD</small> {formatPrice(total)}</span></div>
                </div>
                <button type="button" className={styles.gold} onClick={() => { cart.close(); navigate("/checkout"); }}>
                  <span>Continue to checkout</span><span aria-hidden="true">↗</span>
                </button>
                <button type="button" className={styles.continueLink} onClick={() => { cart.close(); navigate("/vault"); }}>
                  Continue exploring the Vault
                </button>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
