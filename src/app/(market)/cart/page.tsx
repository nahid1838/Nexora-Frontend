import { Suspense } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { ShoppingCart } from "@/features/cart/ShoppingCart";

export const metadata = { title: "Shopping cart | Nexora", robots: { index: false } };

async function BuyerCart() {
  const member = await requireMember("/cart", "Buyer");
  return <ShoppingCart key={member.id} memberId={member.id} />;
}

export default function CartPage() {
  return (
    <main className="min-h-[65vh] bg-[#f7f7f8] px-4 py-10 text-zinc-950 sm:px-8 sm:py-14">
      <Suspense fallback={<AccessLoading />}>
        <BuyerCart />
      </Suspense>
    </main>
  );
}
