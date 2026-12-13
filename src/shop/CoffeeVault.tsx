import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { products, type FlavorId, type Product } from "../data/products";
import { formatPrice, store } from "../data/store";
import { useCart } from "./cart";
import { linkTo } from "./router";
import { VaultFooter, VaultHeader } from "./VaultChrome";
import styles from "./vault.module.css";

/** Flavour light (Figma handoff "Light follows flavour"). */
const light: Record<FlavorId, string> = {
  "classic-espresso": "#995033",
  "vanilla-latte": "#aa8552",
  "dark-mocha": "#765143",
  "hazelnut-blend": "#74734a",
};
const shortName: Record<FlavorId, string> = {
  "classic-espresso": "Espresso",
  "vanilla-latte": "Vanilla Latte",
  "dark-mocha": "Dark Mocha",
  "hazelnut-blend": "Hazelnut Blend",
};
const ease = [0.22, 1, 0.36, 1] as const;

/** Receded showroom slots around the selected platform (850 × 510 stage). */
const slots = [
  { x: 82, y: 268, rotate: -6 },
  { x: 668, y: 230, rotate: 5 },
  { x: 790, y: 282, rotate: 8 },
];

function Showroom({ active, onSelect, reduced }: { active: Product; onSelect: (id: FlavorId) => void; reduced: boolean }) {
  const others = products.filter((item) => item.id !== active.id);
  const [drift, setDrift] = useState({ x: 0, y: 0 });
  // Fixed 850 × 510 stage scaled to the available width.
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setFit(box.getBoundingClientRect().width / 850 || 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.showroomBox} ref={boxRef}>
    <div
      className={styles.showroom}
      style={{ transform: `scale(${fit})` }}
      onPointerMove={(event) => {
        if (reduced || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        setDrift({ x: ((event.clientX - rect.left) / rect.width - 0.5) * 12, y: ((event.clientY - rect.top) / rect.height - 0.5) * 12 });
      }}
      onPointerLeave={() => setDrift({ x: 0, y: 0 })}
    >
      {/* environment: light crossfades with the flavour (640 ms) */}
      <AnimatePresence initial={false}>
        <motion.div
          key={active.id}
          className={styles.environment}
          style={{ "--light": light[active.id] } as CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.64, ease: "easeInOut" }}
        />
      </AnimatePresence>
      <div className={styles.arch} />
      <div className={styles.floor} />

      {/* receded platforms */}
      {slots.map((slot, index) => (
        <span key={index} className={styles.platformSmall} style={{ left: slot.x - 82, top: slot.y + 118 }} />
      ))}
      {/* selected platform */}
      <span className={styles.platform} />

      {products.map((product) => {
        const selected = product.id === active.id;
        const slot = slots[others.indexOf(product)] ?? slots[0];
        return (
          <motion.button
            key={product.id}
            type="button"
            className={styles.showroomCup}
            aria-label={`Select ${product.name}`}
            tabIndex={-1}
            onClick={() => onSelect(product.id)}
            initial={false}
            animate={
              selected
                ? { left: 410, top: 278, scale: 1, rotate: -8, opacity: 1, scaleX: 1, x: drift.x, y: reduced ? 0 : -48 + drift.y, zIndex: 5 }
                : { left: slot.x, top: slot.y, scale: 0.6, rotate: reduced ? 0 : slot.rotate, opacity: 0.56, scaleX: 0.96, x: drift.x * 0.4, y: drift.y * 0.4, zIndex: 2 }
            }
            transition={{ duration: reduced ? 0.15 : selected ? 0.72 : 0.56, ease }}
          >
            <img src={product.image} alt="" draggable={false} />
          </motion.button>
        );
      })}

      <span className={styles.showroomLabel}>THE ORIGINAL COLLECTION</span>
      <span className={styles.showroomCount}>
        {String(products.indexOf(active) + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
      </span>
    </div>
    </div>
  );
}

export default function CoffeeVault({ initial }: { initial?: FlavorId }) {
  const cart = useCart();
  const reduced = Boolean(useReducedMotion());
  const [activeId, setActiveId] = useState<FlavorId>(initial ?? "classic-espresso");
  const [quantity, setQuantity] = useState(1);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = products.find((item) => item.id === activeId) ?? products[0];
  const option = active.options[0];
  const index = products.indexOf(active);

  useEffect(() => {
    document.title = "The Coffee Vault · BrewMaster";
    return () => {
      document.title = "BrewMaster — Brew Bold. Live Better.";
    };
  }, []);

  useEffect(() => {
    if (initial) setActiveId(initial);
  }, [initial]);

  const select = (id: FlavorId) => {
    setActiveId(id);
    setQuantity(1);
    window.history.replaceState(null, "", `/product/${id}`);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = event.key === "ArrowRight" ? i + 1 : event.key === "ArrowLeft" ? i - 1 : event.key === "Home" ? 0 : event.key === "End" ? products.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    const target = (next + products.length) % products.length;
    select(products[target].id);
    tabRefs.current[target]?.focus();
  };

  const swap = { initial: { opacity: 0, y: reduced ? 0 : 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: reduced ? 0 : -6 }, transition: { duration: reduced ? 0.15 : 0.4, ease } };

  return (
    <div className={styles.page}>
      <VaultHeader active="vault" />

      <main>
        {/* ---------- collection showroom ---------- */}
        <section className={styles.hero} id="vault" aria-labelledby="vault-title">
          <div className={styles.heroHead}>
            <div>
              <p className={styles.kicker}>BREWMASTER / THE ORIGINAL COLLECTION</p>
              <h1 id="vault-title" className={styles.display}>
                The Coffee Vault<span className={styles.dot}>.</span>
              </h1>
            </div>
            <div className={styles.heroIntro}>
              <p>Four originals. Each with its own character. Find the cup that feels like you.</p>
              <p className={styles.kickerSmall}>SELECT A FLAVOUR. MAKE IT YOURS.</p>
            </div>
          </div>

          <div className={styles.heroBody}>
            <Showroom active={active} onSelect={select} reduced={reduced} />

            <div className={styles.detail} aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={active.id} {...swap}>
                  <p className={styles.kicker}>
                    {String(index + 1).padStart(2, "0")} — {active.character.toUpperCase()}
                  </p>
                  <h2 className={styles.productName}>{active.name}</h2>
                  <p className={styles.body}>{active.description}</p>
                  <p className={styles.kickerSmall}>TASTING NOTES</p>
                  <ul className={styles.chips}>
                    {active.tastingNotes.map((note) => <li key={note}>{note}</li>)}
                  </ul>
                  <div className={styles.priceRow}>
                    <span className={styles.price}>{formatPrice(option.price)}</span>
                    <span className={styles.meta}>{option.detail} · One crafted cup</span>
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className={styles.buyRow}>
                <div className={styles.stepper} role="group" aria-label="Quantity">
                  <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity">−</button>
                  <output aria-live="polite">{quantity}</output>
                  <button type="button" onClick={() => setQuantity((q) => Math.min(store.maxQuantityPerLine, q + 1))} aria-label="Increase quantity">+</button>
                </div>
                <motion.button
                  type="button"
                  className={styles.gold}
                  whileHover={reduced ? undefined : { backgroundColor: "#e7c48c" }}
                  whileTap={reduced ? undefined : { scale: 0.98, backgroundColor: "#b98c4f" }}
                  transition={{ duration: 0.16 }}
                  onClick={() => cart.add({ productId: active.id, optionId: option.id, quantity })}
                >
                  <span>Add to Cart</span>
                  <span aria-hidden="true">↗</span>
                </motion.button>
              </div>
              <p className={styles.madeToOrder}><i />Made to order · Ready for your next ritual</p>
            </div>
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Choose a flavour">
            {products.map((product, i) => (
              <button
                key={product.id}
                ref={(el) => { tabRefs.current[i] = el; }}
                type="button"
                role="tab"
                aria-selected={product.id === active.id}
                tabIndex={product.id === active.id ? 0 : -1}
                onClick={() => select(product.id)}
                onKeyDown={(event) => onTabKey(event, i)}
              >
                <span className={styles.tabTop}>
                  <span className={styles.tabIndex}>0{i + 1}</span>
                  <span className={styles.tabName}>{shortName[product.id]}</span>
                  {product.id === active.id && <span className={styles.tabDot} aria-hidden="true" />}
                </span>
                <span className={styles.tabPrice}>{formatPrice(product.options[0].price)} / cup</span>
              </button>
            ))}
          </div>
        </section>

        <div className={styles.strip}>
          <span>Four signature flavours</span>
          <span>Crafted to order</span>
          <span>Free delivery over {formatPrice(store.freeDeliveryOver)}</span>
          <span>Secure checkout</span>
        </div>

        {/* ---------- selected product gallery ---------- */}
        <section className={styles.section} aria-labelledby="gallery-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.kicker}>01 / A CLOSER LOOK</p>
              <h2 id="gallery-title" className={styles.h2}>Every detail. Savoured.</h2>
            </div>
            <span className={styles.meta}>{active.name} / Gallery 01—03</span>
          </div>
          <div className={styles.gallery}>
            <figure>
              <div className={styles.galleryCup} style={{ "--light": light[active.id] } as CSSProperties}>
                <span className={styles.kickerSmall}>BREWMASTER ORIGINAL</span>
                <AnimatePresence mode="wait">
                  <motion.img key={active.id} src={active.image} alt={`${active.name} cup`} {...swap} />
                </AnimatePresence>
              </div>
              <figcaption>{active.name.toUpperCase()}. THE ORIGINAL.</figcaption>
            </figure>
            <figure>
              <img src="/shop/vault/gallery-crema.webp" alt="Espresso crema seen from above" loading="lazy" />
              <figcaption>VELVET, AT FIRST SIGHT.</figcaption>
            </figure>
            <figure>
              <img src="/shop/vault/gallery-roast.webp" alt="Roasted coffee beans and almonds on stone" loading="lazy" />
              <figcaption>THE DEPTH OF THE ROAST.</figcaption>
            </figure>
          </div>
          <div className={styles.facts}>
            <div>
              <h3>{active.id === "classic-espresso" ? "Pure coffee. Nothing in the way." : active.headline}</h3>
              <p>{active.name}: {active.details.ingredients}</p>
            </div>
            <div>
              <h3>Ingredients &amp; allergens</h3>
              <p>Vanilla Latte and Dark Mocha contain milk. Hazelnut Blend contains hazelnut. Please review your selection before ordering.</p>
            </div>
          </div>
        </section>

        {/* ---------- flavour comparison ---------- */}
        <section className={styles.section} id="compare" aria-labelledby="compare-title">
          <p className={styles.kicker}>02 / FIND YOUR CHARACTER</p>
          <h2 id="compare-title" className={styles.h2}>A matter of taste.</h2>
          <p className={styles.lead}>From unapologetically bold to beautifully mellow. Compare all four originals.</p>
          <div className={styles.compare}>
            {products.map((product) => {
              const selected = product.id === active.id;
              return (
                <article key={product.id} className={selected ? styles.cardActive : styles.card}>
                  <p className={styles.cardTag}><i style={{ background: light[product.id] }} />{product.character.toUpperCase()}</p>
                  <h3>{shortName[product.id] === "Espresso" ? "Espresso" : product.name}</h3>
                  <p className={styles.meta}>{formatPrice(product.options[0].price)} · {product.options[0].detail}</p>
                  <dl>
                    <div><dt>Roast</dt><dd>{product.profile.roast}</dd></div>
                    <div><dt>Intensity</dt><dd>{product.profile.intensity} / 5</dd></div>
                    <div><dt>Sweetness</dt><dd>{product.profile.sweetness} / 5</dd></div>
                  </dl>
                  <p className={styles.cardNotes}>{product.tastingNotes.join(" · ")}</p>
                  <button
                    type="button"
                    className={styles.cardAction}
                    onClick={() => {
                      select(product.id);
                      document.getElementById("vault")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                    }}
                    aria-pressed={selected}
                  >
                    <span>{selected ? "Selected flavour" : "Choose this flavour"}</span>
                    <span aria-hidden="true">{selected ? "✓" : "↗"}</span>
                  </button>
                </article>
              );
            })}
          </div>
          <p className={styles.footnote}>Intensity &amp; sweetness: 1 is delicate, 5 is pronounced. Tasting notes describe the flavour profile.</p>
        </section>

        {/* ---------- coffee ritual ---------- */}
        <section className={styles.ritual} id="ritual" aria-labelledby="ritual-title">
          <motion.img
            src="/shop/vault/ritual.webp"
            alt="Espresso pouring from a machine into a cup"
            loading="lazy"
            initial={reduced ? false : { opacity: 0, scale: 1.04 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.1, ease }}
          />
          <div>
            <p className={styles.kicker}>03 / CRAFTED FOR BETTER DAYS</p>
            <h2 id="ritual-title" className={styles.h2Large}>Your daily ritual, beautifully considered.</h2>
            <p className={styles.body}>A distinctive roast. A balanced recipe. A cup made when you choose it. The small details make the whole experience.</p>
            <ol className={styles.steps}>
              <li><span>01</span><div><h3>Choose your character</h3><p>Four signature profiles, one unmistakable BrewMaster cup.</p></div></li>
              <li><span>02</span><div><h3>Crafted to order</h3><p>Your selection, prepared for a fresh first sip.</p></div></li>
              <li><span>03</span><div><h3>Take your moment</h3><p>Lift the lid. Breathe it in. Make this moment yours.</p></div></li>
            </ol>
          </div>
        </section>

        {/* ---------- purchase invitation ---------- */}
        <section className={styles.invite}>
          <p className={styles.kicker}>YOUR NEXT RITUAL AWAITS</p>
          <h2 className={styles.h2Large}>Four originals. One perfect choice.</h2>
          <button
            type="button"
            className={styles.gold}
            onClick={() => document.getElementById("vault")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })}
          >
            <span>Shop the collection</span>
            <span aria-hidden="true">↗</span>
          </button>
          <p className={styles.meta}>From {formatPrice(5)} / cup · Free delivery over {formatPrice(store.freeDeliveryOver)}</p>
          <p className={styles.meta}>
            Made something in the{" "}
            <a href="/brew-lab" onClick={linkTo("/brew-lab")}>Brew Lab</a>? Order its foundation flavour here.
          </p>
        </section>
      </main>

      <VaultFooter />
    </div>
  );
}

