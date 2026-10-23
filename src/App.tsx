import DesktopHero from "./components/DesktopHero";
import MobileHero from "./components/MobileHero";
import styles from "./App.module.css";

export default function App() {
  return (
    <main className={styles.page}>
      <DesktopHero />
      <MobileHero />
    </main>
  );
}
