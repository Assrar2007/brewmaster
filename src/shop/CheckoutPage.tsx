import { useEffect, useState, type FormEvent } from "react";
import { formatPrice, shippingCost, store, type ShippingMethodId } from "../data/store";
import { useCart } from "./cart";
import { calculateTotals, mockCheckout, type Customer } from "./checkout";
import { linkTo, navigate } from "./router";
import { PreviewNotice, VaultFooter, VaultHeader } from "./VaultChrome";
import styles from "./vault.module.css";

const empty: Customer = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "US",
  marketingOptIn: false,
};
type Errors = Partial<Record<keyof Customer, string>>;

function validate(c: Customer): Errors {
  const e: Errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) e.email = "Enter a valid email address.";
  if (!c.firstName.trim()) e.firstName = "Enter your first name.";
  if (!c.lastName.trim()) e.lastName = "Enter your last name.";
  if (!c.address1.trim()) e.address1 = "Enter your street address.";
  if (!c.city.trim()) e.city = "Enter your city.";
  if (!c.region.trim()) e.region = "Enter your state.";
  if (!/^\d{5}(-\d{4})?$/.test(c.postalCode.trim())) e.postalCode = "Enter a 5-digit ZIP code.";
  if (c.phone && !/^[+()\d\s-]{7,}$/.test(c.phone)) e.phone = "Enter a valid phone number.";
  return e;
}

export default function CheckoutPage() {
  const cart = useCart();
  const [customer, setCustomer] = useState(empty);
  const [method, setMethod] = useState<ShippingMethodId>("standard");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const totals = calculateTotals(cart.subtotal, method);
  const chosen = store.shippingMethods.find((item) => item.id === method)!;

  useEffect(() => {
    document.title = "Checkout · BrewMaster";
  }, []);

  const set = <K extends keyof Customer>(key: K, value: Customer[K]) => {
    setCustomer((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(customer);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    const order = await mockCheckout.placeOrder({ customer, lines: cart.lines, shippingMethod: method, paymentMethod: "card" });
    cart.clear();
    navigate(`/order/${order.id}`, { replace: true });
  };

  const field = (key: keyof Customer, label: string, props: Record<string, unknown> = {}, full = true) => (
    <label className={`${styles.field} ${full ? styles.full : ""}`}>
      <span>{label}</span>
      <input
        id={`co-${key}`}
        value={customer[key] as string}
        onChange={(event) => set(key, event.target.value as never)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `co-${key}-error` : undefined}
        {...props}
      />
      {errors[key] && <em id={`co-${key}-error`} className={styles.error}>{errors[key]}</em>}
    </label>
  );

  if (cart.lines.length === 0) {
    return (
      <div className={styles.page}>
        <VaultHeader checkout />
        <main className={styles.checkoutEmpty}>
          <h1 className={styles.h2Large}>Your bag is empty.</h1>
          <a className={styles.gold} href="/vault" onClick={linkTo("/vault")}><span>Explore the Vault</span><span aria-hidden="true">↗</span></a>
        </main>
        <VaultFooter slim />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <VaultHeader checkout />
      <PreviewNotice />
      <form className={styles.checkout} onSubmit={submit} noValidate>
        <div>
          <button type="button" className={styles.back} onClick={cart.open}>← Back to your bag</button>
          <h1 className={styles.h2Large}>A beautiful choice.</h1>
          <ol className={styles.progress} aria-label="Checkout steps">
            <li>✓ Bag</li><li aria-current="step">02 Checkout</li><li>03 Confirmation</li>
          </ol>

          <section className={styles.coSection} aria-labelledby="co-contact">
            <div className={styles.coHead}><h2 id="co-contact"><span>01</span> Contact</h2><span>Guest checkout</span></div>
            {field("email", "Email address", { type: "email", autoComplete: "email" })}
            <p className={styles.hint}>Your receipt and order updates will arrive here.</p>
          </section>

          <section className={styles.coSection} aria-labelledby="co-delivery">
            <div className={styles.coHead}><h2 id="co-delivery"><span>02</span> Delivery</h2></div>
            <div className={styles.grid2}>
              {field("firstName", "First name", { autoComplete: "given-name" }, false)}
              {field("lastName", "Last name", { autoComplete: "family-name" }, false)}
              {field("address1", "Address", { autoComplete: "address-line1" })}
              {field("address2", "Apartment, suite, etc. (optional)", { autoComplete: "address-line2" })}
              {field("city", "City", { autoComplete: "address-level2" }, false)}
              {field("region", "State", { autoComplete: "address-level1" }, false)}
              {field("postalCode", "ZIP code", { autoComplete: "postal-code", inputMode: "numeric" }, false)}
              <label className={styles.field}>
                <span>Country</span>
                <input value="United States" readOnly aria-readonly="true" />
              </label>
              {field("phone", "Phone number · for delivery updates", { type: "tel", autoComplete: "tel" })}
            </div>
            <div className={styles.radioCards} role="radiogroup" aria-label="Delivery method">
              {store.shippingMethods.map((item) => {
                const cost = shippingCost(item.id, cart.subtotal);
                return (
                  <label key={item.id} className={styles.radioCard}>
                    <input type="radio" name="delivery" checked={method === item.id} onChange={() => setMethod(item.id)} />
                    <span className={styles.radioDot} aria-hidden="true" />
                    <span className={styles.radioText}><strong>{item.name}</strong><small>{item.detail}</small></span>
                    <span>{cost === 0 ? "Free" : formatPrice(cost)}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className={styles.coSection} aria-labelledby="co-payment">
            <div className={styles.coHead}><h2 id="co-payment"><span>03</span> Payment</h2><span>Encrypted &amp; secure</span></div>
            <label className={styles.radioCard}>
              <input type="radio" name="payment" checked readOnly />
              <span className={styles.radioDot} aria-hidden="true" />
              <span className={styles.radioText}><strong>Credit or debit card</strong></span>
              <span className={styles.cards}>VISA · MC · AMEX</span>
            </label>
            <p className={styles.testPanel}>
              <strong>Test mode.</strong> Card payment isn't connected yet, so no card details are requested or stored. Placing the order saves a sample order in this browser only.
            </p>
          </section>
          <p className={styles.hint}>Need a hand with your order? Contact {store.business.supportEmail}</p>
        </div>

        <aside className={styles.summary} aria-labelledby="co-summary">
          <h2 id="co-summary">Your ritual, reserved.</h2>
          {cart.lines.map((line) => (
            <div className={styles.sumLine} key={`${line.productId}-${line.optionId}`}>
              <div className={styles.thumb}><img src={line.product.image} alt="" /></div>
              <div>
                <p className={styles.lineName}>{line.product.name.replace("Classic ", "")}</p>
                <p className={styles.lineMeta}>{line.option.detail} · {formatPrice(line.option.price)} / cup</p>
                <p className={styles.lineMeta}>Quantity: {line.quantity}</p>
              </div>
              <span>{formatPrice(line.lineTotal)}</span>
            </div>
          ))}
          <div className={styles.code}>
            <input placeholder="Gift card or discount code" aria-label="Gift card or discount code" disabled />
            <span>Not active in preview</span>
          </div>
          <div className={styles.totals}>
            <div><span>Subtotal · {cart.itemCount} cups</span><span>{formatPrice(totals.subtotal)}</span></div>
            <div><span>{chosen.name}</span><span>{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</span></div>
            <p className={styles.taxNote}>{store.taxLabel}</p>
            <div className={styles.grand}><span>Total</span><span><small>USD</small> {formatPrice(totals.total)}</span></div>
          </div>
          {customer.firstName && customer.address1 && (
            <div className={styles.deliveringTo}>
              <p className={styles.kickerSmall}>DELIVERING TO {customer.firstName.toUpperCase()}</p>
              <p>{[customer.address1, customer.address2, `${customer.city}${customer.region ? `, ${customer.region}` : ""} ${customer.postalCode}`].filter(Boolean).join(", ")}</p>
              <p><strong>{chosen.detail}</strong></p>
            </div>
          )}
          <button type="submit" className={styles.gold} disabled={submitting}>
            <span>{submitting ? "Placing order…" : `Pay ${formatPrice(totals.total)}`}</span><span aria-hidden="true">↗</span>
          </button>
          <p className={styles.legal}>
            By placing your order, you agree to our <a href="/policies/terms" onClick={linkTo("/policies/terms")}>Terms of Service</a> and acknowledge our{" "}
            <a href="/policies/privacy" onClick={linkTo("/policies/privacy")}>Privacy Policy</a>.
          </p>
          <p className={styles.secureLine}>TEST MODE · NO PAYMENT TAKEN · NO CARD DETAILS STORED</p>
        </aside>
      </form>
      <VaultFooter slim />
    </div>
  );
}
