import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth/guard";
import { ProductReview } from "@/features/admin/products/ProductReview";
import { productFilters, queueUrl } from "@/features/admin/products/productFilters";

export const metadata = { title: "Product review | Nexora" };

export default async function ReviewPage({ params, searchParams }: PageProps<"/dashboard/admin/products/[id]">) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const member = await requireMember("/dashboard/admin/products/" + id, "Admin");
  return <ProductReview key={id} memberId={member.id} id={id} back={queueUrl(productFilters(await searchParams))} />;
}
