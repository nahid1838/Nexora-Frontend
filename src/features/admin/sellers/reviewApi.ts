import type { Application, ApplicationInput } from "@/features/sellers/application-api";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult, PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type Filter = Application["status"] | "All";
export type Decision = { status: "Approved" } | { status: "Rejected"; reason: string };
type Details = Application & ApplicationInput & {
  buyerId: string;
  reviewedAt?: string;
  reviewedBy?: string;
};

const path = "/admin/applications";

export async function listApplications(memberId: string, filter: Filter, page: number, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const params = { status: filter === "All" ? undefined : filter, page, pageSize: 10 };
  const response = await browserApi.get<PaginatedResult<Application>>(path, { headers, params, signal });
  return response.data;
}

export async function inspectApplication(memberId: string, id: string, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<Details>>(path + "/" + id, { headers, signal });
  return response.data.data;
}

export async function reviewApplication(memberId: string, id: string, decision: Decision) {
  const headers = await memberHeaders(memberId);
  await browserApi.patch(path + "/" + id, decision, { headers });
}
