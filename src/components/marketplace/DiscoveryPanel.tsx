import Link from "next/link";
import { Suspense } from "react";
import { serverApi } from "@/lib/api/server";
import type { ApiResult } from "@/lib/api/client";
import { ProductSearch } from "./ProductSearch";
import { CatalogFilters } from "./CatalogFilters";
import { filterNames, sortOptions } from "./filterValues";
import { ProductSort } from "./ProductSort";
import { searchKeyword, searchUrl } from "./searchUrl";
import { CategoryNav, type Category } from "./CategoryNav";
import { FeaturedProducts } from "./FeaturedProducts";
import { AiFinder } from "@/features/recommendations/AiFinder";
import styles from "./Discovery.module.css";

async function getCategories() {
  try {
    const response = await serverApi.get<ApiResult<Category[]>>("/categories");
    return response.data.data;
  } catch {
    return null;
  }
}

async function Categories({ filters, query }: { filters: Record<string, string>; query: string }) {
  return <CategoryNav categories={await getCategories()} filters={filters} query={query} />;
}

type Props = Pick<PageProps<"/">, "searchParams"> & { explore?: boolean };

export async function DiscoveryPanel({ searchParams, explore = false }: Props) {
  const params = await searchParams;
  const q = searchKeyword(params.q);
  const category = typeof params.category === "string" && /^[a-z0-9-]{1,512}$/.test(params.category)
    ? params.category : "";
  const sort = sortOptions.find(option => option.value === params.sort)?.value;
  const filters: Record<string, string> = {};
  if (typeof params.sellerId === "string" && /^[a-f0-9]{24}$/i.test(params.sellerId)) {
    filters.sellerId = params.sellerId;
  }
  if (category) filters.category = category;
  if (params.onSale === "true") filters.onSale = "true";
  if (sort) filters.sort = sort;
  if (explore) {
    for (const key of filterNames) {
      const value = params[key];
      if (typeof value === "string" && value.trim()) filters[key] = value.trim();
    }
  }
  const page = typeof params.page === "string" && /^[1-9]\d{0,6}$/.test(params.page) ? Number(params.page) : 1;

  return (
    <>
      <div className={styles.toolbar}>
        <h2>Find what you need</h2>
        <ProductSearch query={q} filters={filters} />
      </div>
      <AiFinder />
      {explore && <CatalogFilters query={q} filters={filters} />}
      <div className={styles.content}>
        <Suspense fallback={<p className={styles.loading}>Loading categories…</p>}>
          <Categories filters={filters} query={q} />
        </Suspense>
        <div className={styles.results} aria-label="Product results" role="region">
          {(explore || q) && (
            <div className={styles.keyword}>
              {q ? (
                <>
                  <p>Results for <strong>“{q}”</strong></p>
                  <Link href={searchUrl("", filters)}>Clear search</Link>
                </>
              ) : <h3>Products</h3>}
              {explore && <ProductSort query={q} filters={filters} />}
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
