import { requireMember } from "@/lib/auth/guard";
import { ProductQueue } from "@/features/admin/products/ProductQueue";
import { productFilters } from "@/features/admin/products/productFilters";

export const metadata = { title: "Manage products | Nexora" };

export default async function AdminProducts({ searchParams }: PageProps<"/dashboard/admin/products">) {
  const member = await requireMember("/dashboard/admin/products", "Admin");
  return <ProductQueue memberId={member.id} filters={productFilters(await searchParams)} />;
}
