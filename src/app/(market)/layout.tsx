import { Suspense } from "react";
import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import styles from "@/components/navigation/navbar.module.css";

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.market} id="market-top" tabIndex={-1}>
      <a href="#market-content" className={styles.skip}>Skip to content</a>
      <Suspense fallback={<div className={styles.header} aria-hidden="true"><div className={styles.bar} /></div>}>
        <Navbar />
      </Suspense>
      <div id="market-content" tabIndex={-1}>{children}</div>
      <Footer />
    </div>
  );
}
