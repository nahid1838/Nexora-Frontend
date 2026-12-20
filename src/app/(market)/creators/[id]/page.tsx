import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CreatorPhoto } from "@/components/marketplace/CreatorPhoto";
import { ProductGrid, type ProductSummary } from "@/components/marketplace/ProductCard";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ApiError, type PaginatedResult } from "@/lib/api/client";
import { serverApi } from "@/lib/api/server";
import styles from "./store.module.css";

type Store = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  productCount: number;
  products: ProductSummary[];
};

type StoreResponse = { data: Store; meta: PaginatedResult<ProductSummary>["meta"] };
type Props = PageProps<"/creators/[id]">;

// Share the same store and page between the document title and the visible content.
const getStore = cache(async (id: string, page: number) => {
  await connection();
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  try {
    const response = await serverApi.get<StoreResponse>("/creators/" + id, {
      params: { page, pageSize: 6 },
    });
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  }
});

async function loadStore({ params, searchParams }: Props) {
  const { id } = await params;
  const { page } = await searchParams;
  const number = typeof page === "string" && /^[1-9]\d{0,6}$/.test(page) ? Number(page) : 1;
  return getStore(id, number);
}

export async function generateMetadata(props: Props) {
  const result = await loadStore(props);
  if (!result) return { title: "Store unavailable | Nexora", robots: { index: false } };
  return { title: result.data.name + " | Nexora", description: result.data.description.slice(0, 160) };
}

export default async function CreatorStore(props: Props) {
  const result = await loadStore(props);
  if (!result) {
    const { id } = await props.params;
    return (
      <main className={styles.page}>
        <div className={styles.message} role="alert">
          <h1>Store unavailable</h1>
          <p>We couldn’t load the store. <a href={"/creators/" + id}>Try again</a></p>
        </div>
      </main>
    );
  }

  const { data: store, meta } = result;
  const pageLink = (page: number) => "/creators/" + store.id + "?page=" + page + "#listings";
  return (
    <main className={styles.page}>
      <header className={styles.profile}>
        <div className={styles.cover}>
          <Link href="/explore">← Explore Products</Link>
        </div>
        <div className={styles.identity}>
          <CreatorPhoto key={store.id} name={store.name} image={store.image} large />
          <h1>{store.name}</h1>
          <p>{store.description}</p>
        </div>
      </header>

      <section id="listings" className={styles.listings} aria-labelledby="store-products">
        <h2 id="store-products">Store products <span>{store.productCount}</span></h2>
        {store.products.length ? (
          <>
            <ProductGrid products={store.products} />
            {meta.totalPages > 1 && (
              <nav className={styles.pages} aria-label="Store product pages">
                {meta.page > 1 && <Link href={pageLink(meta.page - 1)}>← Previous</Link>}
                <span>Page {meta.page} of {meta.totalPages}</span>
                {meta.page < meta.totalPages && <Link href={pageLink(meta.page + 1)}>Next →</Link>}
              </nav>
            )}
          </>
        ) : store.productCount > 0 ? (
          <EmptyState title="No products on this page" message="The store’s listings have changed."
            action={<Link href={pageLink(1)}>View the first page</Link>} />
        ) : (
          <EmptyState title="No products yet" message="New products will appear here once approved."
            action={<Link href="/explore">Explore other products</Link>} />
        )}
      </section>
    </main>
  );
}
