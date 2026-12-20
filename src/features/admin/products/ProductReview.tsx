"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { ProductGallery } from "@/components/marketplace/ProductGallery";
import { ApiError } from "@/lib/api/client";
import { AdminIcon } from "../AdminIcon";
import ui from "../review.module.css";
import { DecisionDialog, labels } from "./DecisionDialog";
import { loadProduct, type Action, type ProductDetails } from "./productsApi";
import styles from "./products.module.css";

type Props = { memberId: string; id: string; back: string };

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
    return (
      <button className={destructive ? styles.negative : action === "Approved" ? styles.approve : styles.archive}
        disabled={query.isFetching} onClick={() => { setCompleted(undefined); setDecision({ action, product }); }}>
        {labels[action]}
      </button>
    );
  }

  return (
    <section className={ui.queue} aria-label="Product review">
      <div className={ui.heading}>
        <Link className={styles.link} href={back}>← Back to products</Link>
        {completed !== "Deleted" && <button aria-label="Refresh product" disabled={query.isFetching}
          onClick={() => { setCompleted(undefined); query.refetch(); }}><AdminIcon name="refresh" /></button>}
      </div>
      {completed && <p role="status" className={ui.notice}>Product {completed.toLowerCase()}.</p>}
      {completed === "Deleted" ? <p className={ui.empty}>The listing has been removed. Existing purchases are preserved.</p>
        : query.isPending ? <p className={ui.empty} role="status">Loading product…</p>
        : missing ? <p role="alert">This listing no longer exists.</p>
        : query.isError || !product ? <p role="alert">Couldn’t load product details. <button onClick={() => query.refetch()}>Try again</button></p>
        : (
          <>
            <div className={styles.review}>
              <div className={styles.preview}>
                <ProductGallery key={product.revision} name={product.name} images={[...new Set([product.thumbnail, ...product.previews])]} />
              </div>
              <div className={styles.info}>
                <span className={ui.badge} data-status={product.status}>{product.status}</span>
                <h2>{product.name}</h2>
                <p>{product.shortDescription}</p>
                <p className={styles.price}>{price(product.effectivePrice)}
                  {product.regular > product.effectivePrice && <del>{price(product.regular)}</del>}
                </p>
                <dl>
                  <div><dt>Seller</dt><dd>{product.seller ?? "Unknown seller"}</dd></div>
                  <div><dt>Category</dt><dd>{product.category ?? "Uncategorized"}</dd></div>
                  <div><dt>Submitted</dt><dd>{new Date(product.createdAt).toLocaleString()}</dd></div>
                  <div><dt>File</dt><dd>{product.file.type.toUpperCase()} · {product.file.bytes.toLocaleString()} bytes · v{product.file.version}</dd></div>
                  <div><dt>Revision</dt><dd>{product.revision}</dd></div>
                  {product.reviewedAt && <div><dt>Reviewed</dt><dd>{new Date(product.reviewedAt).toLocaleString()}</dd></div>}
                </dl>
              </div>
            </div>
            <div className={styles.description}>
              <h3>Description</h3>
              <p>{product.description}</p>
              {!!product.software?.length && <p>Software · {product.software.join(", ")}</p>}
              <ul>{product.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
              {product.rejectionReason && <div className={ui.notice}><strong>Rejection reason</strong><p>{product.rejectionReason}</p></div>}
            </div>
            {product.sellerId === memberId ? <p className={ui.notice}>Another Admin must review your product.</p> : (
              <div className={ui.actions + " " + styles.controls}>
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
