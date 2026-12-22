import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import type { Listing } from "../products/api";

export type Metrics = { total: number; counts: Record<Listing["status"], number> };
type Amounts = { units: number; gross: number; commission: number; net: number };
type Ratings = { reviewCount: number; averageRating: number | null };
export type Analytics = Amounts & Ratings & {
  monthly: (Amounts & { month: string })[];
  bestSellers: (Amounts & Ratings & { productId: string; title: string })[];
  recentSales: { title: string; paidAt: string; gross: number }[];
  recentReviews: { title: string; rating: number; comment: string; createdAt: string }[];
};

export function useSellerOverview(memberId: string) {
  return useQuery({
    queryKey: ["seller", "products", memberId, "approval"],
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const result = await browserApi.get<ApiResult<{ products: Metrics; analytics: Analytics }>>(
        "/dashboard/seller", { headers, signal },
      );
      return result.data.data;
    },
    retry: false, gcTime: 0, staleTime: 0,
  });
}
