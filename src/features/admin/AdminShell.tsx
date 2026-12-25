"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { SignOut } from "@/features/auth/SignOut";
import { AdminIcon } from "./AdminIcon";
import styles from "./admin.module.css";

const dashboard = "/dashboard/admin";
const sections = [
  { title: "Workspace", links: [
    { href: dashboard, label: "Overview", icon: "overview" },
    { href: dashboard + "/users", label: "Users", icon: "users" },
    { href: dashboard + "/sellers", label: "Sellers", icon: "store" },
    { href: dashboard + "/products", label: "Products", icon: "catalog" },
    { href: dashboard + "/orders", label: "Orders", icon: "box" },
    { href: dashboard + "/payments", label: "Payments", icon: "wallet" },
    { href: dashboard + "/reviews", label: "Reviews", icon: "chat" },
    { href: dashboard + "/profile", label: "My profile", icon: "user" },
  ] },
  { title: "Marketplace", links: [
    { href: "/", label: "Home", icon: "home" },
    { href: "/explore", label: "Explore", icon: "catalog" },
  ] },
] as const;

function activePage(path: string) {
  const products = dashboard + "/products";
  return path.startsWith(products + "/") ? products : path;
}

function Navigation({ close }: { close?: () => void }) {
  const path = activePage(usePathname());
  return (
    <nav className={styles.nav} aria-label="Admin navigation">
      <div className={styles.brand}>
        <Link href={dashboard} onClick={close}><Logo compact /><span aria-hidden="true">Nexora</span></Link>
        {close && <button aria-label="Close navigation" onClick={close}><AdminIcon name="close" /></button>}
      </div>
      {sections.map(section => (
        <div key={section.title}>
          <p>{section.title}</p>
          {section.links.map(link => (
            <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}
              title={link.label} onClick={close} className={styles.item}>
              <AdminIcon name={link.icon} /><span>{link.label}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function LocalDate() {
  const [today, setToday] = useState<Date>();
  useEffect(() => {
    const frame = requestAnimationFrame(() => setToday(new Date()));
    const timer = setInterval(() => setToday(new Date()), 60000);
    return () => { cancelAnimationFrame(frame); clearInterval(timer); };
  }, []);
  return (
    <p className={styles.date}>
      {today && <>
        <span>{today.toLocaleDateString(undefined, { dateStyle: "full" })}</span>
        <span>{today.toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
      </>}
    </p>
  );
}

type Props = { name: string; image?: string | null; initialTheme: "light" | "dark" | "system"; children: ReactNode };

export function AdminShell({ name, image, initialTheme, children }: Props) {
  const [theme, setTheme] = useState(initialTheme);
  const [collapsed, setCollapsed] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const profile = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const current = sections.flatMap(section => [...section.links]).find(link => link.href === activePage(path));

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function closeDrawer() {
      if (desktop.matches) drawer.current?.close();
    }
    desktop.addEventListener("change", closeDrawer);
    return () => desktop.removeEventListener("change", closeDrawer);
  }, []);

  function toggleTheme() {
    const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    setTheme(next);
    // Read on the server so a reload starts in the selected theme.
    document.cookie = "nexora-admin-theme=" + next + "; Path=/dashboard/admin; Max-Age=31536000; SameSite=Lax";
  }

  return (
    <div className={styles.shell} data-theme={theme} data-collapsed={collapsed}>
      <aside className={styles.sidebar}><Navigation /></aside>
      <dialog ref={drawer} aria-label="Admin menu" className={styles.drawer}
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
        <Navigation close={() => drawer.current?.close()} />
      </dialog>
      <div className={styles.workspace}>
        <header className={styles.header}>
          <button className={styles.mobile} aria-label="Open navigation" aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}><AdminIcon name="menu" /></button>
          <button className={styles.desktop} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}><AdminIcon name="sidebar" /></button>
          <div className={styles.title}>
            <h1>{current?.label ?? "Dashboard"}</h1>
            <LocalDate />
          </div>
          <button onClick={toggleTheme} title="Toggle light and dark mode">
            <span className={styles.moon}><AdminIcon name="moon" /><span className="sr-only">Use dark mode</span></span>
            <span className={styles.sun}><AdminIcon name="sun" /><span className="sr-only">Use light mode</span></span>
          </button>
          <button className={styles.account} popoverTarget="admin-profile" aria-label={"Account menu for " + name}>
            <UserAvatar name={name} image={image} className={styles.avatar} size={44} />
            <span>{name}<small>Administrator</small></span>
            <AdminIcon name="down" />
          </button>
          <div id="admin-profile" popover="auto" ref={profile} className={styles.dropdown}>
            <div className={styles.menuIdentity}>
              <UserAvatar name={name} image={image} className={styles.avatar} size={44} />
              <strong>{name}</strong>
            </div>
            <Link href={dashboard + "/profile"} onClick={() => profile.current?.hidePopover()}>My profile</Link>
            <SignOut />
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
