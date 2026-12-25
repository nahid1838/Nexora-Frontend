import { requireMember } from "@/lib/auth/guard";
import { AdminReviews } from "@/features/admin/reviews/AdminReviews";

export const metadata = { title: "Review moderation | Nexora" };

export default async function AdminReviewsPage() {
  const member = await requireMember("/dashboard/admin/reviews", "Admin");
  return <AdminReviews memberId={member.id} />;
}
