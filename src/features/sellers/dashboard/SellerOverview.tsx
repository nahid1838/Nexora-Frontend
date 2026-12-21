"use client";

import Link from "next/link";
import { ArrowUpRight, UserRound, Wallet, BadgePercent } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";
import type { Member } from "@/lib/auth/session";
import { SellerCard } from "./SellerCard";
import { RecentProducts } from "./RecentProducts";

function EarningsCard() {
  return (
    <SellerCard className="flex flex-col gap-5 md:col-span-2 xl:col-span-1">
      <h2 className="flex items-center gap-2 font-semibold"><Wallet size={19} /> Seller earnings</h2>
      <div className="relative isolate mt-3 flex-1">
        <div aria-hidden="true" className="absolute inset-x-6 -top-3 bottom-6 -z-10 rounded-3xl border border-red-300/20 bg-[#4b242b]" />
        <div aria-hidden="true" className="absolute inset-x-3 -top-1.5 bottom-4 -z-10 rounded-3xl border border-red-300/20 bg-[#92232c]" />
        <div className="relative flex h-full min-h-40 flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#dc1c24] via-[#bb101d] to-[#740416] p-5">
          <div className="pointer-events-none absolute -top-24 -right-28 size-72 rounded-full bg-[repeating-radial-gradient(circle,transparent_0_10px,#ffffff26_11px_12px)]" aria-hidden="true" />
          <div className="relative flex items-center justify-between text-sm font-medium">
            Total earnings <span className="rounded-full bg-black/25 px-3 py-1 text-xs">BDT</span>
          </div>
          <p className="relative mt-6 text-xl font-semibold tracking-tight">Unavailable</p>
          <p className="relative mt-1 text-sm">Verified sales will appear here.</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[#b4b4be]">Available earnings</span><strong>Unavailable</strong>
      </div>
      <p className="-mt-3 text-xs text-[#b4b4be]">Withdrawable balance is not tracked.</p>
    </SellerCard>
  );
}

function RevenueSplit() {
  const reduced = useReducedMotion();
  return (
    <SellerCard className="flex flex-col">
      <h2 className="flex items-center gap-2 font-semibold"><BadgePercent size={19} /> Revenue split</h2>
      <div className="relative mx-auto my-5 grid size-40 place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#eeeef4" strokeWidth="13" />
          <motion.circle cx="60" cy="60" r="52" fill="none" stroke="#ff5258" strokeWidth="13"
            initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: .9 }}
            transition={{ duration: .7, ease: "easeOut" }} />
        </svg>
        <div className="text-center"><strong className="text-3xl tracking-tight">90%</strong><p className="text-xs text-[#b4b4be]">Your share</p></div>
      </div>
      <dl className="mt-auto grid gap-3 text-sm">
        <div className="flex justify-between"><dt className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#ff5258]" />Seller share</dt><dd>90%</dd></div>
        <div className="flex justify-between"><dt className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-white" />Platform fee</dt><dd>10%</dd></div>
      </dl>
    </SellerCard>
  );
}

export function SellerOverview({ member }: { member: Member }) {
  const reduced = useReducedMotion();
  return (
    <motion.div initial={reduced ? false : { y: 8, opacity: .6 }} animate={{ y: 0, opacity: 1 }}
      transition={{ duration: .3 }} className="grid gap-5 tabular-nums md:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1fr]">
      <EarningsCard />
      <RevenueSplit />
      <SellerCard className="flex flex-col">
        <h2 className="flex items-center gap-2 font-semibold"><UserRound size={19} /> Seller account</h2>
        <div className="my-6 flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <UserAvatar name={member.name} image={member.image} size={80} className="size-20 bg-[#39171e] text-xl font-bold text-[#ffb1b4] ring-4 ring-white/5" />
          <strong className="max-w-full text-xl tracking-tight wrap-anywhere">{member.name}</strong>
          <span className="rounded-full bg-[#26262b] px-3 py-1 text-xs text-[#b4b4be]">{member.role}</span>
        </div>
        <Button asChild variant="secondary"><Link href="/dashboard/seller/profile">My profile <ArrowUpRight /></Link></Button>
      </SellerCard>
      <RecentProducts memberId={member.id} />
    </motion.div>
  );
}
