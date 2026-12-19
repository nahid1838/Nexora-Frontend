import { ProtectedLayout } from "@/features/auth/ProtectedLayout";

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout path="/dashboard/buyer" role="Buyer">{children}</ProtectedLayout>;
}
