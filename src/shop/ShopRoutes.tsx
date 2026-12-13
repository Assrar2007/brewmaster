import { getProduct } from "../data/products";
import CheckoutPage from "./CheckoutPage";
import { NotFound, OrderConfirmation, PolicyPage } from "./InfoPages";
import CoffeeVault from "./CoffeeVault";
import type { Route } from "./router";

/** Every non-home page. Loaded on demand so the landing page bundle stays the same size. */
export default function ShopRoutes({ route }: { route: Exclude<Route, { name: "home" } | { name: "lab" } | { name: "story" }> }) {
  switch (route.name) {
    case "product": {
      const product = getProduct(route.id);
      return product ? <CoffeeVault initial={product.id} /> : <NotFound message="We don't have that flavour." />;
    }
    case "vault": {
      return <CoffeeVault />;
    }
    case "checkout":
      return <CheckoutPage />;
    case "order":
      return <OrderConfirmation id={route.id} />;
    case "policy":
      return <PolicyPage slug={route.slug} />;
    default:
      return <NotFound />;
  }
}
