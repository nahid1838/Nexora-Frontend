import { requireMember } from "@/lib/auth/guard";
import { UserDirectory } from "@/features/admin/users/UserDirectory";

export const metadata = { title: "Manage users | Nexora" };

export default async function AdminUsers() {
  const member = await requireMember("/dashboard/admin/users", "Admin");
  return <UserDirectory memberId={member.id} />;
}
