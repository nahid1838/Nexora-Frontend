import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { serverApi } from "@/lib/api/server";
import { ApiError } from "@/lib/api/client";
import type { Member } from "./session";

// React cache is scoped to one server render. Never put credentials in page props.
const currentMember = cache(async () => {
  const cookie = (await cookies()).toString();
  if (!cookie) return null;
  const { data } = await serverApi.get<{ token: string }>("/auth/token", { headers: { cookie } });
  const result = await serverApi.get<{ data: Member }>("/me", {
    headers: { cookie, Authorization: "Bearer " + data.token },
  });
  return result.data.data;
});

export async function requireMember(path: string, role?: Member["role"]) {
  let member: Member | null;
  try {
    member = await currentMember();
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) redirect("/unauthorized");
    if (!(error instanceof ApiError) || error.status !== 401) redirect("/unauthorized?reason=unavailable");
    member = null;
  }
  if (!member) redirect("/login?returnTo=" + encodeURIComponent(path));
  if (role && member.role !== role) redirect("/unauthorized");
  return member;
}
