import { requireMember } from "@/lib/auth/guard";
import { AdminAnalytics } from "@/features/admin/AdminAnalytics";

export default async function AdminOverview() {
  const member = await requireMember("/dashboard/admin", "Admin");
  return <AdminAnalytics memberId={member.id} />;
}
