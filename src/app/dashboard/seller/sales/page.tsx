import { Suspense } from "react";
import { requireMember } from "@/lib/auth/guard";
import { SellerSales } from "@/features/sellers/dashboard/SellerSales";

export const metadata = { title: "Sales | Nexora" };

async function Sales() {
  const member = await requireMember("/dashboard/seller/sales", "Seller");
  return <SellerSales memberId={member.id} />;
}

export default function SellerSalesPage() {
  return <Suspense fallback={<p role="status">Loading sales…</p>}><Sales /></Suspense>;
}
