import { browserApi } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/client";

export type Member = {
  id: string;
  name: string;
  role: "Buyer" | "Seller" | "Admin";
  image?: string | null;
  // Own-account fields /me returns so the profile editor can prefill without guessing.
  email?: string;
  phone?: string | null;
  bio?: string | null;
};
export const sessionKey = ["auth", "session"] as const;

export async function loadSession() {
  const { data } = await browserApi.get<{ user: Member | null; google: boolean }>("/auth/get-session");
  return data;
}

// Keep the short-lived bearer only in this call. Retry this read once on expiry.
async function verifiedSession() {
  for (let attempt = 0; ; attempt++) {
    const { data } = await browserApi.get<{ token: string }>("/auth/token");
    try {
      const result = await browserApi.get<{ data: Member }>("/me", {
        headers: { Authorization: "Bearer " + data.token },
      });
      return { member: result.data.data, token: data.token };
    } catch (error) {
      if (attempt || !(error instanceof ApiError) || error.status !== 401) throw error;
    }
  }
}

export async function verifyMember(): Promise<Member> {
  return (await verifiedSession()).member;
}

// A different account may have signed in from another tab since the form opened.
export async function memberHeaders(expectedId: string) {
  const { member, token } = await verifiedSession();
  if (member.id !== expectedId) throw new ApiError(401, "ACCOUNT_CHANGED", "Sign in again.");
  return { Authorization: "Bearer " + token };
}
