import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type ReviewRow = {
  id: string;
  productId: string;
  product: string;
  reviewer: string;
  rating: number;
  comment: string;
  status: "Visible" | "Deleted" | "Moderated";
  createdAt: string;
  moderatedAt: string | null;
  moderationReason: string | null;
};

type Filters = { page: number };

export async function listReviews(memberId: string, filters: Filters, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const params = { page: filters.page, pageSize: 10 };
  return (await browserApi.get<PaginatedResult<ReviewRow>>("/admin/reviews", { headers, params, signal })).data;
}

// Hiding a review always carries the reason the server requires.
export async function moderateReview(memberId: string, id: string, reason: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.delete<ApiResult<{ id: string; status: "Moderated" }>>(
    "/admin/reviews/" + id, { headers, data: { reason } },
  );
  return response.data.data;
}
