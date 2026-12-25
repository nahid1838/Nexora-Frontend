import { Suspense } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { Wishlist } from "@/features/selections/Wishlist";

export const metadata = { title: "My wishlist | Nexora", robots: { index: false } };

async function SavedProducts() {
  const member = await requireMember("/wishlist", "Buyer");
  return <Wishlist key={member.id} memberId={member.id} />;
}

export default function WishlistPage() {
  return (
    <main className="min-h-[65vh] bg-[#f7f7f8] px-4 py-10 text-zinc-950 sm:px-8">
      <Suspense fallback={<AccessLoading />}><SavedProducts /></Suspense>
    </main>
  );
}
