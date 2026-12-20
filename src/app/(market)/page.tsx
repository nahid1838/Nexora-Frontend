import { Suspense } from "react";
import { MarketplaceHero } from "@/components/marketplace/MarketplaceHero";
import { DiscoveryPanel } from "@/components/marketplace/DiscoveryPanel";
import { MarketplaceHighlights } from "@/components/marketplace/MarketplaceHighlights";
import { WhyChooseNexora } from "@/components/marketplace/WhyChooseNexora";
import { RecentlyAdded } from "@/components/marketplace/RecentlyAdded";
import { CustomerReviews } from "@/components/marketplace/CustomerReviews";
import { SellerCta } from "@/components/marketplace/SellerCta";
import { getHighlights } from "@/components/marketplace/getHighlights";
import styles from "@/components/marketplace/Discovery.module.css";

export default function Home({ searchParams }: PageProps<"/">) {
  // Both sections read the same response without delaying the hero.
  const highlightsPromise = getHighlights(searchParams);
  return (
    <main className={styles.market}>
      <MarketplaceHero />
      <section id="discover" tabIndex={-1} aria-label="Product discovery" className={styles.panel}>
        <Suspense fallback={<p className={styles.loading} role="status">Loading marketplace…</p>}>
          <DiscoveryPanel searchParams={searchParams} />
        </Suspense>
      </section>
      <Suspense fallback={<p role="status" className={styles.loading}>Loading marketplace highlights…</p>}>
        <MarketplaceHighlights highlightsPromise={highlightsPromise} />
      </Suspense>
      <WhyChooseNexora />
      <Suspense fallback={<p role="status" className={styles.loading}>Loading new products…</p>}>
        <RecentlyAdded />
      </Suspense>
      <Suspense fallback={<p role="status" className={styles.loading}>Loading customer reviews…</p>}>
        <CustomerReviews highlightsPromise={highlightsPromise} />
      </Suspense>
      <SellerCta />
    </main>
  );
}
