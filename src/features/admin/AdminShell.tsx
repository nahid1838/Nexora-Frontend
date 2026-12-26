"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { SignOut } from "@/features/auth/SignOut";
import { cn } from "@/lib/utils";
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

const avatarTone =
  "grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,var(--active),color-mix(in_srgb,var(--active)_64%,#9aa0ff))] text-sm font-semibold text-white shadow-[0_6px_16px_rgba(74,79,230,0.34)]";

const iconButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line/80 bg-canvas/60 text-ink transition-colors hover:border-accent/45 hover:bg-canvas hover:text-accent motion-reduce:transition-none";

function activePage(path: string) {
  const products = dashboard + "/products";
  return path.startsWith(products + "/") ? products : path;
}

function Navigation({ close }: { close?: () => void }) {
  const path = activePage(usePathname());
  return (
    <nav className="flex min-h-full flex-col px-4 py-4 lg:group-data-[collapsed=true]:px-2" aria-label="Admin navigation">
      <div className="flex items-center justify-between gap-3 px-1.5 pb-3 lg:group-data-[collapsed=true]:justify-center lg:group-data-[collapsed=true]:px-0">
        <Link href={dashboard} onClick={close} className="flex items-center gap-2.5">
          <Logo compact />
          <span aria-hidden="true" className="text-[1.32rem] font-extrabold tracking-[-0.055em] text-ink lg:group-data-[collapsed=true]:sr-only">
            Nexora
          </span>
        </Link>
        {close && (
          <button type="button" aria-label="Close navigation" onClick={close} className={iconButton}>
            <AdminIcon name="close" />
          </button>
        )}
      </div>
      {sections.map(section => (
        <div key={section.title} className="mt-7 lg:group-data-[collapsed=true]:mt-4">
          <p className="mx-3 mb-2 text-[0.68rem] font-semibold tracking-[0.14em] text-muted uppercase lg:group-data-[collapsed=true]:sr-only">
            {section.title}
          </p>
          <div className="space-y-1">
            {section.links.map(link => (
              <Link key={link.href} href={link.href} aria-current={path === link.href ? "page" : undefined}
                title={link.label} onClick={close}
                className="flex min-h-11 items-center gap-3 rounded-2xl px-3.5 text-[0.92rem] font-medium text-muted transition-colors duration-200 hover:bg-canvas hover:text-ink motion-reduce:transition-none aria-[current=page]:bg-active aria-[current=page]:text-white aria-[current=page]:shadow-[0_10px_22px_rgba(74,79,230,0.36)] lg:group-data-[collapsed=true]:justify-center lg:group-data-[collapsed=true]:px-0">
                <AdminIcon name={link.icon} />
                <span className="truncate lg:group-data-[collapsed=true]:sr-only">{link.label}</span>
              </Link>
            ))}
          </div>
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
    <p className="mt-0.5 min-h-5 text-[0.75rem] text-muted min-[741px]:text-[0.85rem]">
      {today && <>
        <span className="hidden min-[741px]:inline">{today.toLocaleDateString(undefined, { dateStyle: "full" })}</span>
        <span className="inline min-[741px]:hidden">{today.toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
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
  const reduced = useReducedMotion();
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
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        data-collapsed={collapsed}
        className={cn(
          styles.shell,
          "group relative grid min-h-dvh grid-cols-1 items-start gap-[var(--gap)] bg-canvas p-[var(--gap)] text-ink",
          "bg-[image:radial-gradient(60rem_36rem_at_-10%_-10%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_60%),radial-gradient(46rem_30rem_at_110%_-20%,color-mix(in_srgb,var(--accent)_7%,transparent),transparent_55%)]",
          "transition-[background-color,grid-template-columns] duration-300 ease-out motion-reduce:transition-none",
          collapsed ? "lg:grid-cols-[5.25rem_minmax(0,1fr)]" : "lg:grid-cols-[15rem_minmax(0,1fr)]",
        )}
      >
        <aside className="sticky top-[var(--gap)] hidden h-[calc(100dvh-2*var(--gap))] overflow-y-auto rounded-[1.5rem] border border-line/80 bg-linear-to-b from-panel to-panel-2 shadow-[var(--shadow-md)] lg:block">
          <Navigation />
        </aside>
        <dialog ref={drawer} aria-label="Admin menu"
          className={cn(
            styles.drawer,
            "fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(18rem,92vw)] max-w-[92vw] rounded-r-[1.5rem] border-0 bg-panel p-0 text-ink shadow-[var(--shadow-lg)] backdrop:bg-[#090b26a6] backdrop:backdrop-blur-sm motion-safe:open:animate-enter",
          )}
          onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
          <div className="h-full overflow-y-auto">
            <Navigation close={() => drawer.current?.close()} />
          </div>
        </dialog>
        <div className="min-w-0">
          <header className="sticky top-[var(--gap)] z-30 mb-[var(--gap)] flex items-center gap-3 rounded-[1.5rem] border border-line/80 bg-panel/85 px-3 py-2.5 text-ink shadow-[var(--shadow-sm)] backdrop-blur-xl max-[741px]:gap-2">
            <button type="button" className={cn(iconButton, "lg:hidden")} aria-label="Open navigation" aria-haspopup="dialog"
              onClick={() => drawer.current?.showModal()}><AdminIcon name="menu" /></button>
            <button type="button" className={cn(iconButton, "hidden lg:grid")} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}><AdminIcon name="sidebar" /></button>
            <div className="mr-auto min-w-0">
              <h1 className="truncate text-[clamp(1.15rem,2.2vw,1.65rem)] leading-tight font-bold tracking-[-0.045em]">
                {current?.label ?? "Dashboard"}
              </h1>
              <LocalDate />
            </div>
            <button type="button" onClick={toggleTheme} title="Toggle light and dark mode" className={iconButton}>
              <span className="group-data-[theme=dark]:hidden dark:group-data-[theme=system]:hidden">
                <AdminIcon name="moon" /><span className="sr-only">Use dark mode</span>
              </span>
              <span className="hidden group-data-[theme=dark]:block dark:group-data-[theme=system]:block">
                <AdminIcon name="sun" /><span className="sr-only">Use light mode</span>
              </span>
            </button>
            <button type="button"
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-transparent p-0.5 pr-2 text-left transition-colors hover:border-line/80 hover:bg-canvas/70 motion-reduce:transition-none max-[741px]:pr-0.5"
              popoverTarget="admin-profile" aria-label={"Account menu for " + name}>
              <UserAvatar name={name} image={image} className={avatarTone} size={44} />
              <span className="hidden max-w-[13vw] min-w-0 min-[741px]:block">
                <span className="block truncate text-[0.9rem] leading-tight font-semibold">{name}</span>
                <small className="block truncate text-xs font-normal text-muted">Administrator</small>
              </span>
              <span className="hidden text-muted min-[741px]:block"><AdminIcon name="down" /></span>
            </button>
          </header>
          <div id="admin-profile" popover="auto" ref={profile}
            className={cn(
              "fixed top-[calc(var(--gap)+4.5rem)] right-[var(--gap)] bottom-auto left-auto m-0 w-72 max-w-[80vw] rounded-[1.4rem] border border-line bg-panel p-2 text-ink shadow-[var(--shadow-lg)]",
              "motion-safe:open:animate-enter",
              "[&>a]:flex [&>a]:min-h-11 [&>a]:items-center [&>a]:justify-between [&>a]:rounded-xl [&>a]:px-3 [&>a]:text-sm [&>a]:font-medium [&>a]:text-ink [&>a]:transition-colors [&>a:hover]:bg-canvas [&>a:hover]:text-accent motion-reduce:[&>a]:transition-none",
              "[&>button]:flex! [&>button]:min-h-11! [&>button]:w-full! [&>button]:items-center! [&>button]:justify-between! [&>button]:rounded-xl! [&>button]:bg-transparent! [&>button]:px-3! [&>button]:py-2.5! [&>button]:text-left! [&>button]:text-sm! [&>button]:font-medium! [&>button]:text-[var(--rose)]! [&>button]:hover:bg-[color-mix(in_srgb,var(--rose)_10%,var(--panel))]!",
            )}>
            <div className="mb-1 flex items-center gap-3 border-b border-line px-2 pt-1 pb-3">
              <UserAvatar name={name} image={image} className={avatarTone} size={44} />
              <div className="min-w-0">
                <strong className="block truncate text-sm font-semibold">{name}</strong>
                <span className="block text-xs text-muted">Administrator</span>
              </div>
            </div>
            <Link href={dashboard + "/profile"} onClick={() => profile.current?.hidePopover()}>My profile</Link>
            <SignOut />
          </div>
          <main className="min-w-0">
            <motion.div key={path} initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}>
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
