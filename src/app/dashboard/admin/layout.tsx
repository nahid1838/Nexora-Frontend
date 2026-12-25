import { Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { AdminShell } from "@/features/admin/AdminShell";

export const metadata = { title: "Admin dashboard | Nexora" };

async function AdminBoundary({ children }: { children: ReactNode }) {
  const member = await requireMember("/dashboard/admin", "Admin");
  const saved = (await cookies()).get("nexora-admin-theme")?.value;
  const theme = saved === "dark" || saved === "light" ? saved : "system";
  return <AdminShell name={member.name} image={member.image} initialTheme={theme}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccessLoading fullPage hint="Opening your admin dashboard. This only takes a moment." />}>
      <AdminBoundary>{children}</AdminBoundary>
    </Suspense>
  );
}
