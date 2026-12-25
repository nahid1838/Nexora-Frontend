import Link from "next/link";
import { getCatalogPage } from "./getCatalogPage";
import { ProductCard } from "./ProductCard";
import styles from "./MarketplaceHighlights.module.css";

export async function RecentlyAdded() {
  // The public catalog returns approved products newest first, independent of search filters.
  const result = await getCatalogPage();
  if (!result) {
    return (
      <div id="recent" className={styles.error} role="status">
        <p>Recently added products are unavailable right now.</p>
        <form action="/#recent"><button>Try again</button></form>
      </div>
    );
  }

  const products = result.products.slice(0, 4);
  return (
    <div className={styles.highlights}>
      <section id="recent" aria-labelledby="recent-title">
        <div className={styles.heading}>
          <h2 id="recent-title">Recently <span>Added</span></h2>
          <Link href="/explore?sort=recent#discover" aria-label="View all recently added products">View All →</Link>
        </div>
        {products.length ? (
          <div className={styles.products}>
            {products.map(product => <ProductCard key={product.id} product={product} compact />)}
          </div>
        ) : <p className={styles.empty}>New products will appear here once approved.</p>}
      </section>
    </div>
  );
}
