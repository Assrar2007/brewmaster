/**
 * PRODUCT CATALOGUE
 * ------------------------------------------------------------------
 * Verified from the existing site and original artwork:
 *   ids, names, cup labels, headlines, descriptions, tasting notes, palettes, artwork.
 * From the Figma "Coffee Vault" design (concept pricing in USD):
 *   price per cup, cup size, roast / intensity / sweetness, ingredient and allergen lines.
 */

export type FlavorId = "classic-espresso" | "vanilla-latte" | "dark-mocha" | "hazelnut-blend";

export type ProductOption = {
  id: string;
  label: string;
  detail: string;
  price: number;
  sku: string;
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
  profile: { roast: "Dark" | "Medium"; intensity: number; sweetness: number };
  details: { ingredients: string; allergens: string };
};

const cup = (code: string, ml: number, price: number): ProductOption[] => [
  { id: "cup", label: "One crafted cup", detail: `${ml} ml`, price, sku: `BM-${code}` },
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
    options: cup("ESP", 240, 5),
    profile: { roast: "Dark", intensity: 5, sweetness: 1 },
    details: {
      ingredients: "Coffee and water. Served hot, with a naturally rich crema. No milk added.",
      allergens: "No milk added.",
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
    options: cup("VAN", 350, 6),
    profile: { roast: "Medium", intensity: 2, sweetness: 4 },
    details: {
      ingredients: "Espresso with silky milk and vanilla.",
      allergens: "Contains milk.",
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
    options: cup("MOC", 350, 6.5),
    profile: { roast: "Dark", intensity: 4, sweetness: 3 },
    details: {
      ingredients: "Espresso with dark chocolate and milk.",
      allergens: "Contains milk.",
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
    options: cup("HAZ", 350, 6),
    profile: { roast: "Medium", intensity: 3, sweetness: 3 },
    details: {
      ingredients: "Espresso with toasted hazelnut and caramel.",
      allergens: "Contains hazelnut.",
    },
  },
];

export function getProduct(id: string | undefined) {
  return products.find((product) => product.id === id);
}

export function getOption(product: Product, optionId: string) {
  return product.options.find((option) => option.id === optionId);
}
