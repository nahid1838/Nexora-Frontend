import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProductSummary } from "@/components/marketplace/ProductCard";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

type SavedItem = { id: string; product: ProductSummary | null };

export function useWishlist(memberId?: string) {
  return useQuery({
    queryKey: ["wishlist", memberId],
    enabled: Boolean(memberId), retry: false, staleTime: 30000, gcTime: 0,
    queryFn: async ({ signal }) => {
      if (!memberId) throw new Error("Sign in to view your wishlist.");
      const headers = await memberHeaders(memberId);
      const response = await browserApi.get<ApiResult<SavedItem[]>>("/wishlist", { headers, signal });
      return response.data.data;
    },
  });
}

export function useSaveProduct(memberId: string | undefined, id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (remove: boolean) => {
      if (!memberId) throw new Error("Sign in to save this product.");
      const headers = await memberHeaders(memberId);
      if (remove) await browserApi.delete("/wishlist/" + id, { headers });
      else await browserApi.put("/wishlist/" + id, {}, { headers });
    },
    onSuccess: () => cache.invalidateQueries({ queryKey: ["wishlist", memberId] }),
  });
}
