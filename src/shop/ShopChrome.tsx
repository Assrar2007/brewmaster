import type { CSSProperties, ReactNode } from "react";
import { policies, store } from "../data/store";
import type { Product } from "../data/products";
import { useCart } from "./cart";
import { linkTo } from "./router";
import styles from "./shop.module.css";
import { PreviewNotice, VaultFooter, VaultHeader } from "./VaultChrome";

export function paletteStyle(product: Product): CSSProperties {
  const p = product.palette;
  return {
    "--bg": p.background,
    "--deep": p.deep,
    "--accent": p.accent,
    "--ink": p.text,
    "--btn": p.button,
    "--btn-ink": p.buttonText,
  } as CSSProperties;
}

export function QuantityStepper({
  value,
  onChange,
  label,
  small = false,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div className={`${styles.stepper} ${small ? styles.small : ""}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Decrease ${label}`}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= store.maxQuantityPerLine} aria-label={`Increase ${label}`}>+</button>
    </div>
  );
}

export function SampleNotice() {
  if (!store.isSampleData && !store.testMode) return null;
  return (
    <p className={styles.notice} role="note">
      Preview store: prices, delivery and policies are sample values, and checkout is in test mode. No payment is taken.
    </p>
  );
}

export function ShopHeader() {
  const cart = useCart();
  return (
    <header className={styles.header}>
      <a className={styles.brand} href="/" onClick={linkTo("/")}>BrewMaster</a>
      <div className={styles.headerActions}>
        <a className={styles.hideSmall} href="/" onClick={linkTo("/")}>Home</a>
        <a className={styles.hideSmall} href="/vault" onClick={linkTo("/vault")}>The Coffee Vault</a>
        <button className={styles.bagButton} type="button" onClick={cart.open} aria-label={`Open cart, ${cart.itemCount} items`}>
          Cart <span className={styles.bagCount}>{cart.itemCount}</span>
        </button>
      </div>
    </header>
  );
}

export function ShopFooter() {
  return (
    <footer className={styles.footer}>
      <span>
        © {new Date().getFullYear()} {store.business.legalName} · {store.business.supportEmail}
      </span>
      <nav aria-label="Store policies">
        {policies.map((policy) => (
          <a key={policy.slug} href={`/policies/${policy.slug}`} onClick={linkTo(`/policies/${policy.slug}`)}>
            {policy.title}
          </a>
        ))}
      </nav>
    </footer>
  );
}

export function ShopPage({ children, style, light = false }: { children: ReactNode; style?: CSSProperties; light?: boolean }) {
  return (
    <div className={`${styles.page} ${light ? styles.light : ""}`} style={style}>
      <VaultHeader />
      <PreviewNotice />
      <main className={styles.main}>{children}</main>
      <VaultFooter slim />
    </div>
  );
}
