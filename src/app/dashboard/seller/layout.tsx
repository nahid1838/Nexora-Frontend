import { Suspense, type ReactNode } from "react";
import { requireMember } from "@/lib/auth/guard";
import { SellerShell } from "@/features/sellers/dashboard/SellerShell";

export const metadata = { title: "Seller dashboard | Nexora" };

async function SellerBoundary({ children }: { children: ReactNode }) {
  const member = await requireMember("/dashboard/seller", "Seller");
  return <SellerShell key={member.id} member={member}>{children}</SellerShell>;
}

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="bg-[#0b0b0d] p-8 text-center text-white" role="status">Checking access…</p>}>
      <SellerBoundary>{children}</SellerBoundary>
    </Suspense>
  );
}
