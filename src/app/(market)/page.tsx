import { Suspense } from "react";
import { MarketplaceHero } from "@/components/marketplace/MarketplaceHero";
import { DiscoveryPanel } from "@/components/marketplace/DiscoveryPanel";
import styles from "@/components/marketplace/Discovery.module.css";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className={styles.market}>
      <MarketplaceHero />
      <section id="discover" tabIndex={-1} aria-label="Product discovery" className={styles.panel}>
        <Suspense fallback={<p className={styles.loading} role="status">Loading marketplace…</p>}>
          <DiscoveryPanel searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
