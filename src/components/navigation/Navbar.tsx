"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { loadSession, sessionKey } from "@/lib/auth/session";
import { AccountMenu, MemberLinks } from "./AccountMenu";
import { MobileMenu } from "./MobileMenu";
import ui from "@/components/ui/public.module.css";
import styles from "./navbar.module.css";

function MarketplaceLinks({ path }: { path: string }) {
  return (
    <nav aria-label="Main navigation" className={styles.links}>
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>Home</Link>
      <Link href="/explore" aria-current={path === "/explore" ? "page" : undefined}>Explore Products</Link>
      <Link href="/become-a-seller" aria-current={path === "/become-a-seller" ? "page" : undefined}>
        Become a Seller
      </Link>
    </nav>
  );
}

export function Navbar() {
  const path = usePathname();
  const reduced = useReducedMotion() ?? false;
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false });
  const user = session.data?.user;
  const navigation = <MarketplaceLinks path={path} />;
  const guestLinks = (
    <>
      <Link href="/login" className={styles.login} aria-current={path === "/login" ? "page" : undefined}>
        Log in
      </Link>
      <Link href="/register" className={`${ui.primaryAction} ${styles.register}`} aria-current={path === "/register" ? "page" : undefined}>
        Register
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </>
  );

  // A failed session lookup should not make a signed-in member look logged out.
  const status = session.isPending ? (
    <span role="status" className={styles.loading + " relative overflow-hidden"}>
      <span className="sr-only">Checking session…</span>
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        animate={reduced ? undefined : { x: ["-120%", "220%"] }}
        transition={reduced ? undefined : { duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
    </span>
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
          {user?.role === "Buyer" && (
            <Link href="/cart" prefetch={false} aria-label="Shopping cart" className="grid size-11 place-items-center rounded-full hover:bg-white/15">
              <ShoppingCart size={20} />
            </Link>
          )}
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
