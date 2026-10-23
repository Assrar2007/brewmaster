import DesktopHero from "./components/DesktopHero";
import MobileHero from "./components/MobileHero";
import FlavourWorld from "./components/FlavourWorld";
import styles from "./App.module.css";

export default function App() {
  return (
    <main className={styles.page}>
      <DesktopHero />
      <MobileHero />
      <FlavourWorld />
    </main>
  );
}
