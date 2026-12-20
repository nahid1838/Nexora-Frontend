import Link from "next/link";
import { EmptyState } from "@/components/feedback/EmptyState";
import ui from "@/components/ui/public.module.css";
import { getCatalogPage } from "./getCatalogPage";
import { catalogQuery } from "./filterValues";
import { ProductGrid } from "./ProductCard";
import styles from "./ProductCard.module.css";

type Props = { filters: Record<string, string>; page: number; explore: boolean };

export async function FeaturedProducts({ filters, page, explore }: Props) {
  const defaultPage = page === 1 && Object.keys(filters).length === 0;
  const query = catalogQuery(filters);
  if (!query.params) return <p className={styles.filterError} role="alert">{query.error}</p>;
  const result = defaultPage ? await getCatalogPage() : await getCatalogPage(page, query.params);
  if (!result) {
    return (
      <div className={styles.notice}>
        <EmptyState title="Products are unavailable" message="We couldn’t load the marketplace. Please try again."
          action={<form action={explore ? "/explore#discover" : "/#discover"} method="get">
            {Object.entries(filters).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
            <input type="hidden" name="page" value={page} />
            <button className={ui.primaryAction}>Try again</button>
          </form>} />
      </div>
    );
  }

  const { products, totalPages } = result;
  if (!products.length) {
    if (Object.keys(filters).length || page > 1) {
      return (
        <div className={styles.notice}>
          <EmptyState title="No matching products" message="Try another search or choose a different category."
            action={<Link href="/explore#discover" className={ui.primaryAction}>Clear filters</Link>} />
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
    "/explore?" + new URLSearchParams({ ...filters, page: String(number) }) + "#discover";
  return (
    <>
      {filters.sellerId && (
        <div className={styles.store}>
          <h3>{products[0].seller}</h3>
          <Link href="/explore#discover">All products</Link>
        </div>
      )}
      {explore && <p className={styles.count}>{result.total} {result.total === 1 ? "product" : "products"} · {result.pageSize} per page</p>}
      <ProductGrid products={products} />
      {explore ? (
        <nav aria-label="Product pages" className={styles.pages}>
          {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
          <span>Page {page} of {totalPages}</span>
          {page < totalPages && <Link href={pageUrl(page + 1)}>More products →</Link>}
        </nav>
      ) : (
        <div className={styles.pages}><Link href="/explore">View all products →</Link></div>
      )}
    </>
  );
}
