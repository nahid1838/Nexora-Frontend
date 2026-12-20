import type { ProductSummary } from "@/components/marketplace/ProductCard";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import type { Filters, ProductStatus } from "./productFilters";

type Listing = ProductSummary & {
  status: ProductStatus;
  revision: number;
  createdAt: string;
  rejectionReason?: string;
};

export type ProductDetails = Listing & {
  shortDescription: string;
  description: string;
  tags: string[];
  software?: string[];
  previews: string[];
  file: { type: string; bytes: number; version: number };
  updatedAt: string;
  reviewedAt?: string;
};
export type Action = "Approved" | "Rejected" | "Archived" | "Deleted";
const path = "/admin/products";

export async function loadProducts(memberId: string, filters: Filters, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const params = { page: filters.page, pageSize: 10, status: filters.status === "All" ? undefined : filters.status };
  return (await browserApi.get<PaginatedResult<Listing>>(path, { headers, params, signal })).data;
}

export async function loadProduct(memberId: string, id: string, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<ProductDetails>>(path + "/" + id, { headers, signal });
  return response.data.data;
}

export async function moderate(memberId: string, product: Listing, status: Action, reason: string) {
  const headers = await memberHeaders(memberId);
  const { id, revision } = product;
  if (status === "Deleted") {
    await browserApi.delete(path + "/" + id, { headers, data: { revision } });
  } else {
    const body = status === "Rejected" ? { revision, status, reason: reason.trim() } : { revision, status };
    await browserApi.patch(path + "/" + id + "/status", body, { headers });
  }
}
