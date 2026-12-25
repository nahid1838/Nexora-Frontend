import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export const orderStatuses = ["Pending", "Completed", "Failed", "Cancelled", "On hold"] as const;
export type OrderStatus = typeof orderStatuses[number];
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Cancelled" | "Review";

export type OrderRow = {
  id: string;
  buyerEmail: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  createdAt: string;
  paidAt: string | null;
};

export type PaymentSummary = {
  gateway: string;
  tranId: string;
  status: PaymentStatus;
  validationStatus: string | null;
  validatedAt: string | null;
  validatedAmount: number | null;
  validatedCurrency: string | null;
  lastCheckedAt: string | null;
};

export type OrderDetail = {
  id: string;
  status: OrderStatus;
  currency: string;
  retryOf: string | null;
  buyer: { id: string; email: string; name: string | null; status: string | null };
  items: {
    productId: string;
    sellerId: string;
    title: string;
    quantity: number;
    fileVersion: number;
    regular: number;
    discount: number;
    paidAmount: number;
    commission: number;
    net: number;
    lastDownloadedAt: string | null;
    lastAccessedAt: string | null;
  }[];
  totals: { subtotal: number; discount: number; total: number };
  payment: PaymentSummary;
  activity: { at: string; type: string; source: string; reasonCode: string | null }[];
  createdAt: string;
  paidAt: string | null;
};

type Filters = { q: string; status: string; page: number };

// The search box only sends an order ID or an email, mirroring the server-side rule.
export function searchableOrderTerm(term: string) {
  return /^[a-f0-9]{24}$/i.test(term) || term.includes("@");
}

export async function listOrders(memberId: string, filters: Filters, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const { q, status, page } = filters;
  const params = { q: q || undefined, status: status || undefined, page, pageSize: 10 };
  return (await browserApi.get<PaginatedResult<OrderRow>>("/admin/orders", { headers, params, signal })).data;
}

export async function getOrder(memberId: string, orderId: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<OrderDetail>>("/admin/orders/" + orderId, { headers });
  return response.data.data;
}
