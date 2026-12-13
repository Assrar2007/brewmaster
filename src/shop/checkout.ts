import { shippingCost, store, type PaymentMethodId, type ShippingMethodId } from "../data/store";
import type { ResolvedLine } from "./cart";

export type Customer = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  marketingOptIn: boolean;
};

export type Totals = { subtotal: number; shipping: number; tax: number; total: number };

export type Order = {
  id: string;
  createdAt: string;
  testMode: boolean;
  customer: Customer;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  lines: Array<{ productId: string; name: string; optionLabel: string; sku: string; quantity: number; unitPrice: number; lineTotal: number; image: string }>;
  totals: Totals;
};

const round = (value: number) => Math.round(value * 100) / 100;

export function calculateTotals(subtotal: number, shippingMethod: ShippingMethodId): Totals {
  const shipping = shippingCost(shippingMethod, subtotal);
  const tax = round(subtotal * store.taxRate);
  return { subtotal: round(subtotal), shipping, tax, total: round(subtotal + shipping + tax) };
}

/**
 * Every payment provider would sit behind this interface. Only the mock exists:
 * no payment service is connected and no data leaves the browser.
 */
export interface CheckoutAdapter {
  placeOrder(input: { customer: Customer; lines: ResolvedLine[]; shippingMethod: ShippingMethodId; paymentMethod: PaymentMethodId }): Promise<Order>;
  getOrder(id: string): Order | undefined;
}

const ORDERS_KEY = "brewmaster.orders.v1";

function readOrders(): Record<string, Order> {
  try {
    return JSON.parse(window.localStorage.getItem(ORDERS_KEY) ?? "{}") as Record<string, Order>;
  } catch {
    return {};
  }
}

export const mockCheckout: CheckoutAdapter = {
  async placeOrder({ customer, lines, shippingMethod, paymentMethod }) {
    // Simulate a short round trip so the UI's pending state can be seen.
    await new Promise((resolve) => setTimeout(resolve, 900));
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const id = `BM-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    const order: Order = {
      id,
      createdAt: new Date().toISOString(),
      testMode: true,
      customer,
      shippingMethod,
      paymentMethod,
      lines: lines.map((line) => ({
        productId: line.productId,
        name: line.product.name,
        optionLabel: `${line.option.label} · ${line.option.detail}`,
        sku: line.option.sku,
        quantity: line.quantity,
        unitPrice: line.option.price,
        lineTotal: line.lineTotal,
        image: line.product.image,
      })),
      totals: calculateTotals(subtotal, shippingMethod),
    };
    const orders = readOrders();
    orders[id] = order;
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order;
  },
  getOrder(id) {
    return readOrders()[id];
  },
};
