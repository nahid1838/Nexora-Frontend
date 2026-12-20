import { cache } from "react";
import { connection } from "next/server";
import { serverApi } from "@/lib/api/server";
import type { PaginatedResult } from "@/lib/api/client";
import type { ProductSummary } from "./ProductCard";

// React shares the default page between discovery and Recently Added for one request.
export const getCatalogPage = cache(async (page = 1, filters: Record<string, string> = {}) => {
  await connection();
  try {
    const { data } = await serverApi.get<PaginatedResult<ProductSummary>>("/products", {
      params: { page, pageSize: 6, ...filters },
    });
    if (!Array.isArray(data.data)) return null;
    return { products: data.data, totalPages: data.meta.totalPages };
  } catch {
    return null;
  }
});
