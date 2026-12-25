import { requireMember } from "@/lib/auth/guard";
import { AdminPayments } from "@/features/admin/payments/AdminPayments";

export const metadata = { title: "Manage payments | Nexora" };

export default async function AdminPaymentsPage() {
  const member = await requireMember("/dashboard/admin/payments", "Admin");
  return <AdminPayments memberId={member.id} />;
}
