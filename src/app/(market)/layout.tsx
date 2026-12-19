import { Navbar } from "@/components/navigation/Navbar";
import styles from "@/components/navigation/navbar.module.css";

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.market}>
      <a href="#market-content" className={styles.skip}>Skip to content</a>
      <Navbar />
      <div id="market-content" tabIndex={-1}>{children}</div>
    </div>
  );
}
