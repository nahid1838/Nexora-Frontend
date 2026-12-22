import { Suspense } from "react";
import { requireMember } from "@/lib/auth/guard";
import { SellerOverview } from "@/features/sellers/dashboard/SellerOverview";

async function Overview() {
  const member = await requireMember("/dashboard/seller", "Seller");
  return <SellerOverview member={member} />;
}

export default function SellerPage() {
  return <Suspense fallback={<p role="status">Loading overview…</p>}><Overview /></Suspense>;
}
