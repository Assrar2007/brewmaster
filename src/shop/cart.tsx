import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { getOption, getProduct, type FlavorId, type Product, type ProductOption } from "../data/products";
import { store } from "../data/store";

export type CartLine = { productId: FlavorId; optionId: string; quantity: number };
export type ResolvedLine = CartLine & { product: Product; option: ProductOption; lineTotal: number };

type Action =
  | { type: "add"; line: CartLine }
  | { type: "setQuantity"; productId: FlavorId; optionId: string; quantity: number }
  | { type: "remove"; productId: FlavorId; optionId: string }
  | { type: "clear" };

const STORAGE_KEY = "brewmaster.cart.v1";
const clamp = (quantity: number) => Math.max(1, Math.min(store.maxQuantityPerLine, Math.round(quantity)));
const same = (a: CartLine, productId: string, optionId: string) => a.productId === productId && a.optionId === optionId;

function reducer(lines: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "add": {
      const existing = lines.find((line) => same(line, action.line.productId, action.line.optionId));
      if (existing) {
        return lines.map((line) => (line === existing ? { ...line, quantity: clamp(line.quantity + action.line.quantity) } : line));
      }
      return [...lines, { ...action.line, quantity: clamp(action.line.quantity) }];
    }
    case "setQuantity":
      return lines.map((line) => (same(line, action.productId, action.optionId) ? { ...line, quantity: clamp(action.quantity) } : line));
    case "remove":
      return lines.filter((line) => !same(line, action.productId, action.optionId));
    case "clear":
      return [];
  }
}

function loadLines(): CartLine[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as CartLine[];
    // Drop anything that no longer matches the catalogue.
    return Array.isArray(raw)
      ? raw.filter((line) => {
          const product = getProduct(line.productId);
          return product && getOption(product, line.optionId) && Number.isFinite(line.quantity);
        }).map((line) => ({ ...line, quantity: clamp(line.quantity) }))
      : [];
  } catch {
    return [];
  }
}

type CartContextValue = {
  lines: ResolvedLine[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (line: CartLine) => void;
  setQuantity: (productId: FlavorId, optionId: string, quantity: number) => void;
  remove: (productId: FlavorId, optionId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, loadLines);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const resolved = useMemo<ResolvedLine[]>(
    () =>
      lines.flatMap((line) => {
        const product = getProduct(line.productId);
        const option = product && getOption(product, line.optionId);
        return product && option ? [{ ...line, product, option, lineTotal: option.price * line.quantity }] : [];
      }),
    [lines],
  );

  const add = useCallback((line: CartLine) => {
    dispatch({ type: "add", line });
    setOpen(true);
  }, []);

  const value: CartContextValue = {
    lines: resolved,
    itemCount: resolved.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: Math.round(resolved.reduce((sum, line) => sum + line.lineTotal, 0) * 100) / 100,
    isOpen,
    open: useCallback(() => setOpen(true), []),
    close: useCallback(() => setOpen(false), []),
    add,
    setQuantity: useCallback((productId, optionId, quantity) => dispatch({ type: "setQuantity", productId, optionId, quantity }), []),
    remove: useCallback((productId, optionId) => dispatch({ type: "remove", productId, optionId }), []),
    clear: useCallback(() => dispatch({ type: "clear" }), []),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
