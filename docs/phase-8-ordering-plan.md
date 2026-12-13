# BrewMaster Phase 8: Ordering Experience (plan for review)

Status: **draft, for review. No code written.** Nothing here connects a payment service, processes transactions, or publishes anything.

---

## 1. What exists today (inspection findings)

### Site
- Static React + Vite + TypeScript site, CSS Modules, Motion for React. Single page, five components:
  `DesktopHero`/`MobileHero` (Phase 1), `FlavourWorld` (Phase 2), `BrewingExperience` (Phase 3), `CoffeeMultiverse` (Phase 4), plus the motion polish committed in `52c305b`.
- Deployed as a static build to the Vercel project `brewmaster` (CLI deploy, no Git integration). `netlify.toml` also present. **No server functions, no environment variables, no API.**
- Production build is ~131 MiB, mostly the 1,200 brewing frames.
- No git remote: the repository exists only on this computer.

### Phases 5–7
- **Not found.** Git history ends at Phase 4 plus polish; the README describes four sections. Phase 8 must not assume work from Phases 5–7 exists. **Decision needed:** what were Phases 5–7, and are they planned, elsewhere, or skipped?

### Commerce and backend
- **None.** No cart, product data, prices, payment SDK, API calls (the only `fetch` loads the brewing-frame manifest), or `.env` files.
- Placeholders already in the Figma-derived hero:
  - **"Order Now"** button → links to `#order`, which does not exist.
  - **Shopping-bag** icon button → no action.
  - Nav links `#collections`, `#about`, `#contact` → no matching sections.

### Verified product information (from code and original artwork)
Four products, consistent everywhere:

| ID | Name | Cup label (artwork) | Tasting notes (Sections 2/4) |
|---|---|---|---|
| `classic-espresso` | Classic Espresso | "Bold Aroma · Rich Taste" | Dark roast · Roasted almond · Velvet crema |
| `vanilla-latte` | Vanilla Latte | "Smooth & Creamy" | Vanilla bean · Silky milk · Golden sweetness |
| `dark-mocha` | Dark Mocha | "Intense & Chocolatey" | Dark cocoa · Rich espresso · Satin finish |
| `hazelnut-blend` | Hazelnut Blend | "Nutty & Smooth" | Toasted hazelnut · Caramel · Mellow roast |

- Brand line on cups: "Crafted for better days". Tagline: "Brew Bold. Live Better."
- Each flavour has a headline and description, but **the wording differs between sections**. For example, Classic Espresso has three different descriptions across Sections 2, 3 and 4, and Section 4 calls it just "Espresso". **Decision needed:** which copy is canonical for product pages.

### Reusable artwork (verified, original)
- Four individual cup artworks: masks and shadows in `src/assets/figma/desktop/`, plus the new transparent cut-out `public/figma/flavour-world/images/cups-cutout.png` (all four cups, clean edges).
- Per-flavour world layers (Section 2) and multiverse worlds (Section 4).
- Per-flavour colour palettes are already defined in the code: CTA colours in `FlavourWorld.tsx`, plus background tones.
- Icons: bag, search, arrow, bean, menu (desktop and mobile).

### Not present anywhere (must not be invented)
Prices, currency, sizes/volumes, pack options, product format (ready-to-drink cup? capsules? beans?), ingredients, allergens, nutrition, inventory, SKUs, shipping regions/rates/times, taxes, payment methods, returns/refund policy, terms, privacy policy, business entity/contact details, order email address. **Also not found: Figma frames for product detail, cart, checkout or confirmation.** I have not seen any ordering designs in the repo. The Figma file (`K3xRdUkwAanZnbUZthIBNg`) may contain some, and needs checking.

---

## 2. Proposed user flow

```
Hero "Order Now" / bag icon / "Explore Coffee" (Sec 2) / "Explore the Worlds" (Sec 4)
        │
        ▼
[Product detail]  one flavour, chosen from any section
  - flavour switcher (4 flavours), reusing the existing selector pattern
  - options: size/format (PENDING DATA)
  - quantity
  - "Add to cart"
        │
        ▼
[Cart drawer]  slide-in from the bag icon, available on every page
  - line items: cup art, flavour, option, qty stepper, remove
  - subtotal (PENDING: prices); shipping and tax shown as "calculated at checkout"
  - "Checkout"
        │
        ▼
[Checkout]  (shape depends on Decision D1 below)
  - contact details → delivery address → delivery method → payment
        │
        ▼
[Order confirmation]
  - order number, summary, what happens next, email notice
```

Principles:
- **Keep Phases 1–4 untouched.** Ordering lives on its own routes or in an overlay. The single-page scroll experience stays the landing page.
- The flavour the visitor is looking at carries into ordering. For example, clicking "Order Now" while Section 2 shows Dark Mocha opens Dark Mocha.
- The cart persists across reloads (local storage) until checkout completes.
- Same visual language: Cormorant + Inter, per-flavour palettes, existing motion style. Reduced-motion is respected.

---

## 3. Architecture

### Front end (no new frameworks needed)
- **Routing:** add a lightweight client router (e.g. React Router) for `/`, `/product/:flavour`, `/cart` (mobile), `/checkout`, `/order/:id`. The landing page stays the current component tree. Hash links (`#flavours` etc.) keep working.
  - Static hosting needs an SPA fallback: a Vercel rewrite plus a Netlify `_redirects` entry.
- **State:** a small `CartProvider` (React context + reducer) holding `{ productId, optionId, qty }` lines. It persists to `localStorage`. Totals are derived from the product catalogue, never stored.
- **Product catalogue:** one typed source of truth, `src/data/products.ts`. Flavour IDs, names, canonical copy and artwork references live there, and are refactored out of the four section components so sections and shop can't drift apart. Commerce fields (price, sizes, SKU, stock) start as **explicitly empty/`null`**, and the UI shows "Pricing coming soon" until real data is supplied.
- **New components:** `ProductDetail`, `FlavourPicker` (shared), `CartDrawer`, `CartLine`, `QuantityStepper`, `CheckoutForm` (steps), `OrderSummary`, `OrderConfirmation`.
- **Wire existing placeholders:** "Order Now" → product detail; bag icon → cart drawer with an item-count badge.
- **Performance:** load the ordering routes on demand so the landing page doesn't grow. They must not load the 92 MiB of brewing frames.

### Commerce back end (decision D1, nothing connected without approval)
The site is purely static today, so checkout needs one of these:

| Option | What it means | Server code here | Notes |
|---|---|---|---|
| **A. Hosted checkout** (e.g. Stripe Checkout, Shopify Checkout, Razorpay) | The cart redirects to the provider's checkout page; it returns to our confirmation page | One small serverless function to create the session (Vercel function) | Least PCI/compliance burden; the provider handles payment, and often tax and shipping |
| **B. Headless commerce platform** (e.g. Shopify Storefront API) | Products, prices, inventory and orders live in the platform; the site reads from it | Minimal or none | The business manages the catalogue in a dashboard |
| **C. Custom back end** | Own order database, payment intents, emails | Significant | Not recommended for a first release |
| **D. No online payment yet** | The "order" is an enquiry/pre-order request sent to the business | A form endpoint | Lets the flow ship before payment decisions are made |

Recommendation for review: **A or B**, chosen by where the business wants to manage products and orders. Until that's decided, Phase 8 can build the full front-end flow against a **mock checkout adapter** (behind one `CheckoutAdapter` interface) that clearly states "test mode, no payment taken".

---

## 4. Data requirements

### Per product (needed from you)
- Canonical name, short description, long description (pick from the existing copy or supply new)
- **Format** (cup / can / capsules / beans / ground …) and **options** (sizes or pack counts)
- **Price per option, and currency**
- SKU/ID per option, if a platform or warehouse uses them
- Ingredients, **allergens**, nutrition, caffeine (legal and food-labelling content: must come from the business)
- Availability / stock handling (track stock? allow pre-orders?)

### Order and checkout
- Countries/regions you sell to; shipping methods, rates, delivery times; free-shipping threshold (if any)
- Tax handling (prices inclusive or exclusive; who calculates)
- Payment methods to offer
- Minimum/maximum order quantity
- Whether guest checkout is allowed or accounts are required
- Customer data to collect (name, email, phone, address); consent text for marketing

### Policies and business details
- Returns/refunds, terms of sale, privacy policy, cookie policy
- Business legal name, address, support email/phone (for confirmation emails and footer)
- Order confirmation email: sender address, content, and who sends it (platform or us)

### Design
- Whether Figma has frames for product detail, cart, checkout and confirmation (desktop 1440×900 and mobile 390×844). If not, the plan is to design them **in the existing visual language**, and you review mock-ups before anything is built.

---

## 5. Missing decisions (to resolve before or during Phase 8)

| # | Decision | Blocks |
|---|---|---|
| D1 | Commerce approach: hosted checkout / headless platform / custom / enquiry-only; which provider | Checkout, confirmation, real totals |
| D2 | What is sold (format) and the options per flavour | Product detail, cart |
| D3 | Prices and currency | Any totals |
| D4 | Shipping regions, methods, rates | Checkout, totals |
| D5 | Tax treatment | Totals |
| D6 | Payment methods | Checkout |
| D7 | Policies (returns, terms, privacy) and business contact details | Checkout legal links, confirmation |
| D8 | Canonical product copy (which of the existing descriptions) | Product detail |
| D9 | Ordering designs: do Figma frames exist? | Visual build |
| D10 | Ingredients/allergens/nutrition content | Product detail (legal) |
| D11 | What Phases 5–7 were, and whether sections like Collections/About/Contact (already linked from the nav) are part of this phase | Navigation, scope |
| D12 | Where orders and customer data go, and who fulfils them | Back end, privacy |
| D13 | Hosting: stay on Vercel (functions available) or Netlify | Serverless function choice |

---

## 6. Implementation phases (after approval)

Each step ends with a typecheck and build, browser checks at 1440×900 and 390×844, a reduced-motion check, and a commit. Nothing is deployed without your go-ahead.

**8.1 Foundations (no commerce data needed)**
- Extract `src/data/products.ts` from the four sections, keeping all four sections working unchanged.
- Add a router with an SPA fallback config, and code-split ordering routes.
- `CartProvider` with local-storage persistence and unit-level checks.

**8.2 Product detail and flavour selection**
- Product page reusing the original cup artwork, per-flavour palette and world backdrop. Shared `FlavourPicker`.
- Hook up "Order Now", the Section 2 "Explore Coffee" and the Section 4 CTA to carry the chosen flavour.
- Option/price areas render a clear "coming soon" state until D2/D3 are supplied.

**8.3 Cart**
- Cart drawer from the bag icon (badge count), qty stepper, remove, empty state; a full-page cart on mobile.
- Subtotal appears only when real prices exist.

**8.4 Checkout front end (mock adapter)**
- Multi-step form (contact → address → delivery → review) with validation and accessibility (labels, errors, keyboard).
- `CheckoutAdapter` interface plus a **mock adapter, clearly labelled test mode, that takes no payment**.

**8.5 Order confirmation**
- Confirmation page from the adapter's result; clears the cart; covers the "what happens next" content (from D7).

**8.6 Commerce integration: only after explicit approval of D1, D3–D7**
- Implement the chosen provider adapter. Test-mode keys only, on a local or staging host, with no live payments.
- Serverless function (if needed) for session creation and webhook verification.
- End-to-end test in provider test mode, then a review with you **before any live keys or production deploy**.

**8.7 Polish and release prep**
- Motion consistent with Phases 1–4; reduced motion; performance budget for the ordering routes.
- Update the README (it currently says the selectors are manual and the brewing playback is scroll-driven, both changed in `52c305b`).
- Release checklist for your approval.

---

## 7. Risks and notes
- **Single source of truth:** today, flavour data is duplicated in four components. Extracting it first (8.1) prevents the shop and sections from contradicting each other.
- **Legal content:** allergen and nutrition info and policies must come from the business. The site should not ship ordering with placeholders for these.
- **Payment security:** use a provider-hosted payment UI so card data never touches this site.
- **Size:** keep ordering routes lightweight and independent of the brewing frames.
- **Backups:** the repository has no remote. Consider adding one before a larger phase.

---

## 8. Build status (phases 8.1–8.5 implemented with sample data)

At your request, the missing business details were **created as sample/placeholder values** so the flow could be built. They live in two files, and must be confirmed or replaced before launch:

- `src/data/store.ts`: currency (USD), 8% tax, shipping countries/methods/rates, payment method names, business name/contact, and policy text (shipping, returns, terms, privacy). `isSampleData` and `testMode` flags drive the "preview store" notice.
- `src/data/products.ts`: verified names, labels and copy, plus **sample** sizes (single / 4-pack / 12-pack), prices, SKUs, ingredients, allergens, nutrition and caffeine (each marked "(Sample)").

Built: client router (`src/shop/router.ts`), persistent cart (`cart.tsx`), cart drawer, product pages `/product/:flavour`, checkout `/checkout` with validation, test-mode mock adapter (`checkout.ts`, no payment and no network; orders are saved in the browser only), confirmation `/order/:id`, policies `/policies/:slug`, SPA fallbacks (`vercel.json`, `public/_redirects`), and single-cup images in `public/shop/cups/`. Hero "Order Now", the bag icons (with count badge) and Section 2 "Explore Coffee" are wired in. Shop code is a separate 16 kB bundle.

Still pending: 8.6 (real payment provider, only with approval), 8.7 (README update and release checklist), and every decision in section 5. Sample values now stand in for most of them.
