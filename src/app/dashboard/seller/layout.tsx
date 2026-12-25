import { Suspense, type ReactNode } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { SellerShell } from "@/features/sellers/dashboard/SellerShell";

export const metadata = { title: "Seller dashboard | Nexora" };

async function SellerBoundary({ children }: { children: ReactNode }) {
  const member = await requireMember("/dashboard/seller", "Seller");
  return <SellerShell key={member.id} member={member}>{children}</SellerShell>;
}

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccessLoading variant="dark" fullPage hint="Opening your seller dashboard. This only takes a moment." />}>
      <SellerBoundary>{children}</SellerBoundary>
    </Suspense>
  );
}
