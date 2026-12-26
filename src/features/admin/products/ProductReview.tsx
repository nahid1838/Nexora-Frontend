"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { ProductGallery } from "@/components/marketplace/ProductGallery";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  alertBox, dangerButton, directoryHeading, directoryPanel, emptyState, infoBox, linkButton, noticeBox,
  primaryButton, refreshButton, reviewBadge, reviewBadgeDot, reviewStatusTone, softButton,
} from "../ui";
import { DecisionDialog, labels } from "./DecisionDialog";
import { loadProduct, type Action, type ProductDetails } from "./productsApi";

type Props = { memberId: string; id: string; back: string };

const reviewGrid =
  "my-[1.2rem] grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-[var(--gap)] wrap-anywhere @max-[740px]:grid-cols-1";
const preview = "min-w-0 [&_[aria-pressed=true]]:outline-accent!";
const info = "min-w-0";
const title = "mt-[0.9rem] mb-[0.9rem] text-[clamp(1.4rem,2.4vw,2rem)] leading-[1.15] font-[740] tracking-[-0.045em] text-ink wrap-anywhere";
const shortDescription = "text-[0.9rem] leading-relaxed text-muted wrap-anywhere";
const priceRow = "my-[0.8rem] flex flex-wrap items-baseline gap-x-[0.7rem] gap-y-1 text-[1.55rem] font-bold text-accent";
const oldPrice = "text-[0.9rem] font-medium text-muted";
const metaRow =
  "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-[0.6rem]";
const metaTerm = "text-[0.82rem] text-muted";
const metaValue = "text-[0.9rem] font-[560] text-ink wrap-anywhere";
const descriptionSection = "mb-5 min-w-0 wrap-anywhere";
const sectionTitle = "text-base font-[670] tracking-[-0.02em] text-ink";
const descriptionText = "my-3 text-[0.9rem] leading-[1.7] whitespace-pre-wrap";
const tagList = "m-0 flex list-none flex-wrap items-center gap-[0.4rem] p-0";
const tag = "rounded-full bg-canvas px-3 py-[0.35rem] text-[0.82rem] text-ink";
const rejectionBox =
  "mt-4 rounded-2xl border border-[color-mix(in_srgb,var(--rose)_28%,var(--line))] bg-[color-mix(in_srgb,var(--rose)_8%,var(--panel))] p-4";
const rejectionLabel = "block text-[0.82rem] font-[650] text-rose";
const rejectionText = "mt-1.5 text-[0.9rem] leading-relaxed whitespace-pre-wrap wrap-anywhere";
const controls = "flex flex-wrap items-center gap-3 border-t border-line pt-4 [&>*]:flex-[1_0_auto]";
const archiveButton = cn(
  softButton,
  "bg-canvas enabled:hover:bg-soft enabled:hover:shadow-[inset_0_0_0_2px_currentColor]",
);

export function ProductReview({ memberId, id, back }: Props) {
  const cache = useQueryClient();
  // Keep the exact revision the Admin inspected until the confirmation closes.
  const [decision, setDecision] = useState<{ action: Action; product: ProductDetails }>();
  const [completed, setCompleted] = useState<Action>();
  const query = useQuery({
    queryKey: ["admin", "product", memberId, id],
    queryFn: ({ signal }) => loadProduct(memberId, id, signal),
    enabled: completed !== "Deleted",
    refetchOnWindowFocus: false,
    gcTime: 0,
    retry: false,
  });
  const product = query.data;
  const missing = query.error instanceof ApiError && query.error.status === 404;

  function saved(action: Action) {
    setDecision(undefined);
    setCompleted(action);
    void cache.invalidateQueries({ queryKey: ["admin", "products"] });
    void cache.invalidateQueries({ queryKey: ["admin", "overview"] });
    if (action !== "Deleted") void query.refetch();
  }

  function control(action: Action) {
    if (!product) return null;
    const destructive = action === "Rejected" || action === "Deleted";
    const variant = destructive ? dangerButton : action === "Approved" ? primaryButton : archiveButton;
    return (
      <button type="button" className={variant} disabled={query.isFetching}
        onClick={() => { setCompleted(undefined); setDecision({ action, product }); }}>
        {labels[action]}
      </button>
    );
  }

  return (
    <section className={cn(directoryPanel, "@container")} aria-label="Product review">
      <div className={cn(directoryHeading, "justify-between")}>
        <Link className={linkButton} href={back}>← Back to products</Link>
        {completed !== "Deleted" && <button type="button" aria-label="Refresh product" title="Refresh product"
          disabled={query.isFetching}
          onClick={() => { setCompleted(undefined); query.refetch(); }} className={refreshButton}><AdminIcon name="refresh" /></button>}
      </div>
      {completed && <p role="status" className={noticeBox}>Product {completed.toLowerCase()}.</p>}
      {completed === "Deleted" ? <p className={emptyState}>The listing has been removed. Existing purchases are preserved.</p>
        : query.isPending ? <p className={emptyState} role="status">Loading product…</p>
        : missing ? <p role="alert" className={alertBox}>This listing no longer exists.</p>
        : query.isError || !product ? (
          <div role="alert" className={cn(alertBox, "flex flex-wrap items-center justify-between gap-3")}>
            <span>Couldn’t load product details.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : (
          <>
            <div className={reviewGrid}>
              <div className={preview}>
                <ProductGallery key={product.revision} name={product.name} images={[...new Set([product.thumbnail, ...product.previews])]} />
              </div>
              <div className={info}>
                <span className={cn(reviewBadge, reviewStatusTone(product.status))} data-status={product.status}>
                  <span aria-hidden="true" className={reviewBadgeDot} />{product.status}
                </span>
                <h2 className={title}>{product.name}</h2>
                <p className={shortDescription}>{product.shortDescription}</p>
                <p className={priceRow}>{price(product.effectivePrice)}
                  {product.regular > product.effectivePrice && <del className={oldPrice}>{price(product.regular)}</del>}
                </p>
                <dl>
                  <div className={metaRow}><dt className={metaTerm}>Seller</dt><dd className={metaValue}>{product.seller ?? "Unknown seller"}</dd></div>
                  <div className={metaRow}><dt className={metaTerm}>Category</dt><dd className={metaValue}>{product.category ?? "Uncategorized"}</dd></div>
                  <div className={metaRow}><dt className={metaTerm}>Submitted</dt><dd className={metaValue}><time dateTime={product.createdAt}>{new Date(product.createdAt).toLocaleString()}</time></dd></div>
                  <div className={metaRow}><dt className={metaTerm}>File</dt><dd className={metaValue}>{product.file.type.toUpperCase()} · {product.file.bytes.toLocaleString()} bytes · v{product.file.version}</dd></div>
                  <div className={metaRow}><dt className={metaTerm}>Revision</dt><dd className={metaValue}>{product.revision}</dd></div>
                  {product.reviewedAt && <div className={metaRow}><dt className={metaTerm}>Reviewed</dt><dd className={metaValue}><time dateTime={product.reviewedAt}>{new Date(product.reviewedAt).toLocaleString()}</time></dd></div>}
                </dl>
              </div>
            </div>
            <section aria-labelledby="product-description-heading" className={descriptionSection}>
              <h3 id="product-description-heading" className={sectionTitle}>Description</h3>
              <p className={descriptionText}>{product.description}</p>
              {!!product.software?.length && <p className={descriptionText}>Software · {product.software.join(", ")}</p>}
              <ul className={tagList}>{product.tags.map(tagName => <li key={tagName} className={tag}>{tagName}</li>)}</ul>
              {product.rejectionReason && (
                <div className={rejectionBox}>
                  <strong className={rejectionLabel}>Rejection reason</strong>
                  <p className={rejectionText}>{product.rejectionReason}</p>
                </div>
              )}
            </section>
            {product.sellerId === memberId ? <p className={cn(infoBox, "motion-safe:animate-enter")}>Another Admin must review your product.</p> : (
              <div className={controls}>
                {product.status === "Pending" && <>{control("Approved")}{control("Rejected")}</>}
                {product.status !== "Archived" && control("Archived")}
                {control("Deleted")}
              </div>
            )}
          </>
        )}
      {decision && <DecisionDialog memberId={memberId} product={decision.product} action={decision.action}
        close={() => setDecision(undefined)}
        reload={() => { setDecision(undefined); query.refetch(); }}
        saved={() => saved(decision.action)} />}
    </section>
  );
}
