import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";

async function ProfileRedirect() {
  const member = await requireMember("/profile");
  return redirect("/dashboard/" + member.role.toLowerCase() + "/profile");
}

export default function Profile() {
  return <Suspense fallback={<AccessLoading />}><ProfileRedirect /></Suspense>;
}
