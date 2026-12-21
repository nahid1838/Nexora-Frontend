import { requireMember } from "@/lib/auth/guard";
import { SellerOverview } from "@/features/sellers/dashboard/SellerOverview";

export default async function SellerPage() {
  const member = await requireMember("/dashboard/seller", "Seller");
  return <SellerOverview member={member} />;
}
