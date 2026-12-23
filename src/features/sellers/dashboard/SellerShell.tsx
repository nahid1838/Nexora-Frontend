"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown, LayoutDashboard, Menu, Package, Plus, ReceiptText, Search, Star, Store, UserRound, Wallet, X } from "lucide-react";
import { MotionConfig } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { SignOut } from "@/features/auth/SignOut";
import type { Member } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { NewProductSheet } from "./NewProductSheet";
import { productsPath } from "../products/api";

function heading(path: string) {
  if (path === root) return "Seller overview";
  if (path === root + "/sales") return "Sales";
  if (path === root + "/earnings") return "Earnings";
  if (path === root + "/reviews") return "Reviews";
  if (path === productsPath) return "My products";
  if (path.endsWith("/add")) return "Add New Product";
  if (path.endsWith("/edit")) return "Edit product";
  if (path.startsWith(productsPath + "/")) return "Product details";
  return "My profile";
}

const root = "/dashboard/seller";
export const SellerSearch = createContext("");
const links = [
  { label: "Overview", href: root, icon: LayoutDashboard },
  { label: "Sales", href: root + "/sales", icon: ReceiptText },
  { label: "Earnings", href: root + "/earnings", icon: Wallet },
  { label: "Reviews", href: root + "/reviews", icon: Star },
  { label: "Products", href: productsPath, icon: Package },
  { label: "My profile", href: root + "/profile", icon: UserRound },
  { label: "Marketplace", href: "/", icon: Store },
];

function Navigation({ close }: { close?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Seller navigation" className={cn("flex flex-col gap-2", !close && "rounded-full bg-[#1c1c20] p-2")}>
      {links.map(({ label, href, icon: Icon }) => (
        <Link key={href} href={href} aria-label={label}
          aria-current={path === href || (href === productsPath && path.startsWith(href + "/")) ? "page" : undefined}
          onClick={close} className={cn("group relative flex min-h-12 items-center gap-3 rounded-full text-[#b4b4be] transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-[#d91c22] aria-[current=page]:text-white",
            close ? "px-4 text-sm font-semibold" : "size-12 justify-center")}>
          <Icon size={20} />
          {close ? label : (
            <span aria-hidden="true" className="pointer-events-none absolute left-[calc(100%+1rem)] rounded-lg bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-black opacity-0 shadow-lg group-hover:opacity-100 group-focus-visible:opacity-100">
              {label}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

function MobileNavigation() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" className="size-11 px-0 lg:hidden" aria-label="Open seller navigation"><Menu /></Button>
      </SheetTrigger>
      <SheetContent side="left" className="max-w-xs bg-[#0b0b0d]">
        <SheetTitle className="flex items-center gap-2 text-xl font-bold"><Logo compact />Nexora</SheetTitle>
        <SheetDescription className="mb-6 mt-2 text-sm text-[#b4b4be]">Seller dashboard</SheetDescription>
        <Navigation close={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function SellerShell({ member, children }: { member: Member; children: ReactNode }) {
  const path = usePathname();
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#0b0b0d] text-white scheme-dark selection:bg-red-800 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[#ff7d82]">
        <div className="mx-auto flex max-w-[1560px] gap-7 px-4 py-5 sm:px-7 lg:py-8">
          <aside className="sticky top-8 z-10 hidden h-fit flex-col items-center gap-10 lg:flex">
            <Link href={root} aria-label="Nexora seller overview" className="grid size-12 place-items-center"><Logo compact /></Link>
            <Navigation />
          </aside>
          <div className="min-w-0 flex-1">
            <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <MobileNavigation />
              {path === root && (
                <form role="search" className="order-last flex min-h-12 w-full items-center gap-3 rounded-full border border-white/10 bg-[#1c1c20] px-4 text-[#b4b4be] focus-within:border-[#ff5258] focus-within:ring-3 focus-within:ring-red-400/15 md:order-none md:w-auto md:max-w-md md:flex-1"
                  onSubmit={event => { event.preventDefault(); document.getElementById("recent-products")?.focus(); }}>
                  <Search size={19} />
                  <input type="text" ref={input} role="searchbox" aria-label="Search your six most recent products" aria-controls="recent-products"
                    placeholder="Search your latest 6 products" value={search} maxLength={100}
                    className="min-w-0 flex-1 text-white outline-none! placeholder:text-[#b4b4be] sm:text-sm"
                    onKeyDown={event => { if (event.key === "Escape") setSearch(""); }}
                    onChange={event => setSearch(event.target.value)} />
                  {search && <button type="button" aria-label="Clear search" className="grid size-11 cursor-pointer place-items-center"
                    onClick={() => { setSearch(""); input.current?.focus(); }}><X size={18} /></button>}
                </form>
              )}
              <div className="ml-auto flex items-center gap-3 sm:gap-5">
                {path === productsPath + "/add" ? <NewProductSheet /> : (
                  <Button asChild className="gap-1.5 px-3 text-xs sm:px-5 sm:text-sm">
                    <Link href={productsPath + "/add"}><Plus />Add New Product</Link>
                  </Button>
                )}
                <button popoverTarget="seller-account" aria-label={"Account menu for " + member.name}
                  className="flex cursor-pointer items-center gap-2 rounded-full">
                  <UserAvatar name={member.name} image={member.image} size={44} className="size-11 bg-[#39171e] font-bold text-[#ffb1b4]" />
                  <ChevronDown className="hidden sm:block" size={16} />
                </button>
                <div popover="auto" id="seller-account" className="fixed inset-auto top-20 right-4 m-0 w-60 rounded-3xl border border-white/10 bg-[#1c1c20] p-4 text-white shadow-xl sm:right-8 lg:top-24">
                  <p className="mb-2 font-semibold wrap-anywhere">{member.name}</p>
                  <Link href={root + "/profile"} onClick={() => document.getElementById("seller-account")?.hidePopover()}
                    className="mb-2 flex min-h-11 items-center justify-between text-sm text-[#b4b4be] hover:text-white">My profile <ArrowUpRight size={16} /></Link>
                  <SignOut />
                </div>
              </div>
            </header>
            <main>
              <h1 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{heading(path)}</h1>
              <SellerSearch.Provider value={search}>{children}</SellerSearch.Provider>
            </main>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
