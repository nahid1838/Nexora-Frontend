import { Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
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
    <Suspense fallback={<p role="status" className="p-8 text-center">Checking access…</p>}>
      <AdminBoundary>{children}</AdminBoundary>
    </Suspense>
  );
}
