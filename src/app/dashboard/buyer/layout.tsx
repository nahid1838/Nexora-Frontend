import { Suspense, type ReactNode } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { BuyerShell } from "@/features/buyers/BuyerShell";

export const metadata = { title: "Buyer dashboard | Nexora" };

async function BuyerBoundary({ children }: { children: ReactNode }) {
  const member = await requireMember("/dashboard/buyer", "Buyer");
  return <BuyerShell member={member} key={member.id}>{children}</BuyerShell>;
}

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AccessLoading fullPage hint="Opening your buyer dashboard. This only takes a moment." />}>
      <BuyerBoundary>{children}</BuyerBoundary>
    </Suspense>
  );
}
