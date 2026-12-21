import { Checkout } from "@/features/checkout/Checkout";
import { requireMember } from "@/lib/auth/guard";

export const metadata = { title: "Checkout | Nexora", robots: { index: false } };

export default async function CheckoutPage() {
  const member = await requireMember("/checkout", "Buyer");
  return <Checkout memberId={member.id} />;
}
