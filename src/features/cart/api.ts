import { browserApi } from "@/lib/api/browser";
import { memberHeaders } from "@/lib/auth/session";
import type { ApiResult } from "@/lib/api/client";
import type { ProductSummary } from "@/components/marketplace/ProductCard";

export type CartItem = {
  id: string;
  status: "available" | "owned" | "unavailable";
  product: ProductSummary | null;
};

export const cartKey = (memberId: string) => ["cart", memberId];

export async function loadCart(memberId: string, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<CartItem[]>>("/cart", { headers, signal });
  return response.data.data;
}

export async function changeCart(memberId: string, id: string, method: "put" | "delete") {
  const headers = await memberHeaders(memberId);
  await browserApi.request({ url: "/cart/" + id, method, headers });
}
