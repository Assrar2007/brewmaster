import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { products, type Product } from "../data/products";
import { formatPrice, store } from "../data/store";
import { useCart } from "./cart";
import { QuantityStepper, ShopPage, paletteStyle } from "./ShopChrome";
import { linkTo } from "./router";
import styles from "./shop.module.css";

export default function ProductPage({ product }: { product: Product }) {
  const cart = useCart();
  const reduced = Boolean(useReducedMotion());
  const [optionId, setOptionId] = useState(product.options[1]?.id ?? product.options[0].id);
  const [quantity, setQuantity] = useState(1);
  const option = product.options.find((item) => item.id === optionId) ?? product.options[0];

  useEffect(() => {
    document.title = `${product.name} · BrewMaster`;
    setQuantity(1);
    return () => {
      document.title = "BrewMaster — Brew Bold. Live Better.";
    };
  }, [product]);

  return (
    <ShopPage style={paletteStyle(product)}>
      <div className={styles.product}>
        <div className={styles.stage} aria-hidden="true">
          <motion.div
            className={styles.halo}
            animate={reduced ? undefined : { scale: [0.97, 1.03, 0.97], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className={styles.cupShadow} />
          <AnimatePresence mode="wait">
            <motion.img
              key={product.id}
              className={styles.cupImage}
              src={product.image}
              alt=""
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -40, rotate: -8, scale: 0.94 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: [0, -12, 0], rotate: [-2, 1, -2], scale: 1 }}
              exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.25 } }}
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      opacity: { duration: 0.5 },
                      scale: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                      y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                    }
              }
            />
          </AnimatePresence>
        </div>

        <div>
          <p className={styles.eyebrow}>{product.cupLabel}</p>
          <h1 className={styles.title}>{product.name}</h1>
          <p className={styles.subtitle}>{product.headline}</p>
          <p className={styles.body}>{product.description}</p>
          <ul className={styles.notes} aria-label="Tasting notes">
            {product.tastingNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>

          <div className={styles.fieldset}>
            <div className={styles.legend}>Flavour</div>
            <nav className={styles.flavours} aria-label="Choose a flavour">
              {products.map((item) => (
                <a
                  key={item.id}
                  className={styles.flavourChoice}
                  href={`/product/${item.id}`}
                  onClick={linkTo(`/product/${item.id}`)}
                  aria-current={item.id === product.id ? "page" : undefined}
                >
                  <img src={item.image} alt="" />
                  {item.name}
                </a>
              ))}
            </nav>
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Size</legend>
            <div className={styles.options}>
              {product.options.map((item) => (
                <label key={item.id} className={styles.option}>
                  <input type="radio" name="size" value={item.id} checked={item.id === optionId} onChange={() => setOptionId(item.id)} />
                  <span className={styles.optionLabel}>
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </span>
                  <span className={styles.optionPrice}>{formatPrice(item.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.buyRow}>
            <QuantityStepper label="Quantity" value={quantity} onChange={(next) => setQuantity(Math.max(1, Math.min(store.maxQuantityPerLine, next)))} />
            <button
              className={styles.primaryButton}
              type="button"
              onClick={() => cart.add({ productId: product.id, optionId: option.id, quantity })}
            >
              Add to cart · {formatPrice(option.price * quantity)}
            </button>
          </div>
          <p className={styles.fineprint}>
            {store.shippingMethods[0].freeOver !== null && `Free standard delivery on orders over ${formatPrice(store.shippingMethods[0].freeOver)}. `}
            Ships in recyclable packaging.
          </p>

          <div className={styles.details}>
            <details>
              <summary>Ingredients</summary>
              <p>{product.details.ingredients}</p>
            </details>
            <details>
              <summary>Allergens</summary>
              <p>{product.details.allergens}</p>
            </details>
            <details>
              <summary>Nutrition &amp; caffeine</summary>
              <p>{product.details.nutrition} Caffeine: {product.details.caffeine}.</p>
            </details>
            <details>
              <summary>Delivery &amp; returns</summary>
              <p>
                Delivery options and costs are shown at checkout. See our{" "}
                <a href="/policies/shipping" onClick={linkTo("/policies/shipping")}>shipping</a> and{" "}
                <a href="/policies/returns" onClick={linkTo("/policies/returns")}>returns</a> policies.
              </p>
            </details>
          </div>
        </div>
      </div>
    </ShopPage>
  );
}
