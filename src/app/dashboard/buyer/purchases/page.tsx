import { Suspense } from "react";
import { AccessLoading } from "@/components/feedback/AccessLoading";
import { requireMember } from "@/lib/auth/guard";
import { Purchases } from "@/features/purchases/Purchases";

export const metadata = { title: "My purchases | Nexora" };
type Props = PageProps<"/dashboard/buyer/purchases">;

async function History({ searchParams }: Props) {
  const member = await requireMember("/dashboard/buyer/purchases", "Buyer");
  const { page } = await searchParams;
  const number = typeof page === "string" && /^[1-9]\d{0,8}$/.test(page) ? Number(page) : 1;
  return <Purchases memberId={member.id} page={number} />;
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<AccessLoading />}>
      <History {...props} />
    </Suspense>
  );
}
