import DesktopHero from "./components/DesktopHero";
import MobileHero from "./components/MobileHero";
import FlavourWorld from "./components/FlavourWorld";
import BrewingExperience from "./components/BrewingExperience";
import CoffeeMultiverse from "./components/CoffeeMultiverse";
import styles from "./App.module.css";

export default function App() {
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
