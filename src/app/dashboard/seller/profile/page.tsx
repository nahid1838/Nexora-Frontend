import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireMember } from "@/lib/auth/guard";
import { SellerProfileEditor } from "@/features/sellers/dashboard/SellerProfileEditor";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Seller profile | Nexora" };

export default async function SellerProfile() {
  const member = await requireMember("/dashboard/seller/profile", "Seller");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="secondary" asChild><Link href="/dashboard/seller"><ArrowLeft /> Back to overview</Link></Button>
        <Button variant="ghost" asChild><Link href={"/creators/" + member.id}>View public store ↗</Link></Button>
      </div>
      <SellerProfileEditor memberId={member.id} />
    </div>
  );
}
