import { ProtectedLayout } from "@/features/auth/ProtectedLayout";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout path="/dashboard/admin" role="Admin">{children}</ProtectedLayout>;
}
