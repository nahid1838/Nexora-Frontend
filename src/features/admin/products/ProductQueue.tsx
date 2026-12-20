"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { AdminIcon } from "../AdminIcon";
import ui from "../review.module.css";
import { queueUrl, statuses, type Filters } from "./productFilters";
import { loadProducts } from "./productsApi";
import styles from "./products.module.css";

export function ProductQueue({ memberId, filters }: { memberId: string; filters: Filters }) {
  const { page, status } = filters;
  const query = useQuery({
    queryKey: ["admin", "products", memberId, filters],
    queryFn: ({ signal }) => loadProducts(memberId, filters, signal),
    retry: false,
    gcTime: 0,
  });
  const result = query.data;
  return (
    <section className={ui.queue} aria-labelledby="products-title">
      <div className={ui.heading}>
        <h2 id="products-title">Product moderation</h2>
        <button aria-label="Refresh products" disabled={query.isFetching} onClick={() => query.refetch()}>
          <AdminIcon name="refresh" />
        </button>
      </div>
      <nav className={styles.filters} aria-label="Product status">
        {statuses.map(value => (
          <Link key={value} prefetch={false} aria-current={value === status ? "page" : undefined}
            href={queueUrl({ status: value, page: 1 })}>{value}</Link>
        ))}
      </nav>
      {query.isPending ? <p role="status" className={ui.empty}>Loading products…</p>
        : query.isError || !result ? (
          <div className={ui.empty} role="alert">Couldn’t load products.
            <button onClick={() => query.refetch()}>Try again</button>
          </div>
        ) : !result.data.length ? (
          <div className={ui.empty} role="status">
            <span className={ui.tile}><AdminIcon name="catalog" /></span>
            {page > 1 ? <Link className={styles.link} href={queueUrl({ status, page: 1 })}>Return to the first page</Link> : (
              <>
                <h3>{status === "All" ? "No products yet" : "No " + status.toLowerCase() + " products"}</h3>
                {status === "All" ? <p>Seller submissions will appear here for review.</p>
                  : <Link className={styles.link} href="/dashboard/admin/products">View all products</Link>}
              </>
            )}
          </div>
        ) : (
          <>
            <p className={ui.summary}>{result.meta.total} {result.meta.total === 1 ? "product" : "products"} · Newest first</p>
            <ul>
              {result.data.map(product => (
                <li key={product.id}>
                  <Link className={styles.row} href={queueUrl(filters, product.id)} prefetch={false}>
                    <span className={styles.cover}><ProductCover src={product.thumbnail} sizes="84px" /></span>
                    <span className={styles.identity}>
                      <strong>{product.name}</strong>
                      <span>{product.seller ?? "Unknown seller"} · {product.category ?? "Uncategorized"}</span>
                      <time dateTime={product.createdAt}>Submitted {new Date(product.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</time>
                    </span>
                    <strong>{price(product.effectivePrice)}</strong>
                    <span className={ui.badge} data-status={product.status}>{product.status}</span>
                    <span className={styles.open}>{product.status === "Pending" ? "Review" : "View"}<AdminIcon name="chevron" /></span>
                  </Link>
                </li>
              ))}
            </ul>
            {result.meta.totalPages > 1 && (
              <nav className={ui.pages} aria-label="Product pages">
                {page > 1 && <Link className={styles.link} href={queueUrl({ status, page: page - 1 })}>Previous</Link>}
                <span>Page {page} of {result.meta.totalPages}</span>
                {page < result.meta.totalPages && <Link className={styles.link} href={queueUrl({ status, page: page + 1 })}>Next</Link>}
              </nav>
            )}
          </>
        )}
    </section>
  );
}
