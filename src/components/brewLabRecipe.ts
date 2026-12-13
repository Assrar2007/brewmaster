/**
 * Brew Lab recipe model. Labels, defaults and formula wording come from the Figma
 * "Section 5" frames (Compose / Transform / Your signature).
 */

export type Foundation = "espresso" | "latte" | "mocha" | "hazelnut";
export type Milk = "none" | "whole" | "oat" | "almond";
export type Sweetness = 0 | 25 | 50 | 75;
export type Shots = 1 | 2 | 3;
export type Topping = "none" | "cinnamon" | "cocoa" | "hazelnut";

export type Recipe = { foundation: Foundation; milk: Milk; sweetness: Sweetness; shots: Shots; topping: Topping };

export const foundations: Array<{ id: Foundation; name: string; productId: string; character: string }> = [
  { id: "espresso", name: "Espresso", productId: "classic-espresso", character: "Pure intensity. Velvet crema. Nothing in the way." },
  { id: "latte", name: "Latte", productId: "vanilla-latte", character: "Soft oat milk. A warm whisper of cinnamon." },
  { id: "mocha", name: "Mocha", productId: "dark-mocha", character: "Dark chocolate. Full-bodied coffee. A silk finish." },
  { id: "hazelnut", name: "Hazelnut", productId: "hazelnut-blend", character: "Toasted hazelnut. Silky oat. A little alchemy." },
];

/** Each foundation opens with the recipe shown in its Figma frame. */
export const defaults: Record<Foundation, Recipe> = {
  espresso: { foundation: "espresso", milk: "none", sweetness: 0, shots: 3, topping: "none" },
  latte: { foundation: "latte", milk: "oat", sweetness: 25, shots: 1, topping: "cinnamon" },
  mocha: { foundation: "mocha", milk: "whole", sweetness: 50, shots: 2, topping: "cocoa" },
  hazelnut: { foundation: "hazelnut", milk: "oat", sweetness: 25, shots: 2, topping: "hazelnut" },
};

export const milkOptions: Array<{ id: Milk; label: string }> = [
  { id: "none", label: "None" },
  { id: "whole", label: "Whole" },
  { id: "oat", label: "Oat" },
  { id: "almond", label: "Almond" },
];
export const sweetnessOptions: Sweetness[] = [0, 25, 50, 75];
export const shotOptions: Shots[] = [1, 2, 3];
export const toppingOptions: Array<{ id: Topping; label: string }> = [
  { id: "none", label: "None" },
  { id: "cinnamon", label: "Cinnamon" },
  { id: "cocoa", label: "Cocoa" },
  { id: "hazelnut", label: "Hazelnut" },
];

const milkVolume: Record<Foundation, number> = { espresso: 120, latte: 180, mocha: 150, hazelnut: 160 };
const syrup: Record<Sweetness, number> = { 0: 0, 25: 5, 50: 10, 75: 15 };
const sweetWord: Record<Sweetness, string> = { 0: "Unsweetened", 25: "Light", 50: "Medium", 75: "Sweet" };
const shotWord: Record<Shots, string> = { 1: "Soft", 2: "Balanced", 3: "Intense" };
const toppingName: Record<Topping, string> = { none: "None", cinnamon: "Cinnamon", cocoa: "Cocoa", hazelnut: "Crushed hazelnuts" };

export const espressoMl = (r: Recipe) => r.shots * 30;
const milkMl = (r: Recipe) => (r.milk === "none" ? 0 : milkVolume[r.foundation]);

export function formula(r: Recipe) {
  const parts = [`${espressoMl(r)} ml espresso`];
  if (r.milk !== "none") parts.push(`${milkMl(r)} ml ${r.milk} milk`);
  if (r.foundation === "mocha") parts.push("20 g dark chocolate");
  if (r.foundation === "hazelnut") parts.push("15 ml hazelnut infusion");
  if (syrup[r.sweetness]) parts.push(`${syrup[r.sweetness]} ml syrup`);
  parts.push(r.topping === "none" ? "No toppings" : toppingName[r.topping]);
  const total = espressoMl(r) + milkMl(r) + syrup[r.sweetness] + (r.foundation === "mocha" ? 20 : 0) + (r.foundation === "hazelnut" ? 15 : 0);
  const meta = `${total} ml / HOT · ${r.sweetness}% SWEETNESS · ${r.shots} SHOT${r.shots > 1 ? "S" : ""}`;
  return { line: parts.join(" · "), meta };
}

export const status = {
  milk: (r: Recipe) => (r.milk === "none" ? "No milk" : `${capital(r.milk)} · ${milkMl(r)} ml`),
  sweetness: (r: Recipe) => `${r.sweetness}% · ${sweetWord[r.sweetness]}`,
  shots: (r: Recipe) => `${r.shots} shot${r.shots > 1 ? "s" : ""} · ${shotWord[r.shots]}`,
  topping: (r: Recipe) => toppingName[r.topping],
};

/** Short summary used under the button and in the reveal footer. */
export const summary = (r: Recipe) =>
  [foundationName(r), r.milk === "none" ? "No milk" : capital(r.milk), shotWord[r.shots], `${sweetWord[r.sweetness]} sweetness`].join(" · ");

export const footerSummary = (r: Recipe) =>
  [foundationName(r), r.milk === "none" ? "NO MILK" : r.milk, `${r.sweetness}% SWEET`, `${r.shots} SHOT${r.shots > 1 ? "S" : ""}`, toppingName[r.topping]]
    .join(" / ")
    .toUpperCase();

const signatureWord: Record<Foundation, string> = { espresso: "Ebony", latte: "Ivory", mocha: "Velvet", hazelnut: "Amber" };
const codePrefix: Record<Foundation, string> = { espresso: "ES", latte: "LT", mocha: "MC", hazelnut: "HZ" };

/** Deterministic name: the Figma default (Hazelnut, oat, 25%, 2 shots, hazelnut) is "Amber No. 24" / HZ-024. */
export function signature(r: Recipe) {
  const fi = foundations.findIndex((f) => f.id === r.foundation);
  const mi = milkOptions.findIndex((m) => m.id === r.milk);
  const si = sweetnessOptions.indexOf(r.sweetness);
  const ti = toppingOptions.findIndex((t) => t.id === r.topping);
  const n = ((41 + fi * 11 + r.shots * 3 + si * 4 + mi * 2 + ti * 5) % 89) + 10;
  return { name: `${signatureWord[r.foundation]} No. ${n}`, code: `${codePrefix[r.foundation]}-${String(n).padStart(3, "0")}` };
}

export function description(r: Recipe) {
  const lead =
    r.topping === "cinnamon" ? "A warm whisper of cinnamon"
    : r.topping === "cocoa" ? "Dark cocoa"
    : r.topping === "hazelnut" ? "Toasted hazelnut"
    : { espresso: "Pure extraction", latte: "Smooth espresso", mocha: "Dark chocolate", hazelnut: "Toasted hazelnut" }[r.foundation];
  const shot = { 1: "a single", 2: "a double", 3: "a triple" }[r.shots];
  const milk = r.milk === "none" ? "kept bold and unsoftened" : `softened with ${r.milk} milk`;
  const sweet = { 0: "", 25: " and a delicate touch of sweetness", 50: " and a gentle sweetness", 75: " and a generous sweetness" }[r.sweetness];
  return `${lead} meets ${shot} espresso, ${milk}${sweet}.`;
}

/** Wording for the Transform step, e.g. "Oat milk folds into espresso. Hazelnut follows." */
export function transformLine(r: Recipe) {
  const first = r.milk === "none" ? "Espresso gathers its crema." : `${capital(r.milk)} milk folds into espresso.`;
  const second = r.topping === "none" ? "" : ` ${toppingOptions.find((t) => t.id === r.topping)!.label} follows.`;
  return `${first}${second} Your signature is taking shape.`;
}

export const foundationName = (r: Recipe) => foundations.find((f) => f.id === r.foundation)!.name;
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Section 4 world ids map onto Brew Lab foundations. */
export const foundationForWorld: Record<string, Foundation> = {
  "classic-espresso": "espresso",
  "vanilla-latte": "latte",
  "dark-mocha": "mocha",
  "hazelnut-blend": "hazelnut",
};
