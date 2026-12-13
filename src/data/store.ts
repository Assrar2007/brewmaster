/**
 * STORE SETTINGS: SAMPLE / PLACEHOLDER DATA
 * ------------------------------------------------------------------
 * None of these values came from BrewMaster. They were created so the
 * ordering flow can be built and reviewed. Every value must be confirmed
 * or replaced by the business before the store goes live.
 * While `isSampleData` is true, the shop shows a "preview store" notice.
 */

export const store = {
  isSampleData: true,
  /** Checkout runs in test mode: no payment is taken, nothing is sent anywhere. */
  testMode: true,

  currency: "USD",
  locale: "en-US",

  /** Sales tax added at checkout, as a fraction of the subtotal (sample). */
  taxRate: 0.08,
  taxLabel: "Estimated tax (8%)",

  maxQuantityPerLine: 20,

  shippingCountries: [
    { code: "US", name: "United States" },
    { code: "CA", name: "Canada" },
  ],

  shippingMethods: [
    { id: "standard", name: "Standard delivery", detail: "3–5 business days", price: 5.99, freeOver: 40 },
    { id: "express", name: "Express delivery", detail: "1–2 business days", price: 12.99, freeOver: null },
    { id: "pickup", name: "Collect from the BrewMaster café", detail: "Ready in 2 hours", price: 0, freeOver: null },
  ],

  /** Shown as choices at checkout; in test mode none of them collect payment details. */
  paymentMethods: [
    { id: "card", name: "Credit or debit card" },
    { id: "wallet", name: "Apple Pay / Google Pay" },
    { id: "cod", name: "Pay on delivery" },
  ],

  business: {
    legalName: "BrewMaster Coffee Co. (sample)",
    supportEmail: "hello@brewmaster.example",
    supportPhone: "+1 (555) 010-2024",
    address: "100 Roastery Lane, Portland, OR 97201, USA (sample)",
  },
} as const;

export type ShippingMethodId = (typeof store.shippingMethods)[number]["id"];
export type PaymentMethodId = (typeof store.paymentMethods)[number]["id"];

export function formatPrice(amount: number) {
  return new Intl.NumberFormat(store.locale, { style: "currency", currency: store.currency }).format(amount);
}

export function shippingCost(methodId: ShippingMethodId, subtotal: number) {
  const method = store.shippingMethods.find((item) => item.id === methodId) ?? store.shippingMethods[0];
  if (method.freeOver !== null && subtotal >= method.freeOver) return 0;
  return method.price;
}

/** Sample policies. Replace with the business's real, reviewed policy text before launch. */
export const policies = [
  {
    slug: "shipping",
    title: "Shipping & delivery",
    body: [
      "We currently deliver to the United States and Canada.",
      "Standard delivery takes 3–5 business days and is free on orders of $40 or more; otherwise it costs $5.99. Express delivery takes 1–2 business days and costs $12.99.",
      "You can also collect your order from the BrewMaster café, usually ready within 2 hours.",
      "Orders placed before 2 pm on a business day are dispatched the same day.",
    ],
  },
  {
    slug: "returns",
    title: "Returns & refunds",
    body: [
      "Because our coffee is perishable, we can't accept returns of opened products.",
      "If your order arrives damaged, incorrect, or past its best-before date, contact us within 14 days of delivery with your order number and a photo, and we'll replace it or refund you in full.",
      "Refunds are returned to the original payment method within 5–10 business days.",
    ],
  },
  {
    slug: "terms",
    title: "Terms of sale",
    body: [
      "By placing an order you agree to these terms. Prices include the product only; delivery and tax are shown at checkout before you confirm.",
      "We may cancel an order if a product becomes unavailable or a pricing error occurs; if so we'll let you know and refund any payment in full.",
      "Products are intended for adults. Each product contains caffeine.",
    ],
  },
  {
    slug: "privacy",
    title: "Privacy",
    body: [
      "We use the details you give us at checkout (name, email, phone and address) only to fulfil and support your order.",
      "We don't sell your personal information. Marketing emails are sent only if you opt in, and you can unsubscribe at any time.",
      "In this preview store, order details are stored only in your own browser and are never sent to a server.",
    ],
  },
] as const;

export type PolicySlug = (typeof policies)[number]["slug"];
