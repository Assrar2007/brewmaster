/**
 * PRODUCT CATALOGUE
 * ------------------------------------------------------------------
 * Verified from the existing site and original artwork:
 *   ids, names, cup labels, headlines, descriptions, tasting notes, palettes, artwork.
 * SAMPLE / PLACEHOLDER (created for the ordering flow, must be confirmed before launch):
 *   format, sizes, prices, SKUs, ingredients, allergens, nutrition, caffeine.
 */

export type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";

export type ProductOption = {
  id: string;
  label: string;
  detail: string;
  price: number; // sample
  sku: string; // sample
};

export type Product = {
  id: FlavorId;
  name: string;
  cupLabel: string;
  headline: string;
  description: string;
  tastingNotes: string[];
  character: string;
  image: string;
  palette: { background: string; deep: string; accent: string; text: string; button: string; buttonText: string };
  options: ProductOption[];
  details: { ingredients: string; allergens: string; nutrition: string; caffeine: string };
};

const sizes = (code: string, single: number, four: number, twelve: number): ProductOption[] => [
  { id: "single", label: "Single cup", detail: "350 ml", price: single, sku: `BM-${code}-01` },
  { id: "pack-4", label: "4-pack", detail: "4 × 350 ml", price: four, sku: `BM-${code}-04` },
  { id: "pack-12", label: "12-pack", detail: "12 × 350 ml · best value", price: twelve, sku: `BM-${code}-12` },
];

export const products: Product[] = [
  {
    id: "classic-espresso",
    name: "Classic Espresso",
    cupLabel: "Bold Aroma · Rich Taste",
    headline: "Boldness in Every Drop.",
    description:
      "Deeply roasted. Beautifully intense. A full-bodied espresso with a velvet crema and a finish that stays with you.",
    tastingNotes: ["Dark roast", "Roasted almond", "Velvet crema"],
    character: "Bold & intense",
    image: "/shop/cups/classic-espresso.webp",
    palette: { background: "#743b28", deep: "#28170f", accent: "#b96c42", text: "#f7ebd8", button: "#f7ebd8", buttonText: "#28170f" },
    options: sizes("ESP", 4.5, 16, 45),
    details: {
      ingredients: "Brewed espresso coffee (water, arabica coffee). (Sample)",
      allergens: "No major allergens. Produced in a facility that also handles milk and tree nuts. (Sample)",
      nutrition: "Per 350 ml: 10 kcal, 0 g fat, 0 g sugar. (Sample)",
      caffeine: "approx. 180 mg per cup (sample)",
    },
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    cupLabel: "Smooth & Creamy",
    headline: "A Little Golden Indulgence.",
    description:
      "Silky milk meets aromatic espresso and delicate vanilla. A soft, golden escape, made for moments worth slowing down for.",
    tastingNotes: ["Vanilla bean", "Silky milk", "Golden sweetness"],
    character: "Smooth & creamy",
    image: "/shop/cups/vanilla-latte.webp",
    palette: { background: "#c5995e", deep: "#362014", accent: "#f5dfad", text: "#362014", button: "#362014", buttonText: "#f7ebd8" },
    options: sizes("VAN", 5, 18, 50),
    details: {
      ingredients: "Milk, brewed espresso coffee, cane sugar, natural vanilla flavour. (Sample)",
      allergens: "Contains milk. (Sample)",
      nutrition: "Per 350 ml: 190 kcal, 6 g fat, 24 g sugar. (Sample)",
      caffeine: "approx. 120 mg per cup (sample)",
    },
  },
  {
    id: "dark-mocha",
    name: "Dark Mocha",
    cupLabel: "Intense & Chocolatey",
    headline: "Give In to the Dark.",
    description:
      "Intense espresso wrapped in deep, dark chocolate. Rich cocoa, a satin finish, and just enough sweetness to draw you in.",
    tastingNotes: ["Dark cocoa", "Rich espresso", "Satin finish"],
    character: "Intense & chocolatey",
    image: "/shop/cups/dark-mocha.webp",
    palette: { background: "#35201b", deep: "#180f0d", accent: "#805039", text: "#f7ebd8", button: "#f7ebd8", buttonText: "#28170f" },
    options: sizes("MOC", 5, 18, 50),
    details: {
      ingredients: "Milk, brewed espresso coffee, dark chocolate (cocoa mass, sugar, cocoa butter), cane sugar. (Sample)",
      allergens: "Contains milk. May contain soy. (Sample)",
      nutrition: "Per 350 ml: 230 kcal, 8 g fat, 28 g sugar. (Sample)",
      caffeine: "approx. 140 mg per cup (sample)",
    },
  },
  {
    id: "hazelnut-blend",
    name: "Hazelnut Blend",
    cupLabel: "Nutty & Smooth",
    headline: "Naturally Rich. Simply Irresistible.",
    description:
      "Toasted hazelnut, mellow espresso, and a ribbon of caramel. A warm, rounded blend with a wonderfully smooth soul.",
    tastingNotes: ["Toasted hazelnut", "Caramel", "Mellow roast"],
    character: "Nutty & smooth",
    image: "/shop/cups/hazelnut-blend.webp",
    palette: { background: "#43482a", deep: "#202718", accent: "#86835a", text: "#f7ebd8", button: "#f7ebd8", buttonText: "#28170f" },
    options: sizes("HAZ", 5, 18, 50),
    details: {
      ingredients: "Milk, brewed espresso coffee, cane sugar, hazelnut paste, caramel. (Sample)",
      allergens: "Contains milk and tree nuts (hazelnut). (Sample)",
      nutrition: "Per 350 ml: 210 kcal, 7 g fat, 25 g sugar. (Sample)",
      caffeine: "approx. 130 mg per cup (sample)",
    },
  },
];

export function getProduct(id: string | undefined) {
  return products.find((product) => product.id === id);
}

export function getOption(product: Product, optionId: string) {
  return product.options.find((option) => option.id === optionId);
}
