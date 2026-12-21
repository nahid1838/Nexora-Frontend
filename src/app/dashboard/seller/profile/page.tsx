import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireMember } from "@/lib/auth/guard";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";
import { SellerCard } from "@/features/sellers/dashboard/SellerCard";

export const metadata = { title: "Seller profile | Nexora" };

export default async function SellerProfile() {
  const member = await requireMember("/dashboard/seller/profile", "Seller");
  return (
    <SellerCard>
      <div className="mb-6 flex flex-wrap items-center gap-5">
        <UserAvatar name={member.name} image={member.image} size={80} className="size-20 bg-[#39171e] text-xl font-bold text-[#ffb1b4]" />
        <div className="min-w-0">
          <h2 className="text-xl font-bold wrap-anywhere">{member.name}</h2>
          <p className="text-sm text-[#b4b4be]">{member.role}</p>
        </div>
      </div>
      <Button variant="secondary" asChild><Link href="/dashboard/seller"><ArrowLeft /> Back to overview</Link></Button>
    </SellerCard>
  );
}
