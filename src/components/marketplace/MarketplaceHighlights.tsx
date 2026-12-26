import Link from "next/link";
import type { HighlightsProps } from "./getHighlights";
import { CreatorPhoto } from "./CreatorPhoto";
import { ProductCard } from "./ProductCard";
import styles from "./MarketplaceHighlights.module.css";

export async function MarketplaceHighlights({ highlightsPromise }: HighlightsProps) {
  const highlights = await highlightsPromise;
  if (!highlights) return (
    <div className={styles.error} role="status">
      <p>Trending products and creators are unavailable right now.</p>
      <form action="/#highlights"><button>Try again</button></form>
    </div>
  );

  const { trending, creators } = highlights;
  return (
    <div className={styles.highlights} id="highlights">
      <section aria-labelledby="trending-title">
        <div className={styles.heading}>
          <h2 id="trending-title">Trending <span>Products</span></h2>
          <Link href="/explore?sort=best#discover" aria-label="View all best sellers">View All →</Link>
        </div>
        {trending.length ? (
          <div className={styles.products}>
            {trending.map(product => <ProductCard key={product.id} product={product} trending compact />)}
          </div>
        ) : <p className={styles.empty}>Trending products will appear here after the first verified sales.</p>}
      </section>
      <section id="creators" aria-labelledby="creators-title">
        <div className={styles.heading}>
          <h2 id="creators-title">Featured <span>Creators</span></h2>
          <Link href="/creators" aria-label="View all creators">View All →</Link>
        </div>
        {creators.length ? (
          <ul className={styles.creators}>
            {creators.map(creator => (
              <li key={creator.id} className={styles.creator}>
                <CreatorPhoto name={creator.name} image={creator.image} />
                <h3 title={creator.name}>{creator.name}</h3>
                <p>{creator.productCount} {creator.productCount === 1 ? "product" : "products"}</p>
                <Link href={"/creators/" + creator.id} prefetch={false}
                  aria-label={"Visit Store for " + creator.name}>Visit Store <span aria-hidden="true">↗</span></Link>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>Meet our creators here once their first products are approved.</p>}
      </section>
    </div>
  );
}
