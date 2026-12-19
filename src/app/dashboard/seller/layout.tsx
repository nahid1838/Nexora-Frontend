import { ProtectedLayout } from "@/features/auth/ProtectedLayout";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedLayout path="/dashboard/seller" role="Seller">{children}</ProtectedLayout>;
}
