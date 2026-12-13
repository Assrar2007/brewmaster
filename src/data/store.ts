/**
 * STORE SETTINGS
 * ------------------------------------------------------------------
 * Prices, delivery and support email come from the Figma "Coffee Vault"
 * handoff ("Concept pricing in USD ... tax included. Free delivery over $25").
 * Checkout is "ready-to-submit, not a live payment integration": test mode.
 * Policy text below is still sample copy (the design only names the pages).
 */

export const store = {
  isSampleData: true,
  testMode: true,

  currency: "USD",
  locale: "en-US",

  /** Prices include applicable taxes. */
  taxRate: 0,
  taxLabel: "Applicable taxes included.",

  maxQuantityPerLine: 20,
  freeDeliveryOver: 25,

  shippingCountries: [{ code: "US", name: "United States" }],

  shippingMethods: [
    { id: "standard", name: "Standard delivery", detail: "Tomorrow · 9 am–12 pm", price: 4, freeOver: 25 },
    { id: "priority", name: "Priority delivery", detail: "Today · 60–90 minutes", price: 8, freeOver: null },
  ],

  paymentMethods: [{ id: "card", name: "Credit or debit card" }],

  business: {
    legalName: "BrewMaster",
    supportEmail: "care@brewmaster.coffee",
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
      "We currently deliver within the United States.",
      "Standard delivery arrives tomorrow between 9 am and 12 pm and costs $4.00, or is free on orders over $25.",
      "Priority delivery arrives today within 60–90 minutes and costs $8.00.",
      "Every cup is crafted to order. Prices include applicable taxes.",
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
      "By placing an order you agree to these terms. Prices include applicable taxes; delivery is shown at checkout before you confirm.",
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
