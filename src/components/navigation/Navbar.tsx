"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { loadSession, sessionKey } from "@/lib/auth/session";
import { AccountMenu, MemberLinks } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";
import styles from "./navbar.module.css";

function MarketplaceLinks({ home }: { home: boolean }) {
  return (
    <nav aria-label="Main navigation" className={styles.links}>
      <Link href="/" aria-current={home ? "page" : undefined}>Home</Link>
      {["Explore Products", "Become a Seller"].map(label => (
        <span key={label} className={styles.upcoming} title="Coming soon">
          {label} <span className={styles.soon}>Soon</span>
        </span>
      ))}
    </nav>
  );
}

export function Navbar() {
  const path = usePathname();
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false });
  const user = session.data?.user;
  const navigation = <MarketplaceLinks home={path === "/"} />;
  const guestLinks = (
    <>
      <Link href="/login" className={styles.login} aria-current={path === "/login" ? "page" : undefined}>
        Log in
      </Link>
      <Link href="/register" className={styles.register} aria-current={path === "/register" ? "page" : undefined}>
        Register
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </>
  );

  // A failed session lookup should not make a signed-in member look logged out.
  const status = session.isPending ? (
    <span role="status" className={styles.loading}><span className="sr-only">Checking session…</span></span>
  ) : session.isError ? (
    <button className={styles.retry} onClick={() => session.refetch()} disabled={session.isFetching}>
      {session.isFetching ? "Checking…" : "Retry session"}
    </button>
  ) : null;

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="Nexora home">
          <Logo compact />
          Nexora
        </Link>
        <div className={styles.desktop}>{navigation}</div>
        <div className={styles.actions}>
          {status ?? (user ? <AccountMenu key={path} user={user} /> : guestLinks)}
        </div>
        <MobileMenu key={path}>
          {navigation}
          <div className={styles.mobileActions}>
            {status ?? (user ? <MemberLinks user={user} /> : guestLinks)}
          </div>
        </MobileMenu>
      </div>
    </header>
  );
}
