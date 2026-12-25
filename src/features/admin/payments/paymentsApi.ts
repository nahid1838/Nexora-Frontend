import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import type { OrderStatus, PaymentStatus } from "../orders/ordersApi";

export type { PaymentStatus };

export type PaymentRow = {
  orderId: string;
  tranId: string;
  gateway: string;
  status: PaymentStatus;
  validationStatus: string | null;
  validatedAt: string | null;
  total: number;
  createdAt: string;
};

export type PaymentDetail = {
  orderId: string;
  orderStatus: OrderStatus;
  buyerEmail: string;
  total: number;
  currency: string;
  paidAt: string | null;
  payment: {
    gateway: string;
    tranId: string;
    status: PaymentStatus;
    validationStatus: string | null;
    validatedAt: string | null;
    validatedAmount: number | null;
    validatedCurrency: string | null;
    lastCheckedAt: string | null;
  };
};

type Filters = { q: string; status: string; page: number };

export const paymentStatuses = ["Pending", "Paid", "Failed", "Cancelled", "Review"] as const;

export async function listPayments(memberId: string, filters: Filters, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const { q, status, page } = filters;
  const params = { q: q || undefined, status: status || undefined, page, pageSize: 10 };
  return (await browserApi.get<PaginatedResult<PaymentRow>>("/admin/payments", { headers, params, signal })).data;
}

export async function getPayment(memberId: string, orderId: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<PaymentDetail>>("/admin/payments/" + orderId, { headers });
  return response.data.data;
}
