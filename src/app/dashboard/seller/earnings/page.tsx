import { Suspense } from "react";
import { requireMember } from "@/lib/auth/guard";
import { SellerEarnings } from "@/features/sellers/dashboard/SellerEarnings";

export const metadata = { title: "Earnings | Nexora" };

async function Earnings() {
  const member = await requireMember("/dashboard/seller/earnings", "Seller");
  return <SellerEarnings memberId={member.id} />;
}

export default function SellerEarningsPage() {
  return <Suspense fallback={<p role="status">Loading earnings…</p>}><Earnings /></Suspense>;
}
