import { requireMember } from "@/lib/auth/guard";
import { AdminPanel } from "@/features/admin/AdminPanel";
import styles from "@/features/admin/admin.module.css";

export const metadata = { title: "Admin profile | Nexora" };

export default async function AdminProfile() {
  const member = await requireMember("/dashboard/admin/profile", "Admin");
  return (
    <AdminPanel title="Account details">
      <dl className={styles.details}>
        <div><dt>Name</dt><dd>{member.name}</dd></div>
        <div><dt>Role</dt><dd>{member.role}</dd></div>
      </dl>
    </AdminPanel>
  );
}
