import Link from "next/link";
import { Fragment } from "react";
import styles from "./ProductCard.module.css";

type Props = { filters: Record<string, string>; page: number; totalPages: number };

export function pageUrl(filters: Props["filters"], page: number) {
  return "/explore?" + new URLSearchParams({ ...filters, page: String(page) }) + "#discover";
}

export function ProductPagination({ filters, page, totalPages }: Props) {
  // Keep the first, last and neighboring pages even in a large catalog.
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter(number => number >= 1 && number <= totalPages);

  return (
    <nav aria-label="Product pages" className={styles.pagination}>
      <span aria-live="polite">Page {page} of {totalPages}</span>
      {totalPages > 1 && (
        <div className={styles.controls}>
          {page > 1 && <Link prefetch={false} rel="prev" href={pageUrl(filters, page - 1)}>Previous</Link>}
          <div className={styles.numbers}>
            {pages.map((number, index) => (
              <Fragment key={number}>
                {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}
                {number === page ? <span aria-current="page">{page}</span> : (
                  <Link prefetch={false} aria-label={`Page ${number}`} href={pageUrl(filters, number)}>{number}</Link>
                )}
              </Fragment>
            ))}
          </div>
          {page < totalPages && <Link prefetch={false} rel="next" href={pageUrl(filters, page + 1)}>Next</Link>}
        </div>
      )}
    </nav>
  );
}
