import { useQuery } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import type { PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type SaleLine = {
  orderId: string;
  paidAt: string | null;
  title: string;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
};

export type SaleFilters = { q: string; from: string; to: string; page: number };

export type EarningsSummary = {
  units: number;
  gross: number;
  commission: number;
  net: number;
  availableBalance: null;
  monthly: { month: string; units: number; gross: number; commission: number; net: number }[];
};

export type Transaction = {
  date: string | null;
  reference: string;
  gross: number;
  fee: number;
  share: number;
};

const pageSize = 10;

export function useSellerSales(memberId: string, filters: SaleFilters) {
  return useQuery({
    queryKey: ["seller", "sales", memberId, filters],
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const response = await browserApi.get<PaginatedResult<SaleLine>>("/dashboard/seller/sales", {
        headers, signal,
        params: {
          pageSize,
          page: filters.page,
          q: filters.q || undefined,
          from: filters.from || undefined,
          to: filters.to || undefined,
        },
      });
      return response.data;
    },
    placeholderData: (previous, previousQuery) => previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false, gcTime: 0, staleTime: 0,
  });
}

export function useSellerEarnings(memberId: string, page: number) {
  return useQuery({
    queryKey: ["seller", "earnings", memberId, page],
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const [summary, history] = await Promise.all([
        browserApi.get<{ data: EarningsSummary }>("/dashboard/seller/earnings", { headers, signal }),
        browserApi.get<PaginatedResult<Transaction>>("/dashboard/seller/earnings/transactions", {
          headers, signal, params: { pageSize, page },
        }),
      ]);
      return { summary: summary.data.data, history: history.data };
    },
    placeholderData: (previous, previousQuery) => previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false, gcTime: 0, staleTime: 0,
  });
}
