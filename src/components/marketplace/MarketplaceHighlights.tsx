import Link from "next/link";
import { serverApi } from "@/lib/api/server";
import type { ApiResult } from "@/lib/api/client";
import { CreatorPhoto } from "./CreatorPhoto";
import { ProductCard, type ProductSummary } from "./ProductCard";
import styles from "./MarketplaceHighlights.module.css";

type Highlights = {
  trending: ProductSummary[];
  creators: { id: string; name: string; image: string | null; productCount: number }[];
  moreCreators: boolean;
};

async function getHighlights(creatorPage: number) {
  try {
    const params = creatorPage ? { creatorPage } : {};
    const { data } = await serverApi.get<ApiResult<Highlights>>("/home", { params });
    return data.data;
  } catch {
    return null;
  }
}

export async function MarketplaceHighlights({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { creatorPage } = await searchParams;
  const page = typeof creatorPage === "string" && /^[1-9]\d{0,6}$/.test(creatorPage) ? Number(creatorPage) : 0;
  const highlights = await getHighlights(page);
  if (!highlights) return (
    <div className={styles.error} role="status">
      <p>Trending products and creators are unavailable right now.</p>
      <form action="/#highlights"><button>Try again</button></form>
    </div>
  );

  const { trending, creators, moreCreators } = highlights;
  return (
    <div className={styles.highlights} id="highlights">
      <section aria-labelledby="trending-title">
        <div className={styles.heading}>
          <h2 id="trending-title">Trending <span>Products</span></h2>
          <Link href="/?sort=best#discover" aria-label="View all best sellers">View All →</Link>
        </div>
        {trending.length ? (
          <div className={styles.products}>
            {trending.map(product => <ProductCard key={product.id} product={product} trending />)}
          </div>
        ) : <p className={styles.empty}>Trending products will appear here after the first verified sales.</p>}
      </section>
      <section id="creators" aria-labelledby="creators-title">
        <div className={styles.heading}>
          <h2 id="creators-title">{page ? "All" : "Featured"} <span>Creators</span></h2>
          {page ? <Link href="/#creators">Show featured</Link> :
            <Link href="/?creatorPage=1#creators" aria-label="View all creators">View All →</Link>}
        </div>
        {creators.length ? (
          <ul className={styles.creators}>
            {creators.map(creator => (
              <li key={creator.id} className={styles.creator}>
                <CreatorPhoto name={creator.name} image={creator.image} />
                <h3 title={creator.name}>{creator.name}</h3>
                <p>{creator.productCount} {creator.productCount === 1 ? "product" : "products"}</p>
                <Link href={"/?sellerId=" + creator.id + "#discover"} prefetch={false}
                  aria-label={"Visit Store for " + creator.name}>Visit Store <span aria-hidden="true">↗</span></Link>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>Meet our creators here once their first products are approved.</p>}
        {page > 0 && (page > 1 || moreCreators) && (
          <nav aria-label="Creator pages" className={styles.pages}>
            {page > 1 && <Link href={"/?creatorPage=" + (page - 1) + "#creators"}>Previous</Link>}
            {moreCreators && <Link href={"/?creatorPage=" + (page + 1) + "#creators"}>Next</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
