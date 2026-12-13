import { lazy, Suspense } from "react";
import DesktopHero from "./components/DesktopHero";
import MobileHero from "./components/MobileHero";
import FlavourWorld from "./components/FlavourWorld";
import BrewingExperience from "./components/BrewingExperience";
import CoffeeMultiverse from "./components/CoffeeMultiverse";
import { CartProvider } from "./shop/cart";
import CartDrawer from "./shop/CartDrawer";
import { useRoute } from "./shop/router";
import styles from "./App.module.css";

// Shop pages load only when visited, so the landing experience stays as light as before.
const ShopRoutes = lazy(() => import("./shop/ShopRoutes"));
const BrewLab = lazy(() => import("./components/BrewLab"));
const StoryPage = lazy(() => import("./components/StoryPage"));

function Landing() {
  return (
    <main id="home" className={styles.page}>
      <DesktopHero />
      <MobileHero />
      <FlavourWorld />
      <BrewingExperience />
      <CoffeeMultiverse />
    </main>
  );
}

export default function App() {
  const route = useRoute();
  return (
    <CartProvider>
      {route.name === "home" ? (
        <Landing />
      ) : route.name === "story" ? (
        <Suspense fallback={<div style={{ minHeight: "100svh", background: "#0d0907" }} />}>
          <StoryPage />
        </Suspense>
      ) : route.name === "lab" ? (
        <Suspense fallback={<div style={{ minHeight: "100svh", background: "#0b0806" }} />}>
          <BrewLab />
        </Suspense>
      ) : (
        <Suspense fallback={<div style={{ minHeight: "100svh", background: "#28170f" }} />}>
          <ShopRoutes route={route} />
        </Suspense>
      )}
      <CartDrawer />
    </CartProvider>
  );
}
