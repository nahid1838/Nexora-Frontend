import { Suspense, type ReactNode } from "react";
import { requireMember } from "@/lib/auth/guard";
import { BuyerShell } from "@/features/buyers/BuyerShell";

export const metadata = { title: "Buyer dashboard | Nexora" };

async function BuyerBoundary({ children }: { children: ReactNode }) {
  const member = await requireMember("/dashboard/buyer", "Buyer");
  return <BuyerShell member={member} key={member.id}>{children}</BuyerShell>;
}

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p role="status" className="p-8 text-center">Checking access…</p>}>
      <BuyerBoundary>{children}</BuyerBoundary>
    </Suspense>
  );
}
