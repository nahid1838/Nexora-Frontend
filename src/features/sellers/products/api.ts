import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { prepareListing } from "./listing-form";

export const productsPath = "/dashboard/seller/products";
const endpoint = "/seller/products";
export const statuses = ["Pending", "Approved", "Rejected", "Archived"] as const;

export type Listing = {
  id: string;
  name: string;
  thumbnail: string;
  categoryId: string;
  category: string | null;
  regular: number;
  effectivePrice: number;
  discountPrice: number | null;
  status: typeof statuses[number];
  revision: number;
  rejectionReason?: string;
  createdAt: string;
  totalSales: number;
  ratingCount: number;
  averageRating: number | null;
};

export type Product = Listing & {
  shortDescription: string;
  description: string;
  previews: string[];
  tags: string[];
  software: string[];
  file: { type: string; bytes: number; version: number };
};

export async function inventory(memberId: string, signal: AbortSignal, page: number, pageSize: number, status?: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<PaginatedResult<Listing>>(endpoint, {
    headers, signal, params: { page, pageSize, status: status || undefined },
  });
  return response.data;
}

export async function productDetails(memberId: string, id: string, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<Product>>(endpoint + "/" + id, { headers, signal });
  return response.data.data;
}

export async function categories(signal: AbortSignal) {
  const response = await browserApi.get<ApiResult<{ id: string; name: string }[]>>("/categories", { signal });
  return response.data.data;
}

export async function publishImage(memberId: string, image: File) {
  const body = new FormData();
  body.append("image", image);
  const headers = await memberHeaders(memberId);
  const response = await browserApi.post<ApiResult<{ url: string }>>("/images", body, { headers, timeout: 60000 });
  return response.data.data.url;
}

export async function saveListing(memberId: string, body: FormData, id?: string) {
  const fields = await prepareListing(body, async () => {
    const headers = await memberHeaders(memberId);
    const result = await browserApi.post<ApiResult<{ uploadId: string; url: string }>>(endpoint + "/uploads", {}, { headers });
    return result.data.data;
  });
  const headers = await memberHeaders(memberId);
  const response = await browserApi.request<ApiResult<Product>>({
    method: id ? "PATCH" : "POST", url: id ? endpoint + "/" + id : endpoint,
    data: fields, headers, timeout: 60000,
  });
  return response.data.data;
}

export async function archiveListing(memberId: string, product: Product) {
  const headers = await memberHeaders(memberId);
  await browserApi.delete(endpoint + "/" + product.id, { headers, data: { revision: product.revision } });
}
