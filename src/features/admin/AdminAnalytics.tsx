"use client";

import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { price } from "@/components/marketplace/ProductCard";
import { cn } from "@/lib/utils";
import { AdminIcon } from "./AdminIcon";
import { ChartCard } from "./charts/ChartCard";
import { RegistrationChart } from "./charts/RegistrationChart";
import { CategoryChart } from "./charts/CategoryChart";
import { RevenueChart } from "./charts/RevenueChart";
import { RoleChart } from "./charts/RoleChart";

export type Overview = {
  totalUsers: number;
  roles: { Buyer: number; Seller: number; Admin: number };
  totalProducts: number;
  pendingProducts: number;
  pendingApplications: number;
  totalOrders: number;
  totalSales: number;
  totalEarnings: number;
  registrations: { month: string; count: number }[];
  sales: { month: string; units: number; gross: number }[];
  categories: { name: string; count: number }[];
};

async function getOverview(memberId: string) {
  const headers = await memberHeaders(memberId);
  const response = await browserApi.get<ApiResult<Overview>>("/dashboard/admin", { headers });
  return response.data.data;
}

const tones = {
  success: {
    tile: "bg-[color-mix(in_srgb,var(--success)_14%,var(--panel))] text-success",
    surface: "bg-[linear-gradient(155deg,color-mix(in_srgb,var(--success)_9%,var(--panel)),var(--panel)_58%)]",
  },
  accent: {
    tile: "bg-soft text-accent",
    surface: "bg-[linear-gradient(155deg,color-mix(in_srgb,var(--accent)_9%,var(--panel)),var(--panel)_58%)]",
  },
  violet: {
    tile: "bg-[color-mix(in_srgb,light-dark(#7c3aed,#a78bfa)_14%,var(--panel))] text-[color:light-dark(#6d28d9,#c4b5fd)]",
    surface: "",
  },
  sky: {
    tile: "bg-[color-mix(in_srgb,light-dark(#0891b2,#67e8f9)_14%,var(--panel))] text-[color:light-dark(#0e7490,#67e8f9)]",
    surface: "",
  },
  warning: {
    tile: "bg-[color-mix(in_srgb,var(--warning)_14%,var(--panel))] text-warning",
    surface: "",
  },
  rose: {
    tile: "bg-[color-mix(in_srgb,var(--rose)_14%,var(--panel))] text-rose",
    surface: "",
  },
} as const;

const chartEntrance = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

function ChartEntrance({ reduced, delay, className, children }: {
  reduced: boolean | null;
  delay: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={reduced ? false : chartEntrance.hidden}
      animate={chartEntrance.visible}
      transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : delay, ease }}
      className={cn("min-w-0", className)}>
      {children}
    </motion.div>
  );
}

function OverviewLoading() {
  return (
    <div className="grid gap-4 tabular-nums xl:gap-5">
      <p role="status" className="sr-only">Loading marketplace statistics…</p>
      <div aria-hidden="true" className="grid animate-pulse gap-4 motion-reduce:animate-none xl:gap-5">
        <div className="rounded-[1.5rem] border border-line/80 bg-panel p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="h-6 w-36 rounded-full bg-canvas" />
          <div className="mt-4 h-8 w-60 max-w-full rounded-lg bg-canvas" />
          <div className="mt-3 h-4 w-80 max-w-full rounded-lg bg-canvas/80" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12 xl:gap-5">
          <div className="h-40 rounded-[1.45rem] border border-line/80 bg-panel sm:col-span-2 sm:h-44 xl:col-span-4" />
          <div className="h-40 rounded-[1.45rem] border border-line/80 bg-panel sm:h-44 xl:col-span-4" />
          <div className="h-40 rounded-[1.45rem] border border-line/80 bg-panel sm:h-44 xl:col-span-4" />
          <div className="h-28 rounded-[1.45rem] border border-line/80 bg-panel xl:col-span-3" />
          <div className="h-28 rounded-[1.45rem] border border-line/80 bg-panel xl:col-span-3" />
          <div className="h-28 rounded-[1.45rem] border border-line/80 bg-panel xl:col-span-3" />
          <div className="h-28 rounded-[1.45rem] border border-line/80 bg-panel xl:col-span-3" />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
          <div className="h-64 rounded-[1.5rem] border border-line/80 bg-panel xl:col-span-5" />
          <div className="h-64 rounded-[1.5rem] border border-line/80 bg-panel xl:col-span-7" />
          <div className="h-64 rounded-[1.5rem] border border-line/80 bg-panel xl:col-span-7" />
          <div className="h-64 rounded-[1.5rem] border border-line/80 bg-panel xl:col-span-5" />
        </div>
      </div>
    </div>
  );
}

function OverviewError({ onRetry }: { onRetry: () => void }) {
  return (
    <section aria-label="Statistics unavailable"
      className="relative isolate overflow-hidden rounded-[1.5rem] border border-line/80 bg-panel p-6 shadow-[var(--shadow-sm)] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-16 -z-10 size-56 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--warning)_20%,transparent),transparent_68%)]" />
      <div className="flex max-w-xl flex-col items-start gap-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--warning)_14%,var(--panel))] text-warning">
          <AdminIcon name="clock" />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-[-0.035em] text-ink">Statistics unavailable</h2>
          <p role="alert" className="mt-2 text-sm leading-relaxed text-muted">We couldn’t load the latest marketplace data.</p>
        </div>
        <button type="button" onClick={onRetry}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-active px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_rgba(74,79,230,0.32)] transition-opacity duration-200 hover:opacity-90 motion-reduce:transition-none">
          <AdminIcon name="refresh" /> Try again
        </button>
      </div>
    </section>
  );
}

export function AdminAnalytics({ memberId }: { memberId: string }) {
  const query = useQuery({
    queryKey: ["admin", "overview", memberId],
    queryFn: () => getOverview(memberId),
    retry: false,
    gcTime: 0,
  });
  const reduced = useReducedMotion();

  if (query.isPending) return <OverviewLoading />;
  if (query.isError) return <OverviewError onRetry={() => { query.refetch(); }} />;

  const data = query.data;
  // Gross and commission come only from Completed orders whose payment is Paid.
  const cards = [
    { label: "Total Earnings", value: data.totalEarnings, icon: "wallet", detail: "10% platform commission", money: true, tone: "featured", span: "sm:col-span-2 xl:col-span-4" },
    { label: "Total Sales", value: data.totalSales, icon: "receipt", detail: "Gross value of verified sales", money: true, tone: "success", span: "xl:col-span-4" },
    { label: "Total Orders", value: data.totalOrders, icon: "box", detail: "All marketplace orders", money: false, tone: "accent", span: "xl:col-span-4" },
    { label: "Total Users", value: data.totalUsers, icon: "user", detail: "All registered accounts", money: false, tone: "violet", span: "xl:col-span-3" },
    { label: "Total Products", value: data.totalProducts, icon: "catalog", detail: "Includes archived products", money: false, tone: "sky", span: "xl:col-span-3" },
    { label: "Pending Products", value: data.pendingProducts, icon: "clock", detail: "Awaiting product review", money: false, tone: "warning", span: "xl:col-span-3" },
    { label: "Pending Sellers", value: data.pendingApplications, icon: "shield", detail: "Applications awaiting review", money: false, tone: "rose", span: "xl:col-span-3" },
  ] as const;

  return (
    <div className="grid gap-4 tabular-nums xl:gap-5">
      <motion.header
        initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.4, ease }}
        className="relative isolate overflow-hidden rounded-[1.5rem] border border-line/80 bg-panel p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-20 -z-10 size-64 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_68%)]" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-accent [&_svg]:size-3.5">
              <AdminIcon name="overview" /> Marketplace overview
            </p>
            <h2 className="mt-3 text-[clamp(1.4rem,2.4vw,1.9rem)] font-bold leading-tight tracking-[-0.045em] text-ink">
              Marketplace at a glance
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-muted">
              A live snapshot of users, catalog, orders, and revenue across Nexora.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-line/80 bg-canvas/60 px-3 py-1.5 text-xs font-medium text-muted">
              <span aria-hidden="true" className={cn("size-1.5 rounded-full", data.pendingProducts > 0 ? "bg-warning" : "bg-line")} />
              {data.pendingProducts.toLocaleString("en-US")} products pending
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-line/80 bg-canvas/60 px-3 py-1.5 text-xs font-medium text-muted">
              <span aria-hidden="true" className={cn("size-1.5 rounded-full", data.pendingApplications > 0 ? "bg-rose" : "bg-line")} />
              {data.pendingApplications.toLocaleString("en-US")} applications pending
            </span>
          </div>
        </div>
      </motion.header>

      <dl aria-label="Marketplace totals" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12 xl:gap-5">
        {cards.map((card, index) => {
          const featured = card.tone === "featured";
          const tone = card.tone === "featured" ? null : tones[card.tone];
          return (
            <motion.div key={card.label}
              initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.42, delay: reduced ? 0 : 0.06 + index * 0.05, ease }}
              className={cn(
                "relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-[1.45rem] p-4",
                "transition-[transform,box-shadow,border-color] duration-300 motion-reduce:transition-none",
                !reduced && "hover:-translate-y-1",
                card.span,
                featured
                  ? "bg-[linear-gradient(135deg,var(--active),color-mix(in_srgb,var(--active)_85%,#8b8fff))] text-white shadow-[0_18px_40px_-18px_rgba(74,79,230,0.65)] hover:shadow-[0_24px_48px_-18px_rgba(74,79,230,0.7)] sm:p-6"
                  : cn("border border-line/80 bg-panel shadow-[var(--shadow-sm)] hover:border-accent/30 hover:shadow-[var(--shadow-md)] sm:p-5", tone?.surface),
              )}>
              {featured && (
                <span aria-hidden="true" className="pointer-events-none absolute -top-14 -right-11 -z-10 size-52 rounded-full bg-[repeating-radial-gradient(circle,transparent_0_10px,rgba(255,255,255,0.16)_11px_12px)]" />
              )}
              <dt className={cn("flex items-center gap-3 text-sm font-semibold", featured ? "text-white" : "text-ink")}>
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl",
                  featured ? "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm" : tone?.tile)}>
                  <AdminIcon name={card.icon} />
                </span>
                <span className="min-w-0 leading-snug">{card.label}</span>
              </dt>
              <dd className={cn(
                "mt-auto pt-5 leading-none font-bold tracking-[-0.045em] wrap-anywhere",
                featured ? "text-[clamp(2rem,3.2vw,2.6rem)] text-white" : "text-[clamp(1.45rem,2vw,1.9rem)] text-ink",
              )}>
                {card.money ? price(card.value) : card.value.toLocaleString("en-US")}
              </dd>
              <dd className={cn("mt-2 text-xs leading-relaxed", featured ? "text-white" : "text-muted")}>
                {card.detail}
              </dd>
            </motion.div>
          );
        })}
      </dl>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
        <ChartEntrance reduced={reduced} delay={0.18} className="xl:col-span-5">
          <ChartCard title="New registrations" icon="users">
            <RegistrationChart registrations={data.registrations} />
          </ChartCard>
        </ChartEntrance>
        <ChartEntrance reduced={reduced} delay={0.24} className="xl:col-span-7">
          <ChartCard title="Sales and revenue" icon="receipt" tone="bg-[color-mix(in_srgb,var(--success)_13%,var(--panel))] text-success">
            <RevenueChart sales={data.sales} />
          </ChartCard>
        </ChartEntrance>
        <ChartEntrance reduced={reduced} delay={0.3} className="xl:col-span-7">
          <ChartCard title="Products by category" icon="catalog" tone="bg-[color-mix(in_srgb,var(--warning)_13%,var(--panel))] text-warning">
            <CategoryChart categories={data.categories} total={data.totalProducts} />
          </ChartCard>
        </ChartEntrance>
        <ChartEntrance reduced={reduced} delay={0.36} className="xl:col-span-5">
          <ChartCard title="Users by role" icon="shield" tone="bg-[color-mix(in_srgb,var(--rose)_13%,var(--panel))] text-rose">
            <RoleChart roles={data.roles} totalUsers={data.totalUsers} />
          </ChartCard>
        </ChartEntrance>
      </div>
    </div>
  );
}
