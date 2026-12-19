import { ProtectedLayout } from "@/features/auth/ProtectedLayout";

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout path="/checkout" role="Buyer">{children}</ProtectedLayout>;
}
