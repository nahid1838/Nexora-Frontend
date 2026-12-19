import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth/guard";

async function DashboardRedirect() {
  const member = await requireMember("/dashboard");
  return redirect("/dashboard/" + member.role.toLowerCase());
}

export default function Dashboard() {
  return <Suspense fallback={<p role="status">Checking access…</p>}><DashboardRedirect /></Suspense>;
}
