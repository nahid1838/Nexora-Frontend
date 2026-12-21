import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { serverApi } from "@/lib/api/server";
import { ApiError, type ApiResult } from "@/lib/api/client";
import { price, type ProductSummary } from "@/components/marketplace/ProductCard";
import { ProductGallery } from "@/components/marketplace/ProductGallery";
import { AddToCart } from "@/features/cart/AddToCart";
import { ReviewList } from "@/features/reviews/ReviewList";
import { ProductActions } from "@/features/selections/ProductActions";
import styles from "./product.module.css";

type Product = ProductSummary & {
  shortDescription: string;
  description: string;
  previews: string[];
  file: { type: string; bytes: number };
  software?: string[];
  tags: string[];
  updatedAt?: string;
};

// Metadata and the page share one public lookup for this request.
const getProduct = cache(async (id: string) => {
  await connection();
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  try {
    const response = await serverApi.get<ApiResult<Product>>("/products/" + id);
    return response.data.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  }
});

export async function generateMetadata({ params }: PageProps<"/products/[id]">) {
  const product = await getProduct((await params).id);
  if (!product) return { title: "Product unavailable | Nexora", robots: { index: false } };
  return { title: product.name + " | Nexora", description: product.shortDescription };
}

function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KiB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MiB";
}

export default async function ProductDetails({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return (
      <main className={styles.page}>
        <div className={styles.panel} role="alert">
          <h1>Product details are unavailable</h1>
          <p>We couldn’t reach the catalog. <a href={"/products/" + id}>Try again</a></p>
        </div>
      </main>
    );
  }

  const updated = product.updatedAt ? new Date(product.updatedAt) : null;
  const images = [...new Set([product.thumbnail, ...product.previews])];
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/explore">Explore Products</Link> / <span>{product.category}</span>
      </nav>
      <div className={styles.layout}>
        <ProductGallery images={images} name={product.name} />
        <section className={styles.panel} aria-labelledby="product-title">
          <p className={styles.category}>{product.category}</p>
          <h1 id="product-title">{product.name}</h1>
          <p>By <Link href={"/creators/" + product.sellerId}>{product.seller}</Link></p>
          <p className={styles.rating}>
            {product.ratingCount > 0 && product.averageRating !== null ? (
              <><span aria-hidden="true">★ </span>{product.averageRating.toFixed(1)} out of 5 · {product.ratingCount} verified {product.ratingCount === 1 ? "rating" : "ratings"}</>
            ) : "No ratings yet"}
          </p>
          <p>{product.shortDescription}</p>
          <div className={styles.price}>
            <strong>{price(product.effectivePrice)}</strong>
            {product.effectivePrice < product.regular && <del>{price(product.regular)}</del>}
          </div>
          <div className={styles.actions}>
            <Link prefetch={false} href={"/purchase/buy/" + product.id}>Buy Now</Link>
            <AddToCart id={product.id} />
          </div>
          <p className={styles.note}>Buyer account required · One digital license per product.</p>
          <ProductActions id={product.id} name={product.name} />
          <dl className={styles.specs}>
            <div><dt>File format</dt><dd>{product.file.type.toUpperCase()}</dd></div>
            <div><dt>File size</dt><dd>{fileSize(product.file.bytes)}</dd></div>
            {!!product.software?.length && <div><dt>Software</dt><dd>{product.software.join(", ")}</dd></div>}
            {updated && !Number.isNaN(updated.getTime()) && (
              <div><dt>Last updated</dt><dd><time dateTime={product.updatedAt}>
                {updated.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" })}
              </time></dd></div>
            )}
          </dl>
        </section>
        <section className={styles.about}>
          <h2>About this product</h2>
          <p>{product.description}</p>
          {!!product.tags.length && (
            <ul className={styles.tags} aria-label="Product tags">
              {product.tags.map(tag => <li key={tag}>{tag}</li>)}
            </ul>
          )}
        </section>
      </div>
      <ReviewList key={product.id} productId={product.id} />
    </main>
  );
}
