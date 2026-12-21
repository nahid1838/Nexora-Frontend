import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth/guard";
import { ProductDetails } from "@/features/sellers/products/ProductDetails";

export default async function Page({ params }: PageProps<"/dashboard/seller/products/[id]/edit">) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const member = await requireMember("/dashboard/seller/products/" + id + "/edit", "Seller");
  return <ProductDetails memberId={member.id} id={id} edit />;
}
