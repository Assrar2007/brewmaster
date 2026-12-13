import { useEffect } from "react";
import { formatPrice, policies, store } from "../data/store";
import { mockCheckout } from "./checkout";
import { ShopPage } from "./ShopChrome";
import { linkTo } from "./router";
import styles from "./shop.module.css";

export function OrderConfirmation({ id }: { id: string }) {
  const order = mockCheckout.getOrder(id);
  useEffect(() => {
    document.title = "Order confirmed · BrewMaster";
  }, []);

  if (!order) return <NotFound message="We couldn't find that order on this device." />;

  const shipping = store.shippingMethods.find((method) => method.id === order.shippingMethod);
  const payment = store.paymentMethods.find((method) => method.id === order.paymentMethod);
  const c = order.customer;

  return (
    <ShopPage light>
      <div className={styles.narrow}>
        <div className={styles.confirmMark} aria-hidden="true">✓</div>
        <p className={styles.eyebrow}>Order {order.id}</p>
        <h1 className={styles.title}>Thank you, {c.firstName}.</h1>
        <p className={styles.subtitle}>Your brew is on its way.</p>
        <p className={styles.body}>
          A confirmation would be sent to <strong>{c.email}</strong>.
          {order.testMode && " This is a test-mode order: no payment was taken and no email was sent."}
        </p>

        <div className={styles.panel}>
          <h2>What you ordered</h2>
          {order.lines.map((line) => (
            <div className={styles.line} key={line.sku}>
              <div className={styles.lineThumb} style={{ background: "#ead8bc" }}>
                <img src={line.image} alt="" />
              </div>
              <div>
                <p className={styles.lineName}>{line.name}</p>
                <p className={styles.lineMeta}>{line.optionLabel} × {line.quantity}</p>
              </div>
              <span className={styles.linePrice}>{formatPrice(line.lineTotal)}</span>
            </div>
          ))}
          <div className={styles.summaryRow}><span>Subtotal</span><span>{formatPrice(order.totals.subtotal)}</span></div>
          <div className={styles.summaryRow}><span>Delivery</span><span>{order.totals.shipping === 0 ? "Free" : formatPrice(order.totals.shipping)}</span></div>
          <div className={styles.summaryRow}><span>{store.taxLabel}</span><span>{formatPrice(order.totals.tax)}</span></div>
          <div className={`${styles.summaryRow} ${styles.summaryTotal}`}><span>Total</span><span>{formatPrice(order.totals.total)}</span></div>
        </div>

        <div className={styles.panel}>
          <h2>Delivery &amp; payment</h2>
          <p className={styles.body}>
            <strong>{shipping?.name}</strong> · {shipping?.detail}
            <br />
            {order.shippingMethod === "pickup"
              ? store.business.address
              : [c.address1, c.address2, `${c.city}, ${c.region} ${c.postalCode}`, c.country].filter(Boolean).join(", ")}
            <br />
            Payment: {payment?.name}{order.testMode ? " (test mode)" : ""}
          </p>
          <h2>What happens next</h2>
          <p className={styles.body}>
            We'll prepare your order and let you know when it's on its way. Questions? Email {store.business.supportEmail} or call{" "}
            {store.business.supportPhone} and mention order {order.id}.
          </p>
        </div>

        <p style={{ marginTop: 28 }}>
          <a className={styles.primaryButton} href="/" onClick={linkTo("/")}>Back to BrewMaster</a>
        </p>
      </div>
    </ShopPage>
  );
}

export function PolicyPage({ slug }: { slug: string }) {
  const policy = policies.find((item) => item.slug === slug);
  useEffect(() => {
    if (policy) document.title = `${policy.title} · BrewMaster`;
  }, [policy]);
  if (!policy) return <NotFound />;
  return (
    <ShopPage light>
      <article className={styles.narrow}>
        <p className={styles.eyebrow}>Store policies{store.isSampleData ? " · sample text" : ""}</p>
        <h1 className={styles.title}>{policy.title}</h1>
        <div className={`${styles.panel} ${styles.policyText}`}>
          {policy.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p>
            Contact: {store.business.supportEmail} · {store.business.supportPhone}
            <br />
            {store.business.legalName}, {store.business.address}
          </p>
        </div>
      </article>
    </ShopPage>
  );
}

export function NotFound({ message = "That page doesn't exist." }: { message?: string }) {
  return (
    <ShopPage light>
      <div className={styles.narrow}>
        <p className={styles.eyebrow}>Not found</p>
        <h1 className={styles.title}>Lost in the multiverse</h1>
        <p className={styles.body}>{message}</p>
        <a className={styles.primaryButton} href="/" onClick={linkTo("/")}>Back to BrewMaster</a>
      </div>
    </ShopPage>
  );
}
