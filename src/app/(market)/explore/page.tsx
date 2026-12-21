import { Suspense } from "react";
import { DiscoveryPanel } from "@/components/marketplace/DiscoveryPanel";
import { ComparisonLink } from "@/features/selections/ProductActions";
import { PageBanner } from "@/components/marketplace/PageBanner";
import styles from "@/components/marketplace/Discovery.module.css";

export const metadata = {
  title: "Explore Products | Nexora",
  description: "Browse digital products and discover independent creators on Nexora.",
};

export default function Explore({ searchParams }: PageProps<"/explore">) {
  return (
    <main className={styles.market}>
      <PageBanner label="Explore Products" title="Explore Products"
        description="Browse templates, illustrations, code and more from independent creators." />
      <section id="discover" className={styles.panel + " " + styles.explore} tabIndex={-1} aria-label="Product discovery">
        <ComparisonLink />
        <Suspense fallback={<p className={styles.loading} role="status">Loading products…</p>}>
          <DiscoveryPanel searchParams={searchParams} explore />
        </Suspense>
      </section>
    </main>
  );
}
