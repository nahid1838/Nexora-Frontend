"use client";

import Link from "next/link";
import { ArrowUpRight, Wallet, BadgePercent } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { Button } from "@/components/ui/button";
import type { Member } from "@/lib/auth/session";
import { SellerCard } from "./SellerCard";
import { RecentProducts } from "./RecentProducts";
import { ProductApproval } from "./ProductApproval";
import { price } from "@/components/marketplace/ProductCard";
import { useSellerOverview, type Analytics } from "./useSellerOverview";
import { SalesChart } from "./SalesChart";
import { ProductPerformance, RecentSales, RecentReviews } from "./SellerActivity";

function EarningsCard({ stats }: { stats: Analytics | undefined }) {
  return (
    <SellerCard className="flex flex-col gap-5 md:col-span-2 xl:col-span-1 xl:row-span-2">
      <h2 className="flex items-center gap-2 font-semibold"><Wallet size={19} /> Seller earnings</h2>
      <div className="relative isolate mt-3 flex-1">
        <div aria-hidden="true" className="absolute inset-x-6 -top-3 bottom-6 -z-10 rounded-3xl border border-red-300/20 bg-[#4b242b]" />
        <div aria-hidden="true" className="absolute inset-x-3 -top-1.5 bottom-4 -z-10 rounded-3xl border border-red-300/20 bg-[#92232c]" />
        <div className="relative flex h-full min-h-40 flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br from-[#dc1c24] via-[#bb101d] to-[#740416] p-5">
          <div className="pointer-events-none absolute -top-24 -right-28 size-72 rounded-full bg-[repeating-radial-gradient(circle,transparent_0_10px,#ffffff26_11px_12px)]" aria-hidden="true" />
          <div className="relative flex items-center justify-between text-sm font-medium">
            Total earnings <span className="rounded-full bg-black/25 px-3 py-1 text-xs">BDT</span>
          </div>
          <p className="relative mt-6 text-3xl font-bold tracking-tight wrap-anywhere">{stats ? price(stats.net) : "—"}</p>
          <p className="relative mt-1 text-sm">Estimated net · All time</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[#b4b4be]">Available earnings</span><strong>Unavailable</strong>
      </div>
      <p className="-mt-3 text-xs text-[#b4b4be]">Withdrawable balance is not tracked.</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-[#b4b4be]">Total sales</span>
        <strong>{stats ? stats.units.toLocaleString("en-US") + " units" : "—"}</strong>
      </div>
      {stats && <RecentSales sales={stats.recentSales} />}
    </SellerCard>
  );
}

function RevenueSplit({ stats }: { stats: Analytics | undefined }) {
  const reduced = useReducedMotion();
  return (
    <SellerCard className="flex flex-col">
      <h2 className="flex items-center gap-2 font-semibold"><BadgePercent size={19} /> Revenue split</h2>
      <p className="mt-5 flex items-baseline gap-2 text-sm text-[#b4b4be]">
        <strong className="text-3xl tracking-tight text-white">90%</strong> Your share
      </p>
      <div aria-hidden="true" className="my-5 flex h-3 gap-1">
        <motion.span className="w-9/10 origin-left rounded-full bg-[#ff5258]"
          initial={reduced ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .6 }} />
        <span className="flex-1 rounded-full bg-white" />
      </div>
      <p className="mb-3 text-xs text-[#b4b4be]">All time · BDT</p>
      <dl className="mt-auto grid gap-3 text-sm wrap-anywhere">
        <div className="flex flex-wrap justify-between gap-1"><dt>Gross sales</dt><dd>{stats ? price(stats.gross) : "—"}</dd></div>
        <div className="flex flex-wrap justify-between gap-1 text-[#ff858a]"><dt>Seller share · 90%</dt><dd>{stats ? price(stats.net) : "—"}</dd></div>
        <div className="flex flex-wrap justify-between gap-1"><dt>Platform fee · 10%</dt><dd>{stats ? price(stats.commission) : "—"}</dd></div>
      </dl>
    </SellerCard>
  );
}

export function SellerOverview({ member }: { member: Member }) {
  const reduced = useReducedMotion();
  const query = useSellerOverview(member.id);
  const stats = query.data?.analytics;
  return (
    <motion.div initial={reduced ? false : { y: 8, opacity: .6 }} animate={{ y: 0, opacity: 1 }}
      transition={{ duration: .3 }} className="grid gap-5 tabular-nums md:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1fr]">
      <EarningsCard stats={stats} />
      <ProductApproval query={query} />
      <div className="grid min-w-0 gap-5">
        <RevenueSplit stats={stats} />
        <SellerCard className="flex flex-col justify-center gap-4">
          <div className="flex items-center gap-3">
            <UserAvatar name={member.name} image={member.image} size={48} className="size-12 shrink-0 bg-[#39171e] font-bold text-[#ffb1b4]" />
            <div className="min-w-0 wrap-anywhere">
              <strong>{member.name}</strong>
              <p className="text-sm text-[#b4b4be]">{member.role} account</p>
            </div>
          </div>
          <Button asChild variant="secondary"><Link href="/dashboard/seller/profile">My profile <ArrowUpRight /></Link></Button>
        </SellerCard>
      </div>
      {stats && <>
        <SalesChart monthly={stats.monthly} />
        <ProductPerformance products={stats.bestSellers} />
        <RecentReviews stats={stats} />
      </>}
      <RecentProducts memberId={member.id} />
    </motion.div>
  );
}
