import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type Application = {
  id: string;
  storeName: string;
  createdAt: string;
  status: "Pending" | "Approved" | "Rejected";
  reason?: string;
};

export type ApplicationInput = {
  storeName: string;
  description: string;
  contact: string;
};

export async function getApplication(userId: string) {
  const headers = await memberHeaders(userId);
  const response = await browserApi.get<ApiResult<Application | null>>("/applications/me", { headers });
  return response.data.data;
}

export async function submitApplication(userId: string, input: ApplicationInput) {
  const headers = await memberHeaders(userId);
  const response = await browserApi.post<ApiResult<Application>>("/applications", input, { headers });
  return response.data.data;
}
