import type { User } from "./usersApi";
import styles from "./users.module.css";

export function UserIdentity({ user, self }: { user: User; self: boolean }) {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return (
    <div className={styles.identity}>
      <span className={styles.avatar} data-role={user.role} aria-hidden="true">{initials}</span>
      <div>
        <strong>{user.name}{self && <small> (you)</small>}</strong>
        <span>{user.email}</span>
      </div>
    </div>
  );
}

export function joined(date: string) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
