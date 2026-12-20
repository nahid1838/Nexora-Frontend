import { requireMember } from "@/lib/auth/guard";
import { ApplicationQueue } from "@/features/admin/sellers/ApplicationQueue";

export const metadata = { title: "Seller applications | Nexora" };

export default async function AdminSellers() {
  const member = await requireMember("/dashboard/admin/sellers", "Admin");
  return <ApplicationQueue memberId={member.id} />;
}
