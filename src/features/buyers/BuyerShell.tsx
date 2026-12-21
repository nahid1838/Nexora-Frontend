"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Compass, Heart, House, LayoutDashboard, Menu, ReceiptText, Search, ShoppingCart, Star, Store, UserRound } from "lucide-react";
import { MotionConfig } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { SignOut } from "@/features/auth/SignOut";
import type { Member } from "@/lib/auth/session";

const root = "/dashboard/buyer";
const groups = [
  { title: "Workspace", links: [
    { href: root, label: "Overview", icon: LayoutDashboard },
    { href: root + "/purchases", label: "My purchases", icon: ReceiptText },
    { href: root + "/reviews", label: "My reviews", icon: Star },
    { href: "/cart", label: "My cart", icon: ShoppingCart },
    { href: "/wishlist", label: "My wishlist", icon: Heart },
    { href: root + "/profile", label: "My profile", icon: UserRound },
  ] },
  { title: "Marketplace", links: [
    { href: "/", label: "Home", icon: House },
    { href: "/explore", label: "Explore products", icon: Compass },
  ] },
];

function Navigation({ close }: { close?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Buyer navigation" className="flex flex-1 flex-col gap-8 text-sm text-zinc-700">
      {groups.map(group => (
        <div key={group.title} className="space-y-1">
          <p className="mb-3 px-4 text-[11px] font-bold tracking-widest text-zinc-500 uppercase">{group.title}</p>
          {group.links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={close}
              aria-current={path === href || (href !== root && path.startsWith(href + "/")) ? "page" : undefined}
              className="flex min-h-12 items-center gap-3 rounded-2xl px-4 font-semibold transition-colors hover:bg-zinc-100 aria-[current=page]:bg-[#d91c22] aria-[current=page]:text-white">
              <Icon size={19} />{label}
            </Link>
          ))}
        </div>
      ))}
      <div className="mt-auto space-y-4">
        <Link href="/become-a-seller" onClick={close} className="block rounded-2xl bg-red-50 p-4 text-[#ac141c] transition-colors hover:bg-red-100">
          <Store className="mb-3" />
          <span className="flex items-center justify-between font-bold">Become a seller <ArrowUpRight size={16} /></span>
        </Link>
        <div className="border-t border-zinc-200 pt-3 [&_button]:w-full [&_button]:font-semibold [&_button:hover]:bg-zinc-100"><SignOut /></div>
      </div>
    </nav>
  );
}

function Drawer() {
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
        <Button variant="ghost" aria-label="Open buyer navigation" className="size-11 shrink-0 bg-zinc-100 p-0 text-black hover:bg-zinc-200 lg:hidden"><Menu /></Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex max-w-xs flex-col bg-white p-5 text-zinc-950 [&_a:focus-visible]:outline-red-700">
        <SheetTitle className="flex items-center gap-2 text-xl font-bold"><Logo compact />Nexora</SheetTitle>
        <SheetDescription className="mb-7 mt-2 text-sm text-zinc-600">Buyer dashboard</SheetDescription>
        <Navigation close={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function BuyerShell({ member, children }: { member: Member; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#f6f6f8] text-[#151517] scheme-light [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-red-600">
        <div className="mx-auto flex max-w-[1600px]">
          <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-10 overflow-y-auto border-r border-zinc-200 bg-white p-5 lg:flex">
            <Link href="/" aria-label="Nexora home" className="flex items-center gap-2 px-3 py-2 text-2xl font-extrabold tracking-tight"><Logo compact />Nexora</Link>
            <Navigation />
          </aside>
          <div className="min-w-0 flex-1">
            <header className="flex flex-wrap items-center gap-3 border-b border-zinc-200 bg-white px-4 py-4 sm:px-7 xl:px-10">
              <Drawer />
              <span className="font-bold sm:text-lg">Buyer dashboard</span>
              <form role="search" action="/explore" className="order-last flex w-full items-center rounded-full bg-zinc-100 pl-4 focus-within:ring-2 focus-within:ring-red-600 md:order-none md:ml-auto md:w-auto md:max-w-sm md:flex-1">
                <input type="search" name="q" maxLength={120} aria-label="Search marketplace" placeholder="Search products"
                  className="min-w-0 flex-1 text-sm outline-none! placeholder:text-zinc-600" />
                <button aria-label="Search" className="grid size-11 cursor-pointer place-items-center rounded-full hover:text-red-700"><Search size={18} /></button>
              </form>
              <Link href={root + "/profile"} aria-label="Open my profile" className="ml-auto flex items-center gap-3 rounded-full md:ml-2">
                <UserAvatar name={member.name} image={member.image} size={44} className="size-11 bg-red-100 font-bold text-red-800" />
                <span className="hidden max-w-36 truncate text-sm font-semibold xl:block">{member.name}</span>
              </Link>
            </header>
            <main className="space-y-8 px-4 py-6 sm:p-7 xl:p-10">{children}</main>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
