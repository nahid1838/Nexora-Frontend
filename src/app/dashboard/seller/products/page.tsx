import { requireMember } from "@/lib/auth/guard";
import { ProductInventory } from "@/features/sellers/products/ProductInventory";

export default async function Page() {
  const member = await requireMember("/dashboard/seller/products", "Seller");
  return <ProductInventory memberId={member.id} />;
}
