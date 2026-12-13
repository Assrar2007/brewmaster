import { useEffect, useState, type FormEvent } from "react";
import { formatPrice, shippingCost, store, type PaymentMethodId, type ShippingMethodId } from "../data/store";
import { useCart } from "./cart";
import { calculateTotals, mockCheckout, type Customer } from "./checkout";
import { ShopPage } from "./ShopChrome";
import { linkTo, navigate } from "./router";
import styles from "./shop.module.css";

const emptyCustomer: Customer = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  region: "",
  postalCode: "",
  country: store.shippingCountries[0].code,
  marketingOptIn: false,
};

type Errors = Partial<Record<keyof Customer, string>>;

function validate(customer: Customer, needsAddress: boolean): Errors {
  const errors: Errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) errors.email = "Enter a valid email address.";
  if (!customer.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!customer.lastName.trim()) errors.lastName = "Enter your last name.";
  if (customer.phone && !/^[+()\d\s-]{7,}$/.test(customer.phone)) errors.phone = "Enter a valid phone number.";
  if (needsAddress) {
    if (!customer.address1.trim()) errors.address1 = "Enter your street address.";
    if (!customer.city.trim()) errors.city = "Enter your city.";
    if (!customer.region.trim()) errors.region = "Enter your state or province.";
    if (!customer.postalCode.trim()) errors.postalCode = "Enter your postal code.";
  }
  return errors;
}

export default function CheckoutPage() {
  const cart = useCart();
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("card");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const needsAddress = shippingMethod !== "pickup";
  const totals = calculateTotals(cart.subtotal, shippingMethod);

  useEffect(() => {
    document.title = "Checkout · BrewMaster";
  }, []);

  const set = <K extends keyof Customer>(key: K, value: Customer[K]) => {
    setCustomer((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(customer, needsAddress);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    const order = await mockCheckout.placeOrder({ customer, lines: cart.lines, shippingMethod, paymentMethod });
    cart.clear();
    navigate(`/order/${order.id}`, { replace: true });
  };

  if (cart.lines.length === 0) {
    return (
      <ShopPage light>
        <div className={styles.narrow}>
          <p className={styles.eyebrow}>Checkout</p>
          <h1 className={styles.title}>Your cart is empty</h1>
          <p className={styles.body}>Add a flavour to your cart to check out.</p>
          <a className={styles.primaryButton} href="/product/classic-espresso" onClick={linkTo("/product/classic-espresso")}>
            Explore the flavours
          </a>
        </div>
      </ShopPage>
    );
  }

  const field = (key: keyof Customer, label: string, props: Record<string, unknown> = {}, full = false) => (
    <label className={`${styles.field} ${full ? styles.full : ""}`}>
      <span>{label}</span>
      <input
        id={`field-${key}`}
        value={customer[key] as string}
        onChange={(event) => set(key, event.target.value as never)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `error-${key}` : undefined}
        {...props}
      />
      {errors[key] && <span className={styles.error} id={`error-${key}`}>{errors[key]}</span>}
    </label>
  );

  return (
    <ShopPage light>
      <form className={styles.checkout} onSubmit={submit} noValidate>
        <div>
          <p className={styles.eyebrow}>Secure checkout</p>
          <h1 className={styles.title}>Checkout</h1>

          <section className={styles.section} aria-labelledby="contact-heading">
            <h2 id="contact-heading">Contact</h2>
            <div className={styles.grid2}>
              {field("email", "Email", { type: "email", autoComplete: "email" }, true)}
              {field("firstName", "First name", { autoComplete: "given-name" })}
              {field("lastName", "Last name", { autoComplete: "family-name" })}
              {field("phone", "Phone (optional)", { type: "tel", autoComplete: "tel" }, true)}
            </div>
            <label className={styles.check}>
              <input type="checkbox" checked={customer.marketingOptIn} onChange={(event) => set("marketingOptIn", event.target.checked)} />
              Email me about new flavours and offers. You can unsubscribe at any time.
            </label>
          </section>

          <section className={styles.section} aria-labelledby="delivery-heading">
            <h2 id="delivery-heading">Delivery</h2>
            <div className={styles.options}>
              {store.shippingMethods.map((method) => {
                const cost = shippingCost(method.id, cart.subtotal);
                return (
                  <label key={method.id} className={styles.option} style={{ borderColor: undefined }}>
                    <input type="radio" name="shipping" checked={shippingMethod === method.id} onChange={() => setShippingMethod(method.id)} />
                    <span className={styles.optionLabel}>
                      <strong>{method.name}</strong>
                      <span>{method.detail}</span>
                    </span>
                    <span className={styles.optionPrice}>{cost === 0 ? "Free" : formatPrice(cost)}</span>
                  </label>
                );
              })}
            </div>
            {needsAddress && (
              <div className={styles.grid2} style={{ marginTop: 18 }}>
                {field("address1", "Street address", { autoComplete: "address-line1" }, true)}
                {field("address2", "Apartment, suite (optional)", { autoComplete: "address-line2" }, true)}
                {field("city", "City", { autoComplete: "address-level2" })}
                {field("region", "State / province", { autoComplete: "address-level1" })}
                {field("postalCode", "Postal code", { autoComplete: "postal-code" })}
                <label className={styles.field}>
                  <span>Country</span>
                  <select value={customer.country} onChange={(event) => set("country", event.target.value)} autoComplete="country">
                    {store.shippingCountries.map((country) => (
                      <option key={country.code} value={country.code}>{country.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </section>

          <section className={styles.section} aria-labelledby="payment-heading">
            <h2 id="payment-heading">Payment</h2>
            <div className={styles.options}>
              {store.paymentMethods.map((method) => (
                <label key={method.id} className={styles.option}>
                  <input type="radio" name="payment" checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                  <span className={styles.optionLabel}>
                    <strong>{method.name}</strong>
                    {store.testMode && <span>Test mode: no payment details are collected</span>}
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className={styles.summaryCard} aria-labelledby="summary-heading">
          <h2 id="summary-heading">Order summary</h2>
          {cart.lines.map((line) => (
            <div className={styles.line} key={`${line.productId}-${line.optionId}`}>
              <div className={styles.lineThumb} style={{ background: line.product.palette.background }}>
                <img src={line.product.image} alt="" />
              </div>
              <div>
                <p className={styles.lineName}>{line.product.name}</p>
                <p className={styles.lineMeta}>{line.option.label} × {line.quantity}</p>
              </div>
              <span className={styles.linePrice}>{formatPrice(line.lineTotal)}</span>
            </div>
          ))}
          <div className={styles.summaryRow}><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></div>
          <div className={styles.summaryRow}><span>Delivery</span><span>{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</span></div>
          <div className={styles.summaryRow}><span>{store.taxLabel}</span><span>{formatPrice(totals.tax)}</span></div>
          <div className={`${styles.summaryRow} ${styles.summaryTotal}`}><span>Total</span><span>{formatPrice(totals.total)}</span></div>
          <button className={styles.primaryButton} type="submit" disabled={submitting}>
            {submitting ? "Placing order…" : `Place order · ${formatPrice(totals.total)}`}
          </button>
          <p className={styles.summaryNote}>
            By placing your order you agree to our{" "}
            <a href="/policies/terms" onClick={linkTo("/policies/terms")}>terms of sale</a> and{" "}
            <a href="/policies/privacy" onClick={linkTo("/policies/privacy")}>privacy policy</a>.
          </p>
          {store.testMode && (
            <p className={styles.testBadge}>
              <strong>Test mode.</strong> This places a sample order saved only in this browser. No payment is taken and nothing is sent to BrewMaster.
            </p>
          )}
        </aside>
      </form>
    </ShopPage>
  );
}
