import { store } from "../data/store";
import { useCart } from "./cart";
import { linkTo } from "./router";
import styles from "./vault.module.css";

function Bean() {
  return (
    <svg className={styles.bean} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15.5 3.5c-4.8-1.3-10 2.6-11.4 8-1.3 5 1.8 8.8 6 9 4.6.2 9.4-3.8 10.4-8.7.9-4.2-1.4-7.4-5-8.3Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M15 4c-3 3-2 6-4.5 9S6 17 5.5 19" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function VaultHeader({ active, checkout = false }: { active?: "vault" | "compare" | "ritual"; checkout?: boolean }) {
  const cart = useCart();
  const toSection = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (el) {
      event.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      linkTo(`/vault#${id}`)(event);
    }
  };
  return (
    <header className={styles.header}>
      <a className={styles.logo} href="/" onClick={linkTo("/")}>
        <Bean /> BrewMaster
      </a>
      {checkout ? (
        <span className={styles.secure}>🔒 Secure checkout</span>
      ) : (
        <>
          <nav className={styles.nav} aria-label="Shop">
            <a href="/vault" aria-current={active === "vault" ? "page" : undefined} onClick={toSection("vault")}>The Coffee Vault</a>
            <a href="/vault#compare" onClick={toSection("compare")}>Compare flavours</a>
            <a href="/vault#ritual" onClick={toSection("ritual")}>The ritual</a>
          </nav>
          <button type="button" className={styles.bag} onClick={cart.open} aria-label={`Open bag, ${cart.itemCount} items`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            Bag ({cart.itemCount})
          </button>
        </>
      )}
    </header>
  );
}

export function VaultFooter({ slim = false }: { slim?: boolean }) {
  if (slim) {
    return (
      <footer className={styles.footerSlim}>
        <span>© {new Date().getFullYear()} BrewMaster</span>
        <span>
          <a href="/policies/privacy" onClick={linkTo("/policies/privacy")}>Privacy</a> ·{" "}
          <a href="/policies/terms" onClick={linkTo("/policies/terms")}>Terms</a> ·{" "}
          <a href="/policies/returns" onClick={linkTo("/policies/returns")}>Returns</a>
        </span>
      </footer>
    );
  }
  return (
    <footer className={styles.footer}>
      <div className={styles.footerRow}>
        <span className={styles.footerLogo}>BrewMaster</span>
        <nav aria-label="Help">
          <a href="/policies/shipping" onClick={linkTo("/policies/shipping")}>Delivery &amp; returns</a>
          <a href={`mailto:${store.business.supportEmail}`}>Contact</a>
          <a href="/vault#gallery-title" onClick={linkTo("/vault")}>Allergens</a>
        </nav>
      </div>
      <div className={styles.footerRow}>
        <span>© {new Date().getFullYear()} BrewMaster</span>
        <span>
          United States / USD · <a href="/policies/privacy" onClick={linkTo("/policies/privacy")}>Privacy</a> ·{" "}
          <a href="/policies/terms" onClick={linkTo("/policies/terms")}>Terms</a>
        </span>
      </div>
    </footer>
  );
}

export function PreviewNotice() {
  if (!store.testMode) return null;
  return <p className={styles.notice}>Concept pricing · Checkout runs in test mode: no payment is taken and no card details are collected.</p>;
}
