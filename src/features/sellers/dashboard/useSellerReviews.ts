import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type SellerReview = {
  id: string;
  productId: string;
  product: string;
  reviewer: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ReviewFilters = { productId: string; rating: string; page: number };

const pageSize = 10;

export function useSellerReviews(memberId: string, filters: ReviewFilters) {
  return useQuery({
    queryKey: ["seller", "reviews", memberId, filters],
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const [reviews, products] = await Promise.all([
        browserApi.get<PaginatedResult<SellerReview>>("/dashboard/seller/reviews", {
          headers, signal,
          params: {
            pageSize,
            page: filters.page,
            productId: filters.productId || undefined,
            rating: filters.rating || undefined,
          },
        }),
        browserApi.get<{ data: { id: string; title: string }[] }>("/dashboard/seller/reviews/products", {
          headers, signal,
        }),
      ]);
      return { reviews: reviews.data, products: products.data.data };
    },
    placeholderData: (previous, previousQuery) => previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false, gcTime: 0, staleTime: 0,
  });
}
