import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatPrice, store } from "../data/store";
import { useCart } from "./cart";
import { QuantityStepper } from "./ShopChrome";
import { navigate } from "./router";
import styles from "./shop.module.css";

export default function CartDrawer() {
  const cart = useCart();
  const reduced = Boolean(useReducedMotion());
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);

  // Escape closes; focus moves into the drawer and back to the opener on close.
  useEffect(() => {
    if (!cart.isOpen) return;
    returnFocus.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && cart.close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [cart.isOpen, cart.close]);

  const goShopping = () => {
    cart.close();
    navigate("/product/classic-espresso");
  };

  return (
    <AnimatePresence>
      {cart.isOpen && (
        <>
          <motion.div
            key="overlay"
            className={styles.overlay}
            onClick={cart.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
          />
          <motion.aside
            key="drawer"
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            initial={reduced ? { opacity: 0 } : { x: "100%" }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.drawerHeader}>
              <h2>Your cart</h2>
              <button ref={closeRef} className={styles.closeButton} type="button" onClick={cart.close} aria-label="Close cart">×</button>
            </div>

            <div className={styles.drawerBody}>
              {cart.lines.length === 0 ? (
                <div className={styles.empty}>
                  <p className={styles.body}>Your cart is empty. Every great day starts with a single cup.</p>
                  <button className={styles.primaryButton} type="button" onClick={goShopping}>Explore the flavours</button>
                </div>
              ) : (
                cart.lines.map((line) => (
                  <div className={styles.line} key={`${line.productId}-${line.optionId}`}>
                    <div className={styles.lineThumb} style={{ background: line.product.palette.background }}>
                      <img src={line.product.image} alt="" />
                    </div>
                    <div>
                      <p className={styles.lineName}>{line.product.name}</p>
                      <p className={styles.lineMeta}>{line.option.label} · {line.option.detail}</p>
                      <div className={styles.lineControls}>
                        <QuantityStepper
                          small
                          label={`${line.product.name} ${line.option.label} quantity`}
                          value={line.quantity}
                          onChange={(next) => cart.setQuantity(line.productId, line.optionId, next)}
                        />
                        <button className={styles.ghostButton} type="button" onClick={() => cart.remove(line.productId, line.optionId)}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className={styles.linePrice}>{formatPrice(line.lineTotal)}</span>
                  </div>
                ))
              )}
            </div>

            {cart.lines.length > 0 && (
              <div className={styles.drawerFooter}>
                <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                <p className={styles.summaryNote}>
                  Delivery and tax are calculated at checkout.
                  {store.shippingMethods[0].freeOver !== null && ` Free standard delivery over ${formatPrice(store.shippingMethods[0].freeOver)}.`}
                </p>
                <button
                  className={styles.primaryButton}
                  type="button"
                  onClick={() => {
                    cart.close();
                    navigate("/checkout");
                  }}
                >
                  Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
