import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { Purchases } from "@/features/purchases/Purchases";

export const metadata = { title: "Transaction details | Nexora" };
type Props = PageProps<"/dashboard/buyer/purchases/[id]">;

async function Details({ params, searchParams }: Props) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const member = await requireMember("/dashboard/buyer/purchases/" + id, "Buyer");
  const { page } = await searchParams;
  const number = typeof page === "string" && /^[1-9]\d{0,8}$/.test(page) ? Number(page) : 1;
  return <Purchases memberId={member.id} page={number} orderId={id} />;
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<AccessLoading />}>
      <Details {...props} />
    </Suspense>
  );
}
