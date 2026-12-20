import { UserAvatar } from "@/components/ui/UserAvatar";
import type { User } from "./usersApi";
import styles from "./users.module.css";

export function UserIdentity({ user, self }: { user: User; self: boolean }) {
  return (
    <div className={styles.identity}>
      <UserAvatar name={user.name} image={user.image} className={styles.avatar} roleColor={user.role} size={44} />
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
