import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ProductCover, ProductPreview } from "./ProductPreview";
import { ProductActions } from "@/features/selections/ProductActions";
import styles from "./ProductCard.module.css";

export type ProductSummary = {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
  seller: string;
  sellerId: string;
  ratingCount: number;
  averageRating: number | null;
  regular: number;
  discountPrice: number | null;
  effectivePrice: number;
};

const taka = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

// API prices are integer poisha. Keep calculations in poisha until display.
export function price(poisha: number) {
  return "৳" + taka.format(poisha / 100);
}

export function ProductCard({ product, trending = false, reason = null, compact = false }: {
  product: ProductSummary;
  trending?: boolean;
  reason?: string | null;
  compact?: boolean;
}) {
  const onSale = product.discountPrice !== null && product.effectivePrice < product.regular;
  const rated = product.ratingCount > 0 && product.averageRating !== null;
  const coverSizes = compact
    ? "(max-width: 352px) 92vw, (max-width: 1023px) 47vw, 24vw"
    : trending
      ? "(max-width: 560px) 92vw, (max-width: 1023px) 46vw, 310px"
      : undefined;

  return (
    <article className={compact ? styles.card + " " + styles.compact : styles.card}>
      <div className={styles.cover}>
        <ProductCover src={product.thumbnail} sizes={coverSizes} />
        {trending ? <span className={styles.sale}>↗ Trending</span> : onSale && <span className={styles.sale}>On sale</span>}
        <ProductPreview id={product.id} name={product.name} />
      </div>
      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.category} title={product.category}>{product.category}</span>
          {rated ? (
            <span className={styles.rating} aria-label={product.averageRating + " out of 5, " + product.ratingCount + " ratings"}>
              <span aria-hidden="true">★</span> {product.averageRating?.toFixed(1)} ({product.ratingCount})
            </span>
          ) : <span>No ratings yet</span>}
        </div>
        <h3 title={product.name}>{product.name}</h3>
        <p className={styles.seller} title={product.seller}>
          By <Link href={"/creators/" + product.sellerId} prefetch={false}>{product.seller}</Link>
        </p>
        {reason && (
          <div className="mb-4 rounded-xl border border-red-100 bg-red-50/70 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#b21220]">
              <Sparkles size={13} aria-hidden="true" /> Why this match
            </p>
            <p className="mt-1 break-words text-sm leading-snug text-zinc-700">{reason}</p>
          </div>
        )}
        <div className={styles.bottom}>
          <p className={styles.price}>
            <strong>{price(product.effectivePrice)}</strong>
            {onSale && <del>{price(product.regular)}</del>}
          </p>
          <Link className={styles.action} href={"/products/" + product.id} prefetch={false}
            aria-label={"View Details for " + product.name}>
            View Details <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <ProductActions id={product.id} name={product.name} />
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {products.map(product => <ProductCard key={product.id} product={product} />)}
      </div>
    </div>
  );
}
