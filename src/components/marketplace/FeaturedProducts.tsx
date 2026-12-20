import Link from "next/link";
import { EmptyState } from "@/components/feedback/EmptyState";
import ui from "@/components/ui/public.module.css";
import { getCatalogPage } from "./getCatalogPage";
import { catalogQuery } from "./filterValues";
import { ProductGrid } from "./ProductCard";
import { ProductPagination, pageUrl } from "./ProductPagination";
import { RetryProducts } from "./RetryProducts";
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
          action={<RetryProducts />} />
      </div>
    );
  }

  const { products, totalPages } = result;
  if (!products.length) {
    if (totalPages > 0 && page > totalPages) {
      return (
        <div className={styles.notice}>
          <EmptyState title="Page out of range" message={`These results end on page ${totalPages}.`}
            action={<Link href={pageUrl(filters, totalPages)} className={ui.primaryAction}>View last page</Link>} />
        </div>
      );
    }
    if (filters.sort === "best" || Object.keys(filters).some(key => key !== "sort")) {
      return (
        <div className={styles.notice}>
          <EmptyState title="No matching products" message="Try a shorter search or remove a filter."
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
        <ProductPagination filters={filters} page={page} totalPages={totalPages} />
      ) : (
        <div className={styles.pages}><Link href="/explore">View all products →</Link></div>
      )}
    </>
  );
}
