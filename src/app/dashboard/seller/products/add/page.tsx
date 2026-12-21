import { requireMember } from "@/lib/auth/guard";
import { ProductForm } from "@/features/sellers/products/ProductForm";

export default async function Page() {
  const member = await requireMember("/dashboard/seller/products/add", "Seller");
  return <ProductForm memberId={member.id} />;
}
