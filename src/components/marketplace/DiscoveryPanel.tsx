import Link from "next/link";
import { Suspense } from "react";
import { serverApi } from "@/lib/api/server";
import type { ApiResult } from "@/lib/api/client";
import { ProductSearch } from "./ProductSearch";
import { searchKeyword, searchUrl } from "./searchUrl";
import { CategoryNav, type Category } from "./CategoryNav";
import { FeaturedProducts } from "./FeaturedProducts";
import styles from "./Discovery.module.css";

async function getCategories() {
  try {
    const response = await serverApi.get<ApiResult<Category[]>>("/categories");
    return response.data.data;
  } catch {
    return null;
  }
}

async function Categories({ active, query }: { active: string; query: string }) {
  return <CategoryNav categories={await getCategories()} active={active} query={query} />;
}

type Props = Pick<PageProps<"/">, "searchParams"> & { explore?: boolean };

export async function DiscoveryPanel({ searchParams, explore = false }: Props) {
  const params = await searchParams;
  const q = searchKeyword(params.q);
  const category = typeof params.category === "string" && /^[a-z0-9-]{1,512}$/.test(params.category)
    ? params.category : "";
  const sort = params.sort === "best" || params.sort === "recent" ? params.sort : "";
  const active = category || (params.onSale === "true" ? "sale" : sort || "all");
  const filters: Record<string, string> = {};
  if (typeof params.sellerId === "string" && /^[a-f0-9]{24}$/i.test(params.sellerId)) {
    filters.sellerId = params.sellerId;
  }
  if (category) filters.category = category;
  if (active === "sale") filters.onSale = "true";
  if (active === "best" || active === "recent") filters.sort = active;
  const page = typeof params.page === "string" && /^[1-9]\d{0,6}$/.test(params.page) ? Number(params.page) : 1;

  return (
    <>
      <div className={styles.toolbar}>
        <h2>Find what you need</h2>
        <ProductSearch query={q} filters={filters} />
      </div>
      <div className={styles.content}>
        <Suspense fallback={<p className={styles.loading}>Loading categories…</p>}>
          <Categories active={active} query={q} />
        </Suspense>
        <div className={styles.results} aria-label="Product results" role="region">
          {q && (
            <div className={styles.keyword}>
              <p>Results for <strong>“{q}”</strong></p>
              <Link href={searchUrl("", filters)}>Clear search</Link>
            </div>
          )}
          <Suspense key={q} fallback={<p role="status" className={styles.loading}>Loading products…</p>}>
            <FeaturedProducts filters={q ? { q, ...filters } : filters} page={page} explore={explore} />
          </Suspense>
        </div>
      </div>
    </>
  );
}
