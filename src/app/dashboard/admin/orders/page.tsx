import { requireMember } from "@/lib/auth/guard";
import { AdminOrders } from "@/features/admin/orders/AdminOrders";

export const metadata = { title: "Manage orders | Nexora" };

export default async function AdminOrdersPage() {
  const member = await requireMember("/dashboard/admin/orders", "Admin");
  return <AdminOrders memberId={member.id} />;
}
