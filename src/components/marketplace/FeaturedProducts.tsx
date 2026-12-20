import Link from "next/link";
import { connection } from "next/server";
import { EmptyState } from "@/components/feedback/EmptyState";
import ui from "@/components/ui/public.module.css";
import { serverApi } from "@/lib/api/server";
import type { PaginatedResult } from "@/lib/api/client";
import { ProductGrid, type ProductSummary } from "./ProductCard";
import styles from "./ProductCard.module.css";

export async function FeaturedProducts() {
  await connection();
  let products: ProductSummary[];
  try {
    // The public API filters out unpublished listings before applying the limit.
    const response = await serverApi.get<PaginatedResult<ProductSummary>>("/products", {
      params: { page: 1, pageSize: 6 },
    });
    products = response.data.data;
    if (!Array.isArray(products)) throw new Error("Invalid catalog response");
  } catch {
    return (
      <div className={styles.notice}>
        <EmptyState title="Products are unavailable" message="We couldn’t load the marketplace. Please try again."
          action={<form action="/" method="get"><button className={ui.primaryAction}>Try again</button></form>} />
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className={styles.notice}>
        <EmptyState title="No products yet" message="New digital products will appear here once they’re approved."
          action={<Link href="/become-a-seller" className={ui.primaryAction}>Become a Seller</Link>} />
      </div>
    );
  }
  return <ProductGrid products={products} />;
}
