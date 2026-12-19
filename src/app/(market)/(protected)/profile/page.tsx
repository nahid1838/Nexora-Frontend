import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth/guard";

async function ProfileRedirect() {
  const member = await requireMember("/profile");
  return redirect("/dashboard/" + member.role.toLowerCase() + "/profile");
}

export default function Profile() {
  return <Suspense fallback={<p role="status">Checking access…</p>}><ProfileRedirect /></Suspense>;
}
