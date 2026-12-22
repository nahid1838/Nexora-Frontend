import { Suspense } from "react";
import { requireMember } from "@/lib/auth/guard";
import { ProductForm } from "@/features/sellers/products/ProductForm";

async function AddProduct() {
  const member = await requireMember("/dashboard/seller/products/add", "Seller");
  return <ProductForm memberId={member.id} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p role="status" className="rounded-3xl bg-[#1c1c20] p-6 motion-safe:animate-pulse">Loading product form…</p>}>
      <AddProduct />
    </Suspense>
  );
}
