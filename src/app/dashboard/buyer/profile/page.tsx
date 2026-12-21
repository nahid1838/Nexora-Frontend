import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { BuyerAccount } from "@/features/buyers/BuyerAccount";
import { requireMember } from "@/lib/auth/guard";

export const metadata = { title: "Buyer profile | Nexora" };

export default async function BuyerProfile() {
  const member = await requireMember("/dashboard/buyer/profile", "Buyer");
  return (
    <section className="max-w-2xl space-y-5">
      <Link href="/dashboard/buyer" className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"><ArrowLeft size={17} />Back to overview</Link>
      <h1 className="text-3xl font-bold tracking-tight">My profile</h1>
      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="h-28 bg-linear-to-br from-black via-zinc-900 to-red-700" />
        <div className="-mt-12 space-y-4 px-6 pb-7">
          <UserAvatar name={member.name} image={member.image} size={96} className="size-24 bg-red-100 text-2xl font-bold text-red-800 ring-4 ring-white" />
          <h2 className="text-2xl font-bold wrap-anywhere">{member.name}</h2>
          <p className="w-fit rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-800">Buyer account</p>
        </div>
      </div>
      <BuyerAccount memberId={member.id} details />
    </section>
  );
}
