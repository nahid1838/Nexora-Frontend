import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import ui from "@/components/ui/public.module.css";
import { serverApi } from "@/lib/api/server";
import type { PaginatedResult } from "@/lib/api/client";
import { ProductGrid, type ProductSummary } from "./ProductCard";
import styles from "./ProductCard.module.css";

type Props = { filters: Record<string, string>; page: number };

export async function FeaturedProducts({ filters, page }: Props) {
  await connection();
  let products: ProductSummary[];
  let totalPages: number;
  try {
    // The public API filters out unpublished listings before applying the limit.
    const response = await serverApi.get<PaginatedResult<ProductSummary>>("/products", {
      params: { page, pageSize: 6, ...filters },
    });
    products = response.data.data;
    totalPages = response.data.meta.totalPages;
    if (!Array.isArray(products)) throw new Error("Invalid catalog response");
  } catch {
    return (
      <div className={styles.notice}>
        <EmptyState title="Products are unavailable" message="We couldn’t load the marketplace. Please try again."
          action={<form action="/#discover" method="get">
            {Object.entries(filters).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
            <input type="hidden" name="page" value={page} />
            <button className={ui.primaryAction}>Try again</button>
          </form>} />
      </div>
    );
  }

  if (!products.length) {
    if (Object.keys(filters).length || page > 1) {
      return (
        <div className={styles.notice}>
          <EmptyState title="No matching products" message="Try another search or choose a different category."
            action={<Link href="/#discover" className={ui.primaryAction}>Clear filters</Link>} />
        </div>
      );
    }
    return (
      <div className={styles.notice}>
        <EmptyState title="No products yet" message="New digital products will appear here once they’re approved."
          action={<Link href="/become-a-seller" className={ui.primaryAction}>Become a Seller</Link>} />
      </div>
    );
  }
  const pageUrl = (number: number) =>
    "/?" + new URLSearchParams({ ...filters, page: String(number) }) + "#discover";
  return (
    <>
      {filters.sellerId && (
        <div className={styles.store}>
          <h3>{products[0].seller}</h3>
          <Link href="/#discover">All products</Link>
        </div>
      )}
      <ProductGrid products={products} />
      {totalPages > 1 && (
        <nav aria-label="Product pages" className={styles.pages}>
          {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
          <span>{page} / {totalPages}</span>
          {page < totalPages && <Link href={pageUrl(page + 1)}>More products →</Link>}
        </nav>
      )}
    </>
  );
}
