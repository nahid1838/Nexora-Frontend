import { browserApi } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/client";

export type Member = { id: string; name: string; role: "Buyer" | "Seller" | "Admin" };
export const sessionKey = ["auth", "session"] as const;

export async function loadSession() {
  const { data } = await browserApi.get<{ user: Member | null; google: boolean }>("/auth/get-session");
  return data;
}

// Keep the short-lived bearer only in this call. Retry this read once on expiry.
export async function verifyMember(): Promise<Member> {
  for (let attempt = 0; ; attempt++) {
    const { data } = await browserApi.get<{ token: string }>("/auth/token");
    try {
      const result = await browserApi.get<{ data: Member }>("/me", {
        headers: { Authorization: "Bearer " + data.token },
      });
      return result.data.data;
    } catch (error) {
      if (attempt || !(error instanceof ApiError) || error.status !== 401) throw error;
    }
  }
}
