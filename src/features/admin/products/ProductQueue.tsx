"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  directoryHeading, directoryPanel, directoryTitle, emptyState, emptyTile, emptyTitle, linkButton,
  paginationBar, refreshButton, reviewBadge, reviewBadgeDot, reviewStatusTone, softButton, summaryText,
} from "../ui";
import { queueUrl, statuses, type Filters } from "./productFilters";
import { loadProducts } from "./productsApi";

const filterNav =
  "flex w-fit flex-wrap items-center gap-[0.4rem] rounded-[1.15rem] bg-canvas p-[0.3rem] @max-[740px]:w-full";
const filterLink =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-[0.85rem] px-4 py-[0.6rem] font-[620] transition-colors duration-200 motion-reduce:transition-none @max-[740px]:px-[0.6rem] @max-[410px]:basis-[42%]";
const activeFilter = "bg-active text-white shadow-[0_5px_14px_#464be52b]";
const idleFilter = "text-muted hover:bg-soft";
const list = "m-0 list-none p-0 motion-safe:animate-enter";
const row =
  "group grid grid-cols-[84px_minmax(0,1fr)_minmax(6rem,14%)_7rem_6rem] items-center gap-4 border-t border-line px-[0.4rem] py-4 wrap-anywhere transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--soft)_45%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--soft)_45%,transparent)] motion-reduce:transition-none @max-[740px]:grid-cols-[72px_1fr_auto] @max-[740px]:gap-3 @max-[410px]:grid-cols-[64px_minmax(0,1fr)]";
const cover =
  "relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[0.9rem] bg-[#19191d] text-[0.7rem] [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-200 motion-safe:group-hover:[&_img]:scale-[1.06] motion-reduce:[&_img]:transition-none";
const identity = "grid gap-[0.15rem] text-[0.83rem] text-muted @max-[740px]:[grid-column:2/-1]";
const identityName = "text-base font-[670] tracking-[-0.02em] text-ink";
const priceCell = "font-bold text-ink @max-[410px]:[grid-column:1/-1]";
const openCell =
  "inline-flex min-h-11 items-center justify-center gap-[0.4rem] rounded-[0.85rem] bg-soft px-[0.55rem] py-[0.6rem] text-[0.85rem] font-[620] text-accent @max-[740px]:gap-[0.15rem] @max-[740px]:px-[0.4rem] @max-[410px]:justify-self-end [&_svg]:size-4";
const rowChevron =
  "inline-flex shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none";
const pages = cn(paginationBar, "mt-0 border-t border-line pt-4");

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
    <section className={cn(directoryPanel, "@container")} aria-labelledby="products-title">
      <div className={cn(directoryHeading, "justify-between")}>
        <h2 id="products-title" className={directoryTitle}>Product moderation</h2>
        <button type="button" aria-label="Refresh products" title="Refresh products" disabled={query.isFetching}
          onClick={() => query.refetch()} className={refreshButton}><AdminIcon name="refresh" /></button>
      </div>
      <nav className={filterNav} aria-label="Product status">
        {statuses.map(value => (
          <Link key={value} prefetch={false} aria-current={value === status ? "page" : undefined}
            href={queueUrl({ status: value, page: 1 })}
            className={cn(filterLink, value === status ? activeFilter : idleFilter)}>{value}</Link>
        ))}
      </nav>
      {query.isPending ? <p role="status" className={emptyState}>Loading products…</p>
        : query.isError || !result ? (
          <div className={emptyState} role="alert">
            <span className="text-red">Couldn’t load products.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : !result.data.length ? (
          <div className={emptyState} role="status">
            <span className={emptyTile}><AdminIcon name="catalog" /></span>
            {page > 1 ? <Link className={linkButton} href={queueUrl({ status, page: 1 })}>Return to the first page</Link> : (
              <>
                <h3 className={emptyTitle}>{status === "All" ? "No products yet" : "No " + status.toLowerCase() + " products"}</h3>
                {status === "All" ? <p>Seller submissions will appear here for review.</p>
                  : <Link className={linkButton} href="/dashboard/admin/products">View all products</Link>}
              </>
            )}
          </div>
        ) : (
          <>
            <p className={summaryText}>{result.meta.total} {result.meta.total === 1 ? "product" : "products"} · Newest first</p>
            <ul className={list}>
              {result.data.map(product => (
                <li key={product.id}>
                  <Link className={row} href={queueUrl(filters, product.id)} prefetch={false}>
                    <span className={cover}><ProductCover src={product.thumbnail} sizes="84px" /></span>
                    <span className={identity}>
                      <strong className={identityName}>{product.name}</strong>
                      <span>{product.seller ?? "Unknown seller"} · {product.category ?? "Uncategorized"}</span>
                      <time dateTime={product.createdAt} className="text-[0.84rem]">Submitted {new Date(product.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</time>
                    </span>
                    <strong className={priceCell}>{price(product.effectivePrice)}</strong>
                    <span className={cn(reviewBadge, reviewStatusTone(product.status))} data-status={product.status}>
                      <span aria-hidden="true" className={reviewBadgeDot} />{product.status}
                    </span>
                    <span className={openCell}>{product.status === "Pending" ? "Review" : "View"}
                      <span className={rowChevron}><AdminIcon name="chevron" /></span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {result.meta.totalPages > 1 && (
              <nav className={pages} aria-label="Product pages">
                {page > 1 && <Link className={linkButton} href={queueUrl({ status, page: page - 1 })}>Previous</Link>}
                <span>Page {page} of {result.meta.totalPages}</span>
                {page < result.meta.totalPages && <Link className={linkButton} href={queueUrl({ status, page: page + 1 })}>Next</Link>}
              </nav>
            )}
          </>
        )}
    </section>
  );
}
