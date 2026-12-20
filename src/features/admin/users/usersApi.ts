import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export const roles = ["Buyer", "Seller", "Admin"] as const;
export type Role = typeof roles[number];
export type Status = "Active" | "Blocked";
export type User = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  status: Status;
  createdAt: string;
};
type UserDetail = User & { emailVerified: boolean; sellerEligible: boolean; store?: { name: string } };
export type AccessEdit = { role: Role } | { status: Status };
type Filters = { q: string; role: string; status: string; page: number };

const path = "/admin/users";

export async function listUsers(memberId: string, filters: Filters, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const { q, role, status, page } = filters;
  const params = { q: q || undefined, role: role || undefined, status: status || undefined, page, pageSize: 10 };
  return (await browserApi.get<PaginatedResult<User>>(path, { headers, params, signal })).data;
}

export async function getUser(memberId: string, userId: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<UserDetail>>(path + "/" + userId, { headers });
  return response.data.data;
}

export async function editAccess(memberId: string, userId: string, edit: AccessEdit) {
  const headers = await memberHeaders(memberId);
  const field = "role" in edit ? "role" : "status";
  await browserApi.patch(path + "/" + userId + "/" + field, edit, { headers });
}
