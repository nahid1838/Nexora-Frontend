import { Suspense } from "react";
import { requireMember } from "@/lib/auth/guard";
import { SellerReviews } from "@/features/sellers/dashboard/SellerReviews";

export const metadata = { title: "Reviews | Nexora" };

async function Reviews() {
  const member = await requireMember("/dashboard/seller/reviews", "Seller");
  return <SellerReviews memberId={member.id} />;
}

export default function SellerReviewsPage() {
  return <Suspense fallback={<p role="status">Loading reviews…</p>}><Reviews /></Suspense>;
}
