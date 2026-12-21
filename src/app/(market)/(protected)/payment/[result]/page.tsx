import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth/guard";
import { PaymentResult } from "@/features/checkout/PaymentResult";

export const metadata = { title: "Payment status | Nexora", robots: { index: false } };
type Props = PageProps<"/payment/[result]">;

async function Receipt({ params, searchParams }: Props) {
  const { result } = await params;
  const { order } = await searchParams;
  if (!["pending", "success", "failed", "cancelled"].includes(result)
    || typeof order !== "string" || !/^[a-f0-9]{24}$/.test(order)) notFound();
  const member = await requireMember("/payment/pending?order=" + order, "Buyer");
  return <PaymentResult key={order} orderId={order} memberId={member.id} />;
}

export default function PaymentPage(props: Props) {
  return (
    <Suspense fallback={<p role="status" className="p-12 text-center">Checking access…</p>}>
      <Receipt {...props} />
    </Suspense>
  );
}
