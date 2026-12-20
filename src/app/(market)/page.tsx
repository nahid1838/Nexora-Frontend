import { Suspense } from "react";
import { FeaturedProducts } from "@/components/marketplace/FeaturedProducts";
import ui from "@/components/ui/public.module.css";
import styles from "@/components/marketplace/ProductCard.module.css";

export default function Home() {
  return (
    <main className={styles.market}>
      <div className={ui.section}>
        <p className={ui.label}>Nexora marketplace</p>
        <h1 className={ui.heading}>Featured <span className={styles.accent}>products</span></h1>
        <Suspense fallback={<p role="status" className={styles.loading}>Loading products…</p>}>
          <FeaturedProducts />
        </Suspense>
      </div>
    </main>
  );
}
