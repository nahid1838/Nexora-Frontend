import Link from "next/link";
import { useEffect, useRef } from "react";
import { SignOut } from "@/features/auth/SignOut";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { Member } from "@/lib/auth/session";
import { LinkPending } from "./LinkPending";
import styles from "./navbar.module.css";

export function MemberLinks({ user }: { user: Member }) {
  return (
    <div className={styles.member}>
      <div className={styles.identity}>
        <UserAvatar name={user.name} image={user.image} className={styles.avatar} size={40} singleLetter />
        <div><strong>{user.name}</strong><span>{user.role}</span></div>
      </div>
      <Link href="/profile" prefetch={false}>My profile</Link>
      {user.role === "Buyer" && <Link href="/cart" prefetch={false}>My cart</Link>}
      {user.role === "Buyer" && <Link href="/wishlist" prefetch={false}>My wishlist</Link>}
      <Link href={`/dashboard/${user.role.toLowerCase()}`} prefetch={false} className="gap-1.5">Dashboard <LinkPending /></Link>
      <SignOut />
    </div>
  );
}

export function AccountMenu({ user }: { user: Member }) {
  const container = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const menu = container.current;
    if (!menu) return;

    function closeOutside(event: Event) {
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);

  return (
    <>
      <Link className={styles.dashboard + " gap-1.5"} href={`/dashboard/${user.role.toLowerCase()}`} prefetch={false}>
        Dashboard <LinkPending />
      </Link>
      <details ref={container} className={styles.account} onKeyDown={event => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary aria-label={`Account for ${user.name}`}>
          <UserAvatar name={user.name} image={user.image} className={styles.avatar} size={40} singleLetter />
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="m3 5 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <MemberLinks user={user} />
      </details>
    </>
  );
}
