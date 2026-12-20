import Link from "next/link";
import { requireMember } from "@/lib/auth/guard";
import { AdminPanel } from "@/features/admin/AdminPanel";
import { AdminIcon } from "@/features/admin/AdminIcon";
import styles from "@/features/admin/admin.module.css";

export default async function AdminOverview() {
  const member = await requireMember("/dashboard/admin", "Admin");
  return (
    <div className={styles.overview}>
      <section className={styles.welcome}>
        <span><AdminIcon name="shield" /> Administrator</span>
        <h2>Welcome, {member.name}</h2>
        <Link href="/">Visit marketplace <AdminIcon name="arrow" /></Link>
        <div className={styles.art} aria-hidden="true"><i /><i /><i /></div>
      </section>
      <AdminPanel title="Quick links">
        <Link className={styles.shortcut} href="/explore">
          <AdminIcon name="catalog" /> Explore products <AdminIcon name="arrow" />
        </Link>
        <Link className={styles.shortcut} href="/dashboard/admin/profile">
          <AdminIcon name="user" /> My profile <AdminIcon name="arrow" />
        </Link>
      </AdminPanel>
    </div>
  );
}
